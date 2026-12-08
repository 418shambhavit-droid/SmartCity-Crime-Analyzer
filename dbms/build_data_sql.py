# =============================================================================
# 1. IMPORTS & FILE PATHS
# Uses pandas for data cleaning/transformation and pathlib for clean file paths.
# RAW_DIR points to the 3 raw Chicago CSVs; OUT_SQL is the generated SQL script.
# =============================================================================
import pandas as pd
from pathlib import Path

RAW_DIR = Path(r"G:\COLAGE\sem 3\extra acd\project\DATA")
OUT_SQL = Path(__file__).parent / "data.sql"


# =============================================================================
# 2. EXTRACT: LOAD RAW CSV FILES & CLEAN HEADERS
# Reads all 3 raw CSVs. Codes like IUCR, FBI Code, ZIP, and DISTRICT are loaded
# as strings so leading zeros (e.g., '0486') are not lost. Strips trailing
# spaces from column headers (like 'PER CAPITA INCOME ').
# =============================================================================
crimes = pd.read_csv(
    RAW_DIR / "crimes_2026.csv",
    dtype={"IUCR": str, "FBI Code": str, "Case Number": str}
)
socio = pd.read_csv(RAW_DIR / "socioeconomic.csv")
police = pd.read_csv(
    RAW_DIR / "Police_Stations.csv",
    dtype={"DISTRICT": str, "ZIP": str, "PHONE": str}
)

crimes.columns = crimes.columns.str.strip()
socio.columns = socio.columns.str.strip()
police.columns = police.columns.str.strip()


# =============================================================================
# 3. TRANSFORM — TABLE 1: community_areas (77 rows)
# Drops Row 77 ('CHICAGO' city-wide summary with NULL PK), casts float IDs
# (1.0–77.0) to clean integers, and selects the 9 atomic census columns.
# =============================================================================
areas = socio.dropna(subset=["Community Area Number"]).copy()
areas = pd.DataFrame({
    "community_area_id":    areas["Community Area Number"].astype(int),
    "area_name":            areas["COMMUNITY AREA NAME"].str.strip(),
    "pct_housing_crowded":  areas["PERCENT OF HOUSING CROWDED"].astype(float),
    "pct_below_poverty":    areas["PERCENT HOUSEHOLDS BELOW POVERTY"].astype(float),
    "pct_unemployed":       areas["PERCENT AGED 16+ UNEMPLOYED"].astype(float),
    "pct_no_hs_diploma":    areas["PERCENT AGED 25+ WITHOUT HIGH SCHOOL DIPLOMA"].astype(float),
    "pct_under_18_over_64": areas["PERCENT AGED UNDER 18 OR OVER 64"].astype(float),
    "per_capita_income":    areas["PER CAPITA INCOME"].astype(int),
    "hardship_index":       areas["HARDSHIP INDEX"].astype(int),
}).sort_values("community_area_id")


# =============================================================================
# 4. TRANSFORM — TABLE 2: police_districts (22 rows)
# Converts DISTRICT to numeric with errors='coerce' so text rows ('Headquarters')
# become NaN and get dropped. Fills missing ZIP/phone defaults, drops constant
# CITY/STATE and composite LOCATION columns, and rounds GPS to 6 decimals.
# =============================================================================
dist_num = pd.to_numeric(police["DISTRICT"].str.strip(), errors="coerce")
districts = police.loc[dist_num.notna()].copy()
districts["district_id"] = dist_num.loc[dist_num.notna()].astype(int)
districts = pd.DataFrame({
    "district_id":   districts["district_id"],
    "district_name": districts["DISTRICT NAME"].str.strip(),
    "address":       districts["ADDRESS"].str.strip(),
    "zip_code":      districts["ZIP"].fillna("60600").str.strip(),
    "phone":         districts["PHONE"].fillna("UNKNOWN").str.strip(),
    "latitude":      districts["LATITUDE"].astype(float).round(6),
    "longitude":     districts["LONGITUDE"].astype(float).round(6),
}).sort_values("district_id")


# =============================================================================
# 5. TRANSFORM — TABLE 3: offense_types (326 rows — BCNF Split 1)
# Resolves the transitive dependency (IUCR -> Primary Type, Description, FBI Code)
# by extracting unique IUCR codes into their own lookup table.
# =============================================================================
crimes["IUCR"] = crimes["IUCR"].str.strip().str.upper()
offenses = (
    crimes[["IUCR", "Primary Type", "Description", "FBI Code"]]
    .dropna(subset=["IUCR", "Primary Type", "Description"])
    .assign(
        primary_type=lambda d: d["Primary Type"].str.strip(),
        description=lambda d: d["Description"].str.strip(),
        fbi_code=lambda d: d["FBI Code"].fillna("00").str.strip()
    )
    .rename(columns={"IUCR": "iucr_code"})
    [["iucr_code", "primary_type", "description", "fbi_code"]]
    .drop_duplicates(subset=["iucr_code"])
    .sort_values("iucr_code")
)


# =============================================================================
# 6. TRANSFORM — TABLE 4: location_types (121 rows — BCNF Split 2)
# Imputes 791 null premises as 'UNKNOWN', extracts unique premise strings into
# a lookup table with integer surrogate PKs (1–121), and builds loc_map to
# replace repeated text strings in crime_incidents with compact integer FKs.
# =============================================================================
crimes["Location Description"] = (
    crimes["Location Description"].fillna("UNKNOWN").str.strip().str.upper()
)
unique_locs = sorted(crimes["Location Description"].unique())
locations = pd.DataFrame({
    "location_type_id":     range(1, len(unique_locs) + 1),
    "location_description": unique_locs,
})
loc_map = dict(zip(locations["location_description"], locations["location_type_id"]))


# =============================================================================
# 7. TRANSFORM — TABLE 5: crime_incidents (175,649 rows — Central Fact Table)
# Parses text dates into SQL DATETIME, drops rows missing mandatory fields or
# GPS coordinates, enforces all 4 Foreign Keys (removing orphan areas/districts)
# and CHECK bounds, deduplicates on incident_id, and maps location_type_id.
# =============================================================================
crimes["Date"] = pd.to_datetime(
    crimes["Date"], format="%m/%d/%Y %I:%M:%S %p", errors="coerce"
)
crimes = crimes.dropna(
    subset=["ID", "Case Number", "Date", "IUCR", "District", "Community Area", "Latitude", "Longitude", "Beat"]
).copy()

crimes["community_area_id"] = crimes["Community Area"].astype(int)
crimes["district_id"] = crimes["District"].astype(int)
crimes["ward"] = crimes["Ward"].fillna(0).astype(int)
crimes["beat"] = crimes["Beat"].astype(int)

# Pre-validate Foreign Keys & CHECK constraints so MySQL loads with 0 errors
valid_areas = set(areas["community_area_id"])
valid_dists = set(districts["district_id"])
valid_iucrs = set(offenses["iucr_code"])

crimes = crimes[
    crimes["community_area_id"].isin(valid_areas)
    & crimes["district_id"].isin(valid_dists)
    & crimes["IUCR"].isin(valid_iucrs)
    & (crimes["ID"] > 0)
    & (crimes["beat"] > 0)
    & crimes["ward"].between(0, 50)
    & crimes["Latitude"].between(-90, 90)
    & crimes["Longitude"].between(-180, 180)
].drop_duplicates(subset=["ID"]).copy()

incidents = pd.DataFrame({
    "incident_id":       crimes["ID"].astype(int),
    "case_number":       crimes["Case Number"].str.strip(),
    "incident_date":     crimes["Date"].dt.strftime("%Y-%m-%d %H:%M:%S"),
    "block":             crimes["Block"].fillna("UNKNOWN BLOCK").str.strip(),
    "iucr_code":         crimes["IUCR"],
    "location_type_id":  crimes["Location Description"].map(loc_map).astype(int),
    "arrest":            crimes["Arrest"].astype(int),
    "domestic":          crimes["Domestic"].astype(int),
    "beat":              crimes["beat"],
    "ward":              crimes["ward"],
    "district_id":       crimes["district_id"],
    "community_area_id": crimes["community_area_id"],
    "latitude":          crimes["Latitude"].astype(float).round(6),
    "longitude":         crimes["Longitude"].astype(float).round(6),
})


# =============================================================================
# 8. SQL VALUE FORMATTER & PARENT-FIRST INSERTION ORDER
# sql_val() safely formats Python values as SQL literals (escaping quotes and
# backslashes). all_tables lists the 4 parent dimension tables BEFORE
# crime_incidents so MySQL Foreign Key checks succeed during loading.
# =============================================================================
def sql_val(v):
    if pd.isna(v):
        return "NULL"
    if isinstance(v, (int, float)):
        return str(v)
    return "'" + str(v).replace("\\", "\\\\").replace("'", "''") + "'"

all_tables = [
    ("community_areas",  areas),
    ("police_districts", districts),
    ("offense_types",    offenses),
    ("location_types",   locations),
    ("crime_incidents",  incidents),
]


# =============================================================================
# 9. LOAD PREP: GENERATE BATCHED PURE-SQL FILE (dbms/data.sql)
# Writes multi-row INSERT statements in 1,000-row chunks wrapped in manual
# transactions (SET autocommit = 0 / COMMIT) so MySQL 8.0 loads all 175k+
# records in seconds instead of minutes.
# =============================================================================
with open(OUT_SQL, "w", encoding="utf-8") as f:
    f.write("USE chicago_crime_db;\n")
    f.write("SET autocommit = 0;\n\n")

    for name, df in all_tables:
        cols = ", ".join(df.columns)
        f.write(f"-- {name}: {len(df):,} rows\n")
        for start in range(0, len(df), 1000):
            chunk = df.iloc[start:start + 1000]
            rows_sql = [
                "(" + ", ".join(sql_val(v) for v in row) + ")"
                for row in chunk.itertuples(index=False, name=None)
            ]
            f.write(f"INSERT INTO {name} ({cols}) VALUES\n")
            f.write(",\n".join(rows_sql) + ";\n")
        f.write("COMMIT;\n\n")
        print(f"Prepared {name:<18}: {len(df):>7,} rows")

    f.write("SET autocommit = 1;\n")

print(f"\nDone! Saved: {OUT_SQL.resolve()} ({OUT_SQL.stat().st_size / (1024*1024):.2f} MB)")