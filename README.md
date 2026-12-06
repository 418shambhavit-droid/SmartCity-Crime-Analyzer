# Chicago Crime & Safety Tracker (2026)

![MySQL 8.0](https://img.shields.io/badge/Database-MySQL%208.0%20(BCNF)-4479A1?style=flat&logo=mysql&logoColor=white)
![Python Flask](https://img.shields.io/badge/API-Python%20Flask-000000?style=flat&logo=flask&logoColor=white)
![Frontend](https://img.shields.io/badge/Frontend-HTML5%20%7C%20CSS3%20%7C%20JS-E34F26?style=flat&logo=html5&logoColor=white)
![Hosted on GitHub Pages](https://img.shields.io/badge/Hosted-GitHub%20Pages-222222?style=flat&logo=github&logoColor=white)

An integrated **Database Management Systems (DBMS)**, **Exploratory Data Analytics & Data Visualisation (EDADV)**, and **Full Stack Development (FSD)** academic project analyzing **175,649 FK-verified Chicago crime incidents** alongside **77 community-area socioeconomic profiles**, **22 active police districts**, **326 offense classifications**, and **121 premise types**.

## 🌐 Live Website
**[View Live Site on GitHub Pages](https://418shambhavit-droid.github.io/SmartCity-Crime-Analyzer/)**

> **Dual-Mode Architecture:** On GitHub Pages, the site operates cleanly with verified static snapshots. When run locally alongside `python dbms/app.py`, the **Database** and **Query Lab** pages automatically switch to **Live MySQL 8.0 Mode** for real-time table browsing and custom SQL execution.

---

## 👥 Project Team
**Institution:** MIT Vishwaprayag University, Solapur  
**Programme:** B.Tech CSE (AI & ML) — Semester III  

| Member | Role | Responsibility |
| :--- | :--- | :--- |
| **Shambhavi Terdal** | Member 1 | Main Dashboard, Data Schema & Cleaning |
| **Arjun Balgaonkar** | Member 2 | MySQL 8.0 Database (BCNF), ER Diagrams, Flask API & Live SQL Query Lab |
| **Rida Satkhed** | Member 3 | Exploratory Data Visualisation (EDA) & Frontend Development |
| **Vedantraj Navale** | Member 4 | Analytical Insights, Safety Recommendations & About Page |

**Faculty Guides:** Prof. Kalicharan Prajapati (EDADV) • Prof. Vedika Agarwal (FSD) • Dr. Preeti Baligar (DBMS)

---

## 🔄 Three-Course Integrated Pipeline

| Layer | Course | Implementation |
| :--- | :--- | :--- |
| **Data Layer** | **DBMS** | 3 raw CSVs audited for Functional Dependencies, decomposed through **1NF → 2NF → 3NF → BCNF** into 5 MySQL 8.0 tables (`schema.sql`, `data.sql`) enforcing `PK`, `FK`, `NOT NULL`, `UNIQUE`, `CHECK`, and `DEFAULT`. |
| **Analysis Layer** | **EDADV** | Data cleaning, anomaly resolution, temporal & spatial crime trends, arrest-rate analysis, and socioeconomic hardship correlation across 9 visualisations. |
| **Application Layer** | **FSD** | Responsive multi-page web app connected to MySQL 8.0 via a read-only **Python Flask REST API** (`dbms/app.py`) with live search, SQL playground, interactive modals, and automatic offline fallback. |

---

## ✨ Key Features
- **Command Dashboard:** Unified project overview, KPI metrics, problem statement, and team responsibilities.
- **Schema & Cleaning:** 6-stage raw-to-clean data preparation walkthrough and row-count audit.
- **Database Architecture Page (`database.html`):**
  - Live MySQL 8.0 connection status badge & dynamic row-count sync.
  - Original 3 raw CSV showcase highlighting real data anomalies.
  - Complete **Functional Dependencies (`FD1–FD9`)** & Candidate Key audit table.
  - Interactive **1NF → 2NF → 3NF → BCNF** step-by-step decomposition stepper.
  - Full-screen zoomable **Before/After ER Diagrams** (draw.io + MySQL Workbench EER) with Cardinality & Participation matrix.
  - Interactive 5-table column & constraint definitions.
- **Live SQL Query Lab (`query-lab.html`):**
  - Editable **MySQL 8.0 SQL Runner** (`Ctrl + Enter`) with 8 preset analytical queries (`JOIN`, `GROUP BY`, `HAVING`, subqueries, `CASE WHEN`) and execution timing in milliseconds.
  - **Live 5-Table Database Explorer** with instant search and configurable row limits across all 5 normalized tables plus a 4-way joined incident view.
- **Data Visualisation & Insights:** 9 filterable EDA charts with click-to-zoom modal, community-safety recommendations, and a validated feedback form.

---

## 🗄️ Database Design & BCNF Normalization

### 1. From 3 Raw CSVs to 5 BCNF Tables

| Stage / Table | Row Count | Primary Key | Key Normalization Action |
| :--- | :---: | :--- | :--- |
| **`community_areas`** | 77 | `community_area_id` | Dropped Row 77 (`CHICAGO` summary row with `NULL` PK); trimmed header whitespace; enforced `UNIQUE(area_name)` and `CHECK` ranges. |
| **`police_districts`** | 22 | `district_id` | Dropped Row 0 (`Headquarters` mixed text/int PK); removed transitive `ZIP → CITY, STATE` and composite `LOCATION`. |
| **`offense_types`** | 326 | `iucr_code` | **3NF/BCNF Split 1:** Resolved transitive dependency `IUCR → Primary Type, Description, FBI Code`. |
| **`location_types`** | 121 | `location_type_id` | **3NF/BCNF Split 2:** Extracted repeated premise strings (`STREET`, `APARTMENT`, etc.) with `UNIQUE(location_description)`. |
| **`crime_incidents`** | 175,649 | `incident_id` | Fact table linking all 4 dimension tables via `NOT NULL` Foreign Keys (`1:N` cardinality, Total participation on child side). Imputed 791 null premises as `'UNKNOWN'` and removed 357 incomplete + 8 orphan FK rows. |

### 2. Constraints Enforced in `dbms/schema.sql`
All 6 MySQL 8.0 integrity constraints are actively enforced:
- **`PRIMARY KEY`** on all 5 tables (`incident_id`, `community_area_id`, `district_id`, `iucr_code`, `location_type_id`)
- **`FOREIGN KEY`** linking `crime_incidents` to all 4 dimension tables (`fk_crime_offense`, `fk_crime_location`, `fk_crime_district`, `fk_crime_area`)
- **`NOT NULL`** on all mandatory attributes and foreign keys
- **`UNIQUE`** on alternate candidate keys (`area_name`, `district_name`, `location_description`)
- **`CHECK`** on IDs, percentage ranges (`0–100`), hardship (`1–100`), binary flags (`0, 1`), ward (`0–50`), and GPS bounds
- **`DEFAULT`** values for fallback fields (`0.00`, `'60600'`, `'UNKNOWN'`, `'00'`, `'UNKNOWN BLOCK'`, `0`)

---

## 📐 ER Diagrams (Before & After Normalization)

### Before Normalization — 3 Raw Unlinked CSV Extracts (draw.io)
![Before Normalization ER Diagram](assets/images/before.png)

### After Normalization — 5 BCNF Tables with Cardinality & Participation (draw.io)
![After Normalization BCNF ER Diagram](assets/images/after.png)

### Physical Database Verification — MySQL Workbench Reverse-Engineered EER Diagram
![MySQL Workbench EER Diagram](assets/images/after2.png)

---

## 📸 Application Screenshots

### 1. Command Dashboard
<img width="1860" height="930" alt="Dashboard" src="https://github.com/user-attachments/assets/ea136ae2-7d1f-404d-ac15-edf4556fc4e3" />

### 2. Database Architecture, Normalization & Query Lab
<img width="1865" height="933" alt="Database_ER" src="https://github.com/user-attachments/assets/29a0983c-b43a-446c-b7f8-8be0b4f8f223" />

### 3. Exploratory Data Analysis (EDA) Visualisations
<img width="1864" height="935" alt="EDA_Visualization" src="https://github.com/user-attachments/assets/5cba1cd1-7f7f-4b97-beb4-4df93d63afaa" />

---

## 📁 Project Structure

```text
SmartCity-Crime-Analyzer/
├── index.html                      # Main Command Dashboard
├── style.css / dashboard.css       # Core & Dashboard styles
├── script.js / dashboard.js        # Global navigation, search & dashboard logic
├── .gitignore                      # Excludes local .venv/ and dbms/.env secrets
├── assets/
│   └── images/
│       ├── before.png              # Before Normalization ER Diagram (draw.io)
│       ├── after.png               # After BCNF ER Diagram (draw.io)
│       └── after2.png              # MySQL Workbench Reverse-Engineered EER
├── dbms/
│   ├── schema.sql                  # MySQL 8.0 DDL (5 BCNF tables + all 6 constraints)
│   ├── data.sql                    # Batched SQL INSERT script for all 175,649+ rows
│   ├── build_data_sql.py           # ETL script that cleans raw CSVs & generates data.sql
│   ├── app.py                      # Read-only Flask REST API (/api/health, /api/table, /api/query)
│   └── .env                        # Local-only MySQL password (git-ignored)
├── member1_home_cleaning/          # Schema & Data Cleaning pages
├── member2_database_querylab/      # Database (BCNF) & Live MySQL Query Lab
├── member3_fsd_visualisation/      # EDA Visualisations & Frontend Development pages
└── member4_insights_about/         # Analytical Insights & About Project pages
```

---

## 🚀 How to Run Locally with Live MySQL 8.0

### Prerequisites
- **MySQL 8.0** (Command Line Client or Workbench)
- **Python 3.10+**

### Step 1: Clone the Repository
```bash
git clone [https://github.com/418shambhavit-droid/SmartCity-Crime-Analyzer.git](https://github.com/418shambhavit-droid/SmartCity-Crime-Analyzer.git)
cd SmartCity-Crime-Analyzer
```

### Step 2: Create the Database & Load All 175,649 Records
Open **MySQL 8.0 Command Line Client** and run (replace with your local path using forward slashes `/`):
```sql
SOURCE /path/to/SmartCity-Crime-Analyzer/dbms/schema.sql;
SOURCE /path/to/SmartCity-Crime-Analyzer/dbms/data.sql;
```
Verify all 5 tables loaded cleanly:
```sql
USE chicago_crime_db;
SELECT 'community_areas' AS table_name, COUNT(*) AS rows_loaded FROM community_areas
UNION ALL SELECT 'police_districts', COUNT(*) FROM police_districts
UNION ALL SELECT 'offense_types', COUNT(*) FROM offense_types
UNION ALL SELECT 'location_types', COUNT(*) FROM location_types
UNION ALL SELECT 'crime_incidents', COUNT(*) FROM crime_incidents;
```

### Step 3: Configure Local Credentials & Start the Flask API
1. Install Python dependencies:
   ```bash
   python -m pip install flask flask-cors mysql-connector-python
   ```
2. Create a local **`dbms/.env`** file (ignored by Git):
   ```env
   MYSQL_PASSWORD=your_mysql_root_password
   ```
3. Start the API server:
   ```bash
   python dbms/app.py
   ```
   Confirm `http://127.0.0.1:5000/api/health` returns `"status": "ok"`.

### Step 4: Launch the Frontend
Open **`index.html`** using VS Code **Live Server** (or directly in your browser). Navigate to **Database** or **Query Lab** — the green **`Live MySQL 8.0 Connected`** badge will activate automatically.

---

## 🛡️ Security & API Guardrails
- Database credentials live exclusively in **`dbms/.env`**, excluded from version control via `.gitignore`.
- The `/api/query` endpoint enforces **read-only execution** (`SELECT`, `WITH`, `SHOW`, `DESCRIBE`, `EXPLAIN` only), blocks stacked statements (`;`), rejects DML/DDL keywords (`DROP`, `DELETE`, `UPDATE`, `INSERT`, `ALTER`), and caps query output at 500 rows.
