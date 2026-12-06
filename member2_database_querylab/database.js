/* MEMBER 2 — DATABASE PAGE JS (Live MySQL Health + Raw Preview + 1NF-BCNF Stepper + Schema Tabs + Modal) */
document.addEventListener("DOMContentLoaded", function () {
  const API_BASE = "http://127.0.0.1:5000";

  /* 1. Live MySQL 8.0 Health Check & Dynamic Row Count Sync */
  const badge = document.getElementById("dbLiveBadge");
  const badgeText = document.getElementById("dbLiveText");

  fetch(`${API_BASE}/api/health`)
    .then((res) => {
      if (!res.ok) throw new Error("API error");
      return res.json();
    })
    .then((data) => {
      if (data.status === "ok" && data.counts) {
        badge.classList.remove("offline");
        badge.classList.add("online");
        const total = data.counts.crime_incidents.toLocaleString();
        badgeText.textContent = `Live MySQL 8.0 Connected • ${data.database} (${total} crime incidents)`;

        document.querySelectorAll("[data-count-table]").forEach((el) => {
          const tbl = el.dataset.countTable;
          if (data.counts[tbl] !== undefined) {
            const countStr = data.counts[tbl].toLocaleString();
            el.textContent =
              tbl === "crime_incidents"
                ? `FACT TABLE • ${countStr} LIVE ROWS`
                : `${countStr} LIVE ROWS`;
          }
        });
      }
    })
    .catch(() => {
      badge.classList.add("offline");
      badgeText.textContent =
        "Static Documentation View • Run `python dbms/app.py` locally for live MySQL 8.0 sync";
    });

  /* 2. Original Raw CSV Preview Tabs */
  const rawSamples = {
    crimes: {
      headers: ["ID", "Date (TEXT)", "IUCR", "Primary Type", "Description", "Location Description", "District", "Community Area", "Location (Composite)"],
      rows: [
        ["14347008", "10/03/2026 12:00:00 AM", "1320", "CRIMINAL DAMAGE", "TO VEHICLE", "STREET", "12", "28.0", "POINT (-87.6467 41.8613)"],
        ["14348780", "10/03/2026 12:00:00 AM", "0910", "MOTOR VEHICLE THEFT", "AUTOMOBILE", "STREET", "14", "22.0", "POINT (-87.6843 41.9207)"],
        ["14138428", "01/01/2026 12:00:00 AM", "1726", "OFFENSE INVOLVING CHILDREN", "MINOR DISSEMINATE...", "OTHER (SPECIFY)", "61 (Invalid)", "0.0 (Invalid)", "NaN (Missing GPS)"],
        ["14210489", "07/14/2026 09:15:00 PM", "0486", "BATTERY", "DOMESTIC BATTERY SIMPLE", "NaN (791 NULLs)", "15", "25.0", "POINT (-87.7641 41.8830)"]
      ]
    },
    socio: {
      headers: ["Community Area Number", "COMMUNITY AREA NAME", "PERCENT HOUSEHOLDS BELOW POVERTY", "PER CAPITA INCOME (trailing space)", "HARDSHIP INDEX"],
      rows: [
        ["1.0 (float)", "Rogers Park", "23.6", "23939", "39.0"],
        ["8.0 (float)", "Near North Side", "12.9", "88669", "1.0"],
        ["25.0 (float)", "Austin", "28.6", "15957", "73.0"],
        ["NaN (Row 77 Anomaly)", "CHICAGO (Summary Row)", "19.7", "28202", "NaN (Missing)"]
      ]
    },
    police: {
      headers: ["DISTRICT (TEXT)", "DISTRICT NAME", "ADDRESS", "CITY", "STATE", "ZIP", "PHONE", "LOCATION (Composite)"],
      rows: [
        ["Headquarters (Anomaly)", "Headquarters", "3510 S Michigan Ave", "Chicago", "IL", "60653", "NaN (NULL)", "(41.8307, -87.6234)"],
        ["18", "Near North", "1160 N Larrabee St", "Chicago", "IL", "60610", "312-742-5870", "(41.9032, -87.6434)"],
        ["19", "Town Hall", "850 W Addison St", "Chicago", "IL", "60613", "312-744-8320", "(41.9474, -87.6515)"],
        ["1", "Central", "1718 S State St", "Chicago", "IL", "60616", "312-745-4290", "(41.8584, -87.6274)"]
      ]
    }
  };

  const rawHead = document.getElementById("rawHead");
  const rawBody = document.getElementById("rawBody");
  const rawBtns = document.querySelectorAll("#rawTabs .filter-btn");

  function showRaw(key) {
    const sample = rawSamples[key];
    rawHead.innerHTML = "<tr>" + sample.headers.map((h) => `<th>${h}</th>`).join("") + "</tr>";
    rawBody.innerHTML = sample.rows
      .map((r) => "<tr>" + r.map((c) => `<td>${c}</td>`).join("") + "</tr>")
      .join("");
  }

  rawBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      rawBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      showRaw(btn.dataset.raw);
    });
  });
  showRaw("crimes");

  /* 3. Interactive 1NF -> 2NF -> 3NF -> BCNF Stepper */
  const normSteps = {
    nf1: {
      title: "Step 1: Unnormalized Raw CSVs → First Normal Form (1NF)",
      rule: "Rule: Every attribute must hold atomic (indivisible) values, every row must be uniquely identifiable with a non-null PK, and columns must have consistent types.",
      problems: [
        "<code>Location</code> stored composite coordinates <code>POINT (-87.64 41.86)</code> duplicating atomic latitude/longitude.",
        "<code>Date</code> stored as formatted text instead of atomic SQL <code>DATETIME</code>.",
        "Row 77 (<code>CHICAGO</code>) in <code>socioeconomic.csv</code> had a <code>NULL</code> primary key; Row 0 (<code>Headquarters</code>) mixed text and integers in <code>DISTRICT</code>.",
        "791 null <code>Location Description</code> rows, 356 null GPS rows, 1 null area, and 8 invalid/orphan FK codes (Area 0, District 31/61)."
      ],
      actions: [
        "Dropped composite <code>Location</code> text columns and retained atomic <code>latitude</code> and <code>longitude</code>.",
        "Parsed <code>Date</code> into MySQL <code>DATETIME</code>; stripped trailing whitespace from <code>PER CAPITA INCOME</code>.",
        "Removed Row 77 (<code>CHICAGO</code>) and Row 0 (<code>Headquarters</code>), casting PKs to clean integers.",
        "Imputed 791 missing premise strings as <code>'UNKNOWN'</code> and removed 357 incomplete + 8 orphan FK rows → <strong>175,649 valid rows</strong>."
      ],
      outcome: "1NF Achieved ✓ — All 3 working relations now have atomic attributes, valid integer/code keys, and zero repeating groups."
    },
    nf2: {
      title: "Step 2: 1NF → Second Normal Form (2NF)",
      rule: "Rule: Relation must be in 1NF and have no partial dependencies (no non-prime attribute may depend on only part of a composite candidate key).",
      problems: [
        "Checked all candidate keys across the 3 tables to test whether any composite key existed.",
        "Confirmed <code>Case Number</code> cannot serve as a key because 23 multi-offense incidents share the same case number."
      ],
      actions: [
        "<code>crime_incidents</code> uses single-attribute Primary Key <code>incident_id</code>.",
        "<code>community_areas</code> uses single-attribute Primary Key <code>community_area_id</code> (1–77).",
        "<code>police_districts</code> uses single-attribute Primary Key <code>district_id</code> (22 active patrol districts).",
        "Because no table has a composite primary key, partial functional dependencies are mathematically impossible."
      ],
      outcome: "2NF Achieved ✓ — Every non-key attribute is fully functionally dependent on the entire primary key."
    },
    nf3: {
      title: "Step 3: 2NF → Third Normal Form (3NF) — Table Splits",
      rule: "Rule: Relation must be in 2NF and contain no transitive dependencies (no non-key attribute may determine another non-key attribute).",
      problems: [
        "<strong>FD2:</strong> <code>incident_id → iucr_code → {primary_type, description, fbi_code}</code> caused massive redundancy &amp; update anomalies across 175k rows.",
        "<strong>Repeated Text:</strong> 121 premise strings (e.g., <code>STREET</code>, <code>APARTMENT</code>) repeated 175,649 times.",
        "<strong>FD3 &amp; FD8:</strong> <code>incident_date → Year</code> (derived) and <code>zip_code → {CITY, STATE}</code> (transitive &amp; constant across Chicago)."
      ],
      actions: [
        "<strong>Split 1 → <code>offense_types</code> (326 rows):</strong> Extracted <code>(iucr_code PK, primary_type, description, fbi_code)</code>; kept <code>iucr_code</code> as FK in <code>crime_incidents</code>.",
        "<strong>Split 2 → <code>location_types</code> (121 rows):</strong> Extracted <code>(location_type_id PK, location_description UNIQUE)</code>; kept <code>location_type_id</code> as FK in <code>crime_incidents</code>.",
        "<strong>Redundant Column Removal:</strong> Dropped derived <code>Year</code>, constant <code>CITY/STATE</code>, <code>X/Y Coordinate</code>, <code>Updated On</code>, and unused contact fields."
      ],
      outcome: "3NF Achieved ✓ — 3 flat files decomposed into 5 clean tables (4 dimension tables + 1 fact table) with zero transitive dependencies."
    },
    bcnf: {
      title: "Step 4: 3NF → Boyce-Codd Normal Form (BCNF) Verification",
      rule: "Rule: For every non-trivial functional dependency X → Y in every table, X MUST be a superkey of that table.",
      problems: [
        "Verified every remaining determinant across all 5 tables to ensure no overlapping candidate keys or non-superkey determinants remained.",
        "Verified lossless-join property and dependency preservation after decomposition."
      ],
      actions: [
        "<code>community_areas</code>: Determinants are <code>community_area_id</code> (PK) and <code>area_name</code> (UNIQUE) — both are superkeys ✓",
        "<code>police_districts</code>: Determinants are <code>district_id</code> (PK) and <code>district_name</code> (UNIQUE) — both are superkeys ✓",
        "<code>offense_types</code>: Only determinant is <code>iucr_code</code> (PK) — superkey ✓",
        "<code>location_types</code>: Determinants are <code>location_type_id</code> (PK) and <code>location_description</code> (UNIQUE) — both are superkeys ✓",
        "<code>crime_incidents</code>: Only determinant is <code>incident_id</code> (PK); all 4 FKs reference parent PKs (lossless join guaranteed) ✓"
      ],
      outcome: "BCNF Verified ✓ — All 5 tables satisfy BCNF with lossless joins, full FD preservation, and enforced PK/FK/CHECK/UNIQUE/DEFAULT constraints in MySQL 8.0."
    }
  };

  const normCard = document.getElementById("normCard");
  const normBtns = document.querySelectorAll("#normTabs .filter-btn");

  function showNorm(stepKey) {
    const s = normSteps[stepKey];
    normCard.innerHTML = `
      <h3>${s.title}</h3>
      <p class="norm-rule">${s.rule}</p>
      <div class="norm-columns">
        <div class="norm-box">
          <h4>Issues / Checks</h4>
          <ul>${s.problems.map((p) => `<li>${p}</li>`).join("")}</ul>
        </div>
        <div class="norm-box">
          <h4>Decomposition &amp; Reason</h4>
          <ul>${s.actions.map((a) => `<li>${a}</li>`).join("")}</ul>
        </div>
      </div>
      <div class="norm-outcome">${s.outcome}</div>
    `;
  }

  normBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      normBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      showNorm(btn.dataset.step);
    });
  });
  showNorm("nf1");

  /* 4. Interactive Table Column & Constraint Definitions */
  const tables = {
    incidents: [
      ["incident_id", "INT", "PK, CHECK (> 0)", "Unique Chicago Police incident ID"],
      ["case_number", "VARCHAR(16)", "NOT NULL", "CPD case report number (non-unique for multi-offense cases)"],
      ["incident_date", "DATETIME", "NOT NULL", "Atomic timestamp of reported crime"],
      ["block", "VARCHAR(100)", "NOT NULL, DEFAULT 'UNKNOWN BLOCK'", "Anonymized city street block"],
      ["iucr_code", "VARCHAR(10)", "FK, NOT NULL", "References offense_types(iucr_code)"],
      ["location_type_id", "INT", "FK, NOT NULL", "References location_types(location_type_id)"],
      ["arrest", "TINYINT(1)", "NOT NULL, DEFAULT 0, CHECK (0,1)", "1 = Arrest made, 0 = No arrest"],
      ["domestic", "TINYINT(1)", "NOT NULL, DEFAULT 0, CHECK (0,1)", "1 = Domestic incident, 0 = Non-domestic"],
      ["beat / ward", "INT", "NOT NULL, CHECK (beat>0, ward 0–50)", "Police patrol beat and city ward (ward DEFAULT 0)"],
      ["district_id", "INT", "FK, NOT NULL", "References police_districts(district_id)"],
      ["community_area_id", "INT", "FK, NOT NULL", "References community_areas(community_area_id)"],
      ["latitude / longitude", "DECIMAL(9,6)", "NOT NULL, CHECK (valid GPS)", "Atomic incident coordinates"]
    ],
    areas: [
      ["community_area_id", "INT", "PK, CHECK (1–77)", "Official Chicago community area number"],
      ["area_name", "VARCHAR(100)", "NOT NULL, UNIQUE", "Alternate candidate key — neighborhood name"],
      ["pct_housing_crowded", "DECIMAL(5,2)", "NOT NULL, DEFAULT 0.00, CHECK (0–100)", "Percentage of crowded housing units"],
      ["pct_below_poverty", "DECIMAL(5,2)", "NOT NULL, DEFAULT 0.00, CHECK (0–100)", "Percentage of households below poverty line"],
      ["pct_unemployed", "DECIMAL(5,2)", "NOT NULL, DEFAULT 0.00, CHECK (0–100)", "Percentage aged 16+ unemployed"],
      ["pct_no_hs_diploma", "DECIMAL(5,2)", "NOT NULL, DEFAULT 0.00", "Percentage aged 25+ without high school diploma"],
      ["pct_under_18_over_64", "DECIMAL(5,2)", "NOT NULL, DEFAULT 0.00", "Dependent age population percentage"],
      ["per_capita_income", "INT", "NOT NULL, CHECK (> 0)", "Per capita annual income in USD"],
      ["hardship_index", "INT", "NOT NULL, CHECK (1–100)", "Composite socioeconomic hardship score"]
    ],
    districts: [
      ["district_id", "INT", "PK, CHECK (> 0)", "Numbered CPD patrol district (22 active)"],
      ["district_name", "VARCHAR(100)", "NOT NULL, UNIQUE", "Official district name (e.g., Central, Harrison)"],
      ["address", "VARCHAR(150)", "NOT NULL", "Police district headquarters street address"],
      ["zip_code", "VARCHAR(10)", "NOT NULL, DEFAULT '60600'", "Chicago ZIP code"],
      ["phone", "VARCHAR(25)", "NOT NULL, DEFAULT 'UNKNOWN'", "District station non-emergency telephone"],
      ["latitude / longitude", "DECIMAL(9,6)", "NOT NULL, CHECK (valid GPS)", "Station GPS coordinates for distance analysis"]
    ],
    offenses: [
      ["iucr_code", "VARCHAR(10)", "PK", "Illinois Uniform Crime Reporting code (326 unique)"],
      ["primary_type", "VARCHAR(60)", "NOT NULL", "Main offense category (31 categories)"],
      ["description", "VARCHAR(150)", "NOT NULL", "Detailed offense subcategory"],
      ["fbi_code", "VARCHAR(10)", "NOT NULL, DEFAULT '00'", "FBI Uniform Crime Reporting classification code"]
    ],
    locations: [
      ["location_type_id", "INT", "PK, CHECK (> 0)", "Surrogate key for premise category (1–121)"],
      ["location_description", "VARCHAR(120)", "NOT NULL, UNIQUE, DEFAULT 'UNKNOWN'", "Standardized premise string (STREET, APARTMENT, UNKNOWN)"]
    ]
  };

  const schemaBody = document.getElementById("schemaBody");
  const tabButtons = document.querySelectorAll("#schemaTabs .filter-btn");

  function showTable(name) {
    schemaBody.innerHTML = tables[name]
      .map(
        (col) =>
          `<tr><td><code>${col[0]}</code></td><td>${col[1]}</td><td><strong>${col[2]}</strong></td><td>${col[3]}</td></tr>`
      )
      .join("");
  }

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      showTable(btn.dataset.table);
    });
  });
  showTable("incidents");

  /* 5. Click-to-zoom full-screen ER diagram viewer */
  const modal = document.getElementById("imgModal");
  const modalImg = document.getElementById("modalImg");
  const modalCaption = document.getElementById("modalCaption");
  const closeModal = document.getElementById("closeModal");

  document.querySelectorAll(".diagram-card img").forEach((img) => {
    img.addEventListener("click", () => {
      modalImg.src = img.src;
      modalImg.alt = img.alt;
      modalCaption.textContent = img.alt;
      modal.classList.remove("hidden");
    });
  });

  closeModal.addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });
});