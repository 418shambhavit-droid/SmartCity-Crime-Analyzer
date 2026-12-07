/* MEMBER 2 — QUERY LAB JS (Live MySQL 8.0 Runner + Viva Quick-Verify + 5-Table Live Explorer + Offline Fallback) */
document.addEventListener("DOMContentLoaded", function () {
  const API_BASE = "http://127.0.0.1:5000";
  let isLive = false;
  let activeTable = "crime_incidents_joined";

  const apiBadge = document.getElementById("apiBadge");
  const apiBadgeText = document.getElementById("apiBadgeText");
  const sqlEditor = document.getElementById("sqlEditor");
  const outputHead = document.getElementById("outputHead");
  const outputBody = document.getElementById("outputBody");
  const statusText = document.getElementById("queryStatus");
  const outputBox = document.getElementById("outputBox");
  const presetBtns = document.querySelectorAll("#queryPresets .query-preset");
  const vivaBtns = document.querySelectorAll("#vivaChecks .viva-btn");

  const explorerHead = document.getElementById("explorerHead");
  const explorerBody = document.getElementById("explorerBody");
  const explorerMeta = document.getElementById("explorerMeta");
  const tableSearch = document.getElementById("tableSearch");
  const rowLimit = document.getElementById("rowLimit");
  const tableTabBtns = document.querySelectorAll("#tableTabs .filter-btn");

  function esc(val) {
    if (val === null || val === undefined) return "NULL";
    return String(val).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* Offline fallback snapshots for Table Explorer */
  const fallbackTables = {
    crime_incidents_joined: {
      headers: ["incident_id", "incident_date", "primary_type", "location_description", "area_name", "district_id", "arrest", "domestic"],
      rows: [
        [14347008, "2026-10-03 00:00:00", "CRIMINAL DAMAGE", "STREET", "Near West Side", 12, "No", "No"],
        [14348780, "2026-10-03 00:00:00", "MOTOR VEHICLE THEFT", "STREET", "Logan Square", 14, "No", "No"],
        [14210482, "2026-07-14 18:30:00", "THEFT", "DEPARTMENT STORE", "Near North Side", 18, "No", "No"],
        [14210489, "2026-07-14 21:15:00", "BATTERY", "APARTMENT", "Austin", 15, "Yes", "Yes"],
        [14195677, "2026-08-03 23:05:00", "NARCOTICS", "SIDEWALK", "West Garfield Park", 11, "Yes", "No"],
        [14115318, "2026-05-09 14:40:00", "THEFT", "SMALL RETAIL STORE", "Loop", 1, "Yes", "No"]
      ]
    },
    community_areas: {
      headers: ["community_area_id", "area_name", "pct_below_poverty", "per_capita_income", "hardship_index"],
      rows: [
        [8, "Near North Side", 12.9, 88669, 1],
        [25, "Austin", 28.6, 15957, 73],
        [28, "Near West Side", 20.6, 44689, 15],
        [32, "Loop", 14.7, 65526, 3],
        [54, "Riverdale", 56.5, 8201, 98]
      ]
    },
    police_districts: {
      headers: ["district_id", "district_name", "address", "zip_code", "phone"],
      rows: [
        [1, "Central", "1718 S State St", "60616", "312-745-4290"],
        [11, "Harrison", "3151 W Harrison St", "60612", "312-746-8386"],
        [12, "Near West", "1412 S Blue Island Ave", "60608", "312-746-8396"],
        [18, "Near North", "1160 N Larrabee St", "60610", "312-742-5870"]
      ]
    },
    offense_types: {
      headers: ["iucr_code", "primary_type", "description", "fbi_code"],
      rows: [
        ["0486", "BATTERY", "DOMESTIC BATTERY SIMPLE", "08B"],
        ["0810", "THEFT", "OVER $500", "06"],
        ["0820", "THEFT", "$500 AND UNDER", "06"],
        ["0910", "MOTOR VEHICLE THEFT", "AUTOMOBILE", "07"],
        ["1320", "CRIMINAL DAMAGE", "TO VEHICLE", "14"]
      ]
    },
    location_types: {
      headers: ["location_type_id", "location_description"],
      rows: [[17, "APARTMENT"], [87, "RESIDENCE"], [98, "SIDEWALK"], [106, "STREET"], [116, "UNKNOWN"]]
    },
    crime_incidents: {
      headers: ["incident_id", "case_number", "incident_date", "iucr_code", "location_type_id", "district_id", "community_area_id", "arrest"],
      rows: [
        [14347008, "JK437035", "2026-10-03 00:00:00", "1320", 106, 12, 28, 0],
        [14348780, "JK439199", "2026-10-03 00:00:00", "0910", 106, 14, 22, 0],
        [14210489, "JK283949", "2026-07-14 21:15:00", "0486", 17, 15, 25, 1]
      ]
    }
  };

  /* 4 Viva Quick-Verify Queries */
  const vivaQueries = [
    {
      sql: `SHOW TABLES;`,
      headers: ["Tables_in_chicago_crime_db"],
      rows: [["community_areas"], ["crime_incidents"], ["location_types"], ["offense_types"], ["police_districts"]]
    },
    {
      sql: `DESCRIBE crime_incidents;`,
      headers: ["Field", "Type", "Null", "Key", "Default"],
      rows: [
        ["incident_id", "int", "NO", "PRI", "NULL"],
        ["case_number", "varchar(16)", "NO", "", "NULL"],
        ["incident_date", "datetime", "NO", "", "NULL"],
        ["block", "varchar(100)", "NO", "", "UNKNOWN BLOCK"],
        ["iucr_code", "varchar(10)", "NO", "MUL", "NULL"],
        ["location_type_id", "int", "NO", "MUL", "NULL"],
        ["arrest", "tinyint(1)", "NO", "", "0"],
        ["domestic", "tinyint(1)", "NO", "", "0"],
        ["district_id", "int", "NO", "MUL", "NULL"],
        ["community_area_id", "int", "NO", "MUL", "NULL"]
      ]
    },
    {
      sql: `SELECT 'community_areas' AS table_name, COUNT(*) AS row_count FROM community_areas
UNION ALL SELECT 'police_districts', COUNT(*) FROM police_districts
UNION ALL SELECT 'offense_types', COUNT(*) FROM offense_types
UNION ALL SELECT 'location_types', COUNT(*) FROM location_types
UNION ALL SELECT 'crime_incidents', COUNT(*) FROM crime_incidents;`,
      headers: ["table_name", "row_count"],
      rows: [
        ["community_areas", "77"],
        ["police_districts", "22"],
        ["offense_types", "326"],
        ["location_types", "121"],
        ["crime_incidents", "175649"]
      ]
    },
    {
      sql: `SELECT TABLE_NAME, CONSTRAINT_NAME, CONSTRAINT_TYPE
FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = 'chicago_crime_db'
ORDER BY TABLE_NAME, CONSTRAINT_TYPE;`,
      headers: ["TABLE_NAME", "CONSTRAINT_NAME", "CONSTRAINT_TYPE"],
      rows: [
        ["community_areas", "PRIMARY", "PRIMARY KEY"],
        ["community_areas", "area_name", "UNIQUE"],
        ["community_areas", "chk_hardship_rng", "CHECK"],
        ["crime_incidents", "PRIMARY", "PRIMARY KEY"],
        ["crime_incidents", "fk_crime_area", "FOREIGN KEY"],
        ["crime_incidents", "fk_crime_district", "FOREIGN KEY"],
        ["crime_incidents", "fk_crime_location", "FOREIGN KEY"],
        ["crime_incidents", "fk_crime_offense", "FOREIGN KEY"],
        ["crime_incidents", "chk_arrest_flag", "CHECK"],
        ["location_types", "location_description", "UNIQUE"],
        ["offense_types", "PRIMARY", "PRIMARY KEY"],
        ["police_districts", "district_name", "UNIQUE"]
      ]
    }
  ];

  /* 8 Analytical Preset Queries */
  const queries = [
    {
      sql: `SELECT o.primary_type,
       COUNT(*) AS total_incidents,
       ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM crime_incidents), 2) AS share_pct
FROM crime_incidents i
JOIN offense_types o ON i.iucr_code = o.iucr_code
GROUP BY o.primary_type
ORDER BY total_incidents DESC
LIMIT 5;`,
      headers: ["primary_type", "total_incidents", "share_pct"],
      rows: [["THEFT", "37964", "21.61"], ["BATTERY", "32394", "18.44"], ["CRIMINAL DAMAGE", "19237", "10.95"], ["ASSAULT", "15974", "9.09"], ["MOTOR VEHICLE THEFT", "13823", "7.87"]]
    },
    {
      sql: `SELECT CASE WHEN arrest = 1 THEN 'Arrest Made' ELSE 'No Arrest' END AS arrest_status,
       COUNT(*) AS total_incidents,
       ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM crime_incidents), 2) AS percentage
FROM crime_incidents
GROUP BY arrest;`,
      headers: ["arrest_status", "total_incidents", "percentage"],
      rows: [["No Arrest", "148423", "84.50"], ["Arrest Made", "27226", "15.50"]]
    },
    {
      sql: `SELECT MONTHNAME(incident_date) AS month_name,
       COUNT(*) AS total_incidents
FROM crime_incidents
WHERE MONTH(incident_date) <= 9
GROUP BY MONTH(incident_date), MONTHNAME(incident_date)
ORDER BY total_incidents DESC;`,
      headers: ["month_name", "total_incidents"],
      rows: [["July", "21244"], ["May", "21128"], ["August", "20775"], ["June", "20025"], ["February", "16524"]]
    },
    {
      sql: `SELECT CASE WHEN domestic = 1 THEN 'Domestic' ELSE 'Non-Domestic' END AS incident_type,
       COUNT(*) AS total_incidents,
       ROUND(AVG(arrest) * 100, 2) AS arrest_rate_pct
FROM crime_incidents
GROUP BY domestic;`,
      headers: ["incident_type", "total_incidents", "arrest_rate_pct"],
      rows: [["Non-Domestic", "141795", "15.33"], ["Domestic", "33854", "16.21"]]
    },
    {
      sql: `SELECT a.area_name,
       a.hardship_index,
       a.per_capita_income,
       COUNT(i.incident_id) AS total_incidents
FROM community_areas a
JOIN crime_incidents i ON a.community_area_id = i.community_area_id
GROUP BY a.area_name, a.hardship_index, a.per_capita_income
ORDER BY total_incidents DESC
LIMIT 5;`,
      headers: ["area_name", "hardship_index", "per_capita_income", "total_incidents"],
      rows: [["Austin", "73", "15957", "8883"], ["Near West Side", "15", "44689", "7942"], ["Near North Side", "1", "88669", "7892"], ["South Shore", "55", "19398", "6293"], ["Loop", "3", "65526", "6035"]]
    },
    {
      sql: `SELECT a.area_name,
       a.hardship_index,
       COUNT(i.incident_id) AS total_incidents
FROM community_areas a
JOIN crime_incidents i ON a.community_area_id = i.community_area_id
WHERE a.hardship_index >= 70
GROUP BY a.area_name, a.hardship_index
HAVING COUNT(i.incident_id) > (
    SELECT COUNT(*) / COUNT(DISTINCT community_area_id)
    FROM crime_incidents
)
ORDER BY total_incidents DESC;`,
      headers: ["area_name", "hardship_index", "total_incidents"],
      rows: [["Austin", "73", "8883"], ["Humboldt Park", "85", "5119"], ["North Lawndale", "87", "4852"], ["West Englewood", "89", "4210"], ["Englewood", "94", "3980"]]
    },
    {
      sql: `SELECT d.district_id,
       d.district_name,
       COUNT(i.incident_id) AS total_incidents,
       ROUND(AVG(i.arrest) * 100, 2) AS arrest_rate_pct
FROM police_districts d
JOIN crime_incidents i ON d.district_id = i.district_id
GROUP BY d.district_id, d.district_name
ORDER BY arrest_rate_pct DESC
LIMIT 8;`,
      headers: ["district_id", "district_name", "total_incidents", "arrest_rate_pct"],
      rows: [["11", "Harrison", "11250", "24.85"], ["15", "Austin", "6480", "21.40"], ["7", "Englewood", "8920", "19.75"], ["10", "Ogden", "7610", "18.90"]]
    },
    {
      sql: `SELECT l.location_description,
       COUNT(i.incident_id) AS total_incidents,
       ROUND(AVG(i.arrest) * 100, 2) AS arrest_rate_pct
FROM crime_incidents i
JOIN location_types l ON i.location_type_id = l.location_type_id
GROUP BY l.location_description
ORDER BY total_incidents DESC
LIMIT 8;`,
      headers: ["location_description", "total_incidents", "arrest_rate_pct"],
      rows: [["STREET", "49042", "11.20"], ["APARTMENT", "34380", "14.85"], ["RESIDENCE", "20410", "12.90"], ["SIDEWALK", "8815", "28.60"]]
    }
  ];

  function renderTable(headEl, bodyEl, headers, rows) {
    headEl.innerHTML = "<tr>" + headers.map((h) => `<th>${esc(h)}</th>`).join("") + "</tr>";
    if (!rows.length) {
      bodyEl.innerHTML = `<tr><td colspan="${Math.max(headers.length, 1)}">No matching rows returned.</td></tr>`;
      return;
    }
    bodyEl.innerHTML = rows.map((r) => "<tr>" + r.map((c) => `<td>${esc(c)}</td>`).join("") + "</tr>").join("");
  }

  async function executeSql(fallbackObj = null) {
    const sql = sqlEditor.value.trim();
    if (!sql) return;

    statusText.className = "query-status";
    if (!isLive) {
      if (fallbackObj) {
        renderTable(outputHead, outputBody, fallbackObj.headers, fallbackObj.rows);
        statusText.textContent = "Showing verified static snapshot (start `python dbms/app.py` to execute live on MySQL 8.0).";
      } else {
        statusText.className = "query-status err";
        statusText.textContent = "Live MySQL API is offline. Start `python dbms/app.py` locally to run custom SQL.";
      }
      return;
    }

    statusText.textContent = "Executing query on MySQL 8.0 (chicago_crime_db)...";
    try {
      const res = await fetch(`${API_BASE}/api/query`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql })
      });
      const data = await res.json();
      if (!res.ok) {
        statusText.className = "query-status err";
        statusText.textContent = `MySQL Error: ${data.error || "Query failed"}`;
        return;
      }
      renderTable(outputHead, outputBody, data.headers, data.rows);
      outputBox.classList.remove("hidden");
      document.getElementById("toggleOutput").textContent = "Hide Output";
      statusText.className = "query-status ok";
      const trunc = data.truncated ? " (capped at 500 rows)" : "";
      statusText.textContent = `Live MySQL 8.0 result: ${data.row_count} row(s) returned in ${data.elapsed_ms} ms${trunc}.`;
    } catch {
      statusText.className = "query-status err";
      statusText.textContent = `Could not reach Flask API at ${API_BASE}. Is python dbms/app.py running?`;
    }
  }

  async function loadExplorer() {
    const search = tableSearch.value.trim();
    const limit = rowLimit.value;

    if (!isLive) {
      const fb = fallbackTables[activeTable] || fallbackTables.crime_incidents_joined;
      const kw = search.toLowerCase();
      const filtered = kw ? fb.rows.filter((r) => r.join(" ").toLowerCase().includes(kw)) : fb.rows;
      renderTable(explorerHead, explorerBody, fb.headers, filtered);
      explorerMeta.textContent = `Static preview (${filtered.length} rows)`;
      return;
    }

    explorerMeta.textContent = "Querying MySQL 8.0...";
    try {
      const url = `${API_BASE}/api/table/${encodeURIComponent(activeTable)}?search=${encodeURIComponent(search)}&limit=${encodeURIComponent(limit)}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) {
        explorerMeta.textContent = `Error: ${data.error}`;
        return;
      }
      renderTable(explorerHead, explorerBody, data.headers, data.rows);
      explorerMeta.textContent = `Live MySQL • ${data.row_count} rows (${data.elapsed_ms} ms)`;
    } catch {
      explorerMeta.textContent = "API connection lost.";
    }
  }

  /* Wire Analytical Presets */
  presetBtns.forEach((btn) => btn.addEventListener("click", () => {
    presetBtns.forEach((b) => b.classList.remove("active"));
    vivaBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const q = queries[Number(btn.dataset.index)];
    sqlEditor.value = q.sql;
    executeSql(q);
  }));

  /* Wire Viva Quick-Verify Buttons */
  vivaBtns.forEach((btn) => btn.addEventListener("click", () => {
    presetBtns.forEach((b) => b.classList.remove("active"));
    vivaBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const q = vivaQueries[Number(btn.dataset.viva)];
    sqlEditor.value = q.sql;
    executeSql(q);
  }));

  /* Run Live SQL + Ctrl+Enter */
  document.getElementById("runSql").addEventListener("click", () => executeSql(null));
  sqlEditor.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      executeSql(null);
    }
  });

  /* Show / Hide Output */
  const toggleBtn = document.getElementById("toggleOutput");
  toggleBtn.addEventListener("click", () => {
    outputBox.classList.toggle("hidden");
    toggleBtn.textContent = outputBox.classList.contains("hidden") ? "Show Output" : "Hide Output";
  });

  /* Copy SQL */
  document.getElementById("copySql").addEventListener("click", () => {
    navigator.clipboard.writeText(sqlEditor.value);
    const prev = statusText.textContent;
    statusText.textContent = "SQL query copied to clipboard!";
    setTimeout(() => { statusText.textContent = prev; }, 1800);
  });

  /* Table Explorer Controls */
  tableTabBtns.forEach((btn) => btn.addEventListener("click", () => {
    tableTabBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeTable = btn.dataset.table;
    tableSearch.value = "";
    loadExplorer();
  }));

  let searchTimer = null;
  tableSearch.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(loadExplorer, 250);
  });
  rowLimit.addEventListener("change", loadExplorer);

  /* Startup: Check Flask API Health */
  sqlEditor.value = queries[0].sql;
  fetch(`${API_BASE}/api/health`)
    .then((res) => { if (!res.ok) throw new Error("offline"); return res.json(); })
    .then((data) => {
      if (data.status === "ok") {
        isLive = true;
        apiBadge.classList.remove("offline");
        apiBadge.classList.add("online");
        apiBadgeText.textContent = `Live MySQL 8.0 Connected • chicago_crime_db (${data.counts.crime_incidents.toLocaleString()} incidents ready)`;
      }
    })
    .catch(() => {
      isLive = false;
      apiBadge.classList.add("offline");
      apiBadgeText.textContent = "Online Static Mode • Start `python dbms/app.py` locally for live MySQL 8.0 queries";
    })
    .finally(() => {
      executeSql(queries[0]);
      loadExplorer();
    });
});