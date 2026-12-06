import os
import re
import time
from datetime import date, datetime
from decimal import Decimal
from pathlib import Path
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector

# Automatically load local dbms/.env (ignored by Git)
_env_path = Path(__file__).parent / ".env"
if _env_path.exists():
    for _line in _env_path.read_text(encoding="utf-8").splitlines():
        _line = _line.strip()
        if _line and not _line.startswith("#") and "=" in _line:
            _k, _v = _line.split("=", 1)
            os.environ.setdefault(_k.strip(), _v.strip().strip('"').strip("'"))

DB_CONFIG = {
    "host": "127.0.0.1",
    "port": 3306,
    "user": "root",
    "password": os.getenv("MYSQL_PASSWORD", ""),
    "database": "chicago_crime_db",
}

MAX_ROWS = 500
ALLOWED_START = ("SELECT", "WITH", "SHOW", "DESCRIBE", "DESC", "EXPLAIN")
FORBIDDEN_WORDS = re.compile(
    r"\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|REPLACE|GRANT|REVOKE|SET|CALL)\b",
    re.IGNORECASE,
)

app = Flask(__name__)
CORS(app)


def serialize(val):
    if isinstance(val, Decimal):
        return float(val)
    if isinstance(val, (datetime, date)):
        return val.strftime("%Y-%m-%d %H:%M:%S") if isinstance(val, datetime) else val.isoformat()
    if isinstance(val, (bytes, bytearray)):
        return val.decode("utf-8", errors="replace")
    return val


def get_conn():
    return mysql.connector.connect(**DB_CONFIG)


@app.get("/api/health")
def health():
    conn = None
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("""
            SELECT 'community_areas', COUNT(*) FROM community_areas
            UNION ALL SELECT 'police_districts', COUNT(*) FROM police_districts
            UNION ALL SELECT 'offense_types', COUNT(*) FROM offense_types
            UNION ALL SELECT 'location_types', COUNT(*) FROM location_types
            UNION ALL SELECT 'crime_incidents', COUNT(*) FROM crime_incidents
        """)
        counts = {name: int(cnt) for name, cnt in cur.fetchall()}
        cur.close()
        return jsonify({
            "status": "ok",
            "database": DB_CONFIG["database"],
            "engine": "MySQL 8.0",
            "counts": counts,
        })
    except Exception as exc:
        return jsonify({"status": "error", "error": str(exc)}), 500
    finally:
        if conn and conn.is_connected():
            conn.close()


@app.get("/api/table/<table_name>")
def browse_table(table_name):
    search = request.args.get("search", "").strip()
    limit = min(max(int(request.args.get("limit", 50)), 1), MAX_ROWS)

    table_queries = {
        "crime_incidents_joined": (
            """
            SELECT c.incident_id, c.incident_date, o.primary_type,
                   l.location_description, a.area_name, c.district_id,
                   CASE WHEN c.arrest = 1 THEN 'Yes' ELSE 'No' END AS arrest,
                   CASE WHEN c.domestic = 1 THEN 'Yes' ELSE 'No' END AS domestic
            FROM crime_incidents c
            JOIN offense_types o ON c.iucr_code = o.iucr_code
            JOIN location_types l ON c.location_type_id = l.location_type_id
            JOIN community_areas a ON c.community_area_id = a.community_area_id
            """,
            "WHERE o.primary_type LIKE %s OR a.area_name LIKE %s OR l.location_description LIKE %s OR CAST(c.incident_id AS CHAR) LIKE %s",
            4,
            "ORDER BY c.incident_date DESC",
        ),
        "community_areas": (
            "SELECT * FROM community_areas",
            "WHERE area_name LIKE %s OR CAST(community_area_id AS CHAR) LIKE %s",
            2,
            "ORDER BY community_area_id ASC",
        ),
        "police_districts": (
            "SELECT * FROM police_districts",
            "WHERE district_name LIKE %s OR address LIKE %s OR CAST(district_id AS CHAR) LIKE %s",
            3,
            "ORDER BY district_id ASC",
        ),
        "offense_types": (
            "SELECT * FROM offense_types",
            "WHERE iucr_code LIKE %s OR primary_type LIKE %s OR description LIKE %s",
            3,
            "ORDER BY iucr_code ASC",
        ),
        "location_types": (
            "SELECT * FROM location_types",
            "WHERE location_description LIKE %s",
            1,
            "ORDER BY location_type_id ASC",
        ),
        "crime_incidents": (
            "SELECT * FROM crime_incidents",
            "WHERE case_number LIKE %s OR block LIKE %s OR iucr_code LIKE %s",
            3,
            "ORDER BY incident_date DESC",
        ),
    }

    if table_name not in table_queries:
        return jsonify({"error": f"Unknown table '{table_name}'"}), 400

    base_sql, where_sql, n_params, order_sql = table_queries[table_name]
    params = []
    sql = base_sql
    if search:
        sql += f" {where_sql}"
        params.extend([f"%{search}%"] * n_params)
    sql += f" {order_sql} LIMIT %s"
    params.append(limit)

    conn = None
    try:
        t0 = time.perf_counter()
        conn = get_conn()
        cur = conn.cursor()
        cur.execute(sql, params)
        headers = [col[0] for col in cur.description]
        rows = [[serialize(v) for v in r] for r in cur.fetchall()]
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 1)
        cur.close()
        return jsonify({
            "headers": headers,
            "rows": rows,
            "row_count": len(rows),
            "elapsed_ms": elapsed_ms,
        })
    except Exception as exc:
        return jsonify({"error": str(exc)}), 400
    finally:
        if conn and conn.is_connected():
            conn.close()


@app.post("/api/query")
def run_query():
    payload = request.get_json(silent=True) or {}
    raw_sql = (payload.get("sql") or "").strip()
    if not raw_sql:
        return jsonify({"error": "SQL query cannot be empty."}), 400

    clean_sql = raw_sql.rstrip(";").strip()
    if ";" in clean_sql:
        return jsonify({"error": "Only one SQL statement can be executed at a time."}), 400

    first_word = clean_sql.split()[0].upper()
    if first_word not in ALLOWED_START or FORBIDDEN_WORDS.search(clean_sql):
        return jsonify({"error": "Read-only playground: only SELECT / SHOW / DESCRIBE / EXPLAIN queries are allowed."}), 403

    conn = None
    try:
        t0 = time.perf_counter()
        conn = get_conn()
        cur = conn.cursor()
        cur.execute(clean_sql)
        headers = [col[0] for col in cur.description] if cur.description else []
        fetched = cur.fetchmany(MAX_ROWS + 1)
        truncated = len(fetched) > MAX_ROWS
        rows = [[serialize(v) for v in r] for r in fetched[:MAX_ROWS]]
        elapsed_ms = round((time.perf_counter() - t0) * 1000, 1)
        cur.close()
        return jsonify({
            "headers": headers,
            "rows": rows,
            "row_count": len(rows),
            "truncated": truncated,
            "elapsed_ms": elapsed_ms,
        })
    except Exception as exc:
        return jsonify({"error": str(exc)}), 400
    finally:
        if conn and conn.is_connected():
            conn.close()


if __name__ == "__main__":
    print("Chicago Crime MySQL API running on http://127.0.0.1:5000")
    app.run(host="127.0.0.1", port=5000, debug=True)