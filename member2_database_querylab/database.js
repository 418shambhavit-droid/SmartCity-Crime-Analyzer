/* MEMBER 2 — DATABASE PRESENTATION JS (Live MySQL Sync + Raw Data + Formal FD-by-FD 1NF-BCNF Engine + Schema Tabs + Modal) */
document.addEventListener("DOMContentLoaded", function () {
  const API_BASE = "http://127.0.0.1:5000";

  /* 1. Live MySQL 8.0 Health Check & Dynamic Row Count Sync */
  const badge = document.getElementById("dbLiveBadge");
  const badgeText = document.getElementById("dbLiveText");
  const archLiveStatus = document.getElementById("archLiveStatus");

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
        if (archLiveStatus) {
          archLiveStatus.textContent = `Active Now: Live MySQL 8.0 Mode via Flask (${total} incidents synced from localhost:3306)`;
          archLiveStatus.style.color = "#9ae6b4";
        }
        document.querySelectorAll("[data-count-table]").forEach((el) => {
          const tbl = el.dataset.countTable;
          if (data.counts[tbl] !== undefined) {
            const c = data.counts[tbl].toLocaleString();
            el.textContent = tbl === "crime_incidents" ? `FACT TABLE • ${c} LIVE ROWS` : `${c} LIVE ROWS`;
          }
        });
      }
    })
    .catch(() => {
      badge.classList.add("offline");
      badgeText.textContent = "Online Static Mode • Run `python dbms/app.py` locally for Live MySQL 8.0";
      if (archLiveStatus) {
        archLiveStatus.textContent = "Active Now: Online Static Snapshot Mode (GitHub Pages fallback — run `python dbms/app.py` locally for live MySQL)";
        archLiveStatus.style.color = "#f6d5b0";
      }
    });

  /* 2. Original Raw CSV Preview Tabs */
  const rawSamples = {
    crimes: {
      headers: ["ID", "Date (TEXT)", "IUCR", "Primary Type", "Description", "Location Description", "District", "Community Area", "Location (Composite)"],
      rows: [
        ["14347008", "10/03/2026 12:00:00 AM", "1320", "CRIMINAL DAMAGE", "TO VEHICLE", "STREET", "12", "28.0", "POINT (-87.6467 41.8613)"],
        ["14348780", "10/03/2026 12:00:00 AM", "0910", "MOTOR VEHICLE THEFT", "AUTOMOBILE", "STREET", "14", "22.0", "POINT (-87.6843 41.9207)"],
        ["14138428", "01/01/2026 12:00:00 AM", "1726", "OFFENSE INVOLVING CHILDREN", "MINOR DISSEMINATE...", "OTHER (SPECIFY)", "61 (Orphan)", "0.0 (Invalid)", "NaN (Missing GPS)"],
        ["14210489", "07/14/2026 09:15:00 PM", "0486", "BATTERY", "DOMESTIC BATTERY SIMPLE", "NaN (791 NULLs)", "15", "25.0", "POINT (-87.7641 41.8830)"]
      ]
    },
    socio: {
      headers: ["Community Area Number", "COMMUNITY AREA NAME", "PERCENT HOUSEHOLDS BELOW POVERTY", "PER CAPITA INCOME (trailing space)", "HARDSHIP INDEX"],
      rows: [
        ["1.0 (float)", "Rogers Park", "23.6", "23939", "39.0"],
        ["8.0 (float)", "Near North Side", "12.9", "88669", "1.0"],
        ["25.0 (float)", "Austin", "28.6", "15957", "73.0"],
        ["NaN (Row 77 Anomaly)", "CHICAGO (City Summary)", "19.7", "28202", "NaN (Missing)"]
      ]
    },
    police: {
      headers: ["DISTRICT (Mixed)", "DISTRICT NAME", "ADDRESS", "CITY", "STATE", "ZIP", "PHONE", "LOCATION (Composite)"],
      rows: [
        ["Headquarters (Text PK)", "Headquarters", "3510 S Michigan Ave", "Chicago", "IL", "60653", "NaN (NULL)", "(41.8307, -87.6234)"],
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
    const s = rawSamples[key];
    rawHead.innerHTML = "<tr>" + s.headers.map((h) => `<th>${h}</th>`).join("") + "</tr>";
    rawBody.innerHTML = s.rows.map((r) => "<tr>" + r.map((c) => `<td>${c}</td>`).join("") + "</tr>").join("");
  }
  rawBtns.forEach((btn) => btn.addEventListener("click", () => {
    rawBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    showRaw(btn.dataset.raw);
  }));
  showRaw("crimes");

  /* 3. Formal FD-by-FD Normalization Engine (1NF -> 2NF NAND -> 3NF Splits -> BCNF Proof) */
  const normStages = {
    nf1: {
      title: "Stage 1: First Normal Form (1NF) — Atomicity & Entity Integrity",
      formula: `<strong>1NF Requirement:</strong> Every cell must hold a single atomic value, every column must have a consistent domain, and every row must have a valid non-null Primary Key.`,
      tableHeaders: ["Raw Table", "1NF Violation Detected", "Verdict", "Fix Applied"],
      tableRows: [
        ["<code>crimes_2026</code>", "<code>Location</code> holds composite <code>POINT (-87.64 41.86)</code>", '<span class="tag-warn">FAILS 1NF</span>', "Dropped composite <code>Location</code>; retained atomic <code>latitude</code> &amp; <code>longitude</code>.", true],
        ["<code>crimes_2026</code>", "Text <code>Date</code>; 791 null premises; 357 null GPS/area + 8 orphan FKs", '<span class="tag-warn">FAILS 1NF</span>', "Parsed to <code>DATETIME</code>, imputed 791 null premises as <code>'UNKNOWN'</code>, dropped 365 invalid rows &rarr; <strong>175,649 valid rows</strong>.", true],
        ["<code>socioeconomic</code>", "Row 77 (<code>CHICAGO</code>) has <code>NULL</code> PK; float PKs; space in header", '<span class="tag-warn">FAILS 1NF</span>', "Dropped Row 77, cast <code>community_area_id</code> to <code>INT</code> (1–77), trimmed header whitespace.", true],
        ["<code>Police_Stations</code>", "Row 0 (<code>Headquarters</code>) mixes text inside numeric <code>DISTRICT</code>; composite <code>LOCATION</code>", '<span class="tag-warn">FAILS 1NF</span>', "Dropped Row 0, cast <code>district_id</code> to <code>INT</code> (22 precincts), dropped composite <code>LOCATION</code>.", true]
      ],
      leftTitle: "Before 1NF",
      leftItems: [
        "3 raw unlinked CSVs (176,014 + 78 + 23 rows) with composite strings &amp; broken keys.",
        "MySQL Primary Key &amp; Foreign Key creation fails on raw files."
      ],
      rightTitle: "After 1NF (3 Clean Base Tables)",
      rightItems: [
        "<code>crimes_1nf</code> (175,649 rows, PK = <code>incident_id</code>)",
        "<code>community_areas</code> (77 rows, PK = <code>community_area_id</code>)",
        "<code>police_districts</code> (22 rows, PK = <code>district_id</code>)"
      ],
      outcome: "1NF Achieved ✓ — Atomic domains, clean types, and valid non-null Primary Keys across all 3 working tables."
    },

    nf2: {
      title: "Stage 2: Second Normal Form (2NF) — Formal NAND Partial-Dependency Check",
      formula: `<strong>2NF Formal Condition (NAND Rule):</strong> For every FD <code>&alpha; &rarr; &beta;</code>, <strong>&not;(&alpha; &sub; CK &nbsp;&and;&nbsp; &beta; is Non-Prime)</strong>.<br>In words: It is forbidden for a Non-Prime attribute (&beta;) to depend on a proper subset (&alpha;) of any Candidate Key.`,
      tableHeaders: ["FD", "&alpha; &rarr; &beta;", "A: &alpha; &sub; CK?", "B: &beta; Non-Prime?", "NAND: &not;(A &and; B)", "2NF Verdict"],
      tableRows: [
        ["<code>FD1</code>", "<code>ID &rarr; all 21 cols</code>", "FALSE (&alpha; = full CK, |CK|=1)", "TRUE", "&not;(F &and; T) = TRUE", '<span class="tag-pass">PASSES 2NF</span>', false],
        ["<code>FD2</code>", "<code>IUCR &rarr; Primary Type, Desc, FBI</code>", "FALSE (IUCR &nsub; {ID})", "TRUE", "&not;(F &and; T) = TRUE", '<span class="tag-pass">PASSES 2NF*</span>', false],
        ["<code>FD3</code>", "<code>Date &rarr; Year</code>", "FALSE (Date &nsub; {ID})", "TRUE", "&not;(F &and; T) = TRUE", '<span class="tag-pass">PASSES 2NF*</span>', false],
        ["<code>FD5</code>", "<code>Area_ID &rarr; Name, 7 metrics</code>", "FALSE (&alpha; = full CK, |CK|=1)", "Mixed", "&not;(F &and; T) = TRUE", '<span class="tag-pass">PASSES 2NF</span>', false],
        ["<code>FD6</code>", "<code>Area_Name &rarr; Area_ID, 7 metrics</code>", "FALSE (&alpha; = full CK, |CK|=1)", "Mixed", "&not;(F &and; T) = TRUE", '<span class="tag-pass">PASSES 2NF</span>', false],
        ["<code>FD7</code>", "<code>District_ID &rarr; Name, Addr, ...</code>", "FALSE (&alpha; = full CK, |CK|=1)", "Mixed", "&not;(F &and; T) = TRUE", '<span class="tag-pass">PASSES 2NF</span>', false],
        ["<code>FD8</code>", "<code>ZIP &rarr; CITY, STATE</code>", "FALSE (ZIP &nsub; {District_ID})", "TRUE", "&not;(F &and; T) = TRUE", '<span class="tag-pass">PASSES 2NF*</span>', false]
      ],
      leftTitle: "Why Every Table Automatically Passes 2NF",
      leftItems: [
        "Every Candidate Key in all 3 relations has <strong>size 1</strong> (<code>{incident_id}</code>, <code>{community_area_id}</code>, <code>{area_name}</code>, <code>{district_id}</code>, <code>{district_name}</code>).",
        "A single-attribute key has no non-empty proper subset, so <code>A (&alpha; &sub; CK)</code> is ALWAYS <strong>FALSE</strong>.",
        "Therefore the NAND rule <code>&not;(False &and; True)</code> evaluates to <strong>TRUE</strong> for every FD — zero partial dependencies exist."
      ],
      rightTitle: "Why *FDs Still Fail Next Stage",
      rightItems: [
        "<code>FD2</code>, <code>FD3</code>, and <code>FD8</code> pass 2NF only because their &alpha; is NOT part of any key.",
        "They are <strong>Transitive Dependencies</strong> (Non-Key &rarr; Non-Key) — caught and split in Stage 3 (3NF)."
      ],
      outcome: "2NF Achieved ✓ — Zero partial dependencies exist (no split required at 2NF; transitive dependencies proceed to 3NF)."
    },

    nf3: {
      title: "Stage 3: Third Normal Form (3NF) — Transitive Dependency Check & Table Splits",
      formula: `<strong>3NF Formal Condition:</strong> For every non-trivial FD <code>&alpha; &rarr; &beta;</code>, <strong>(&alpha; is a Superkey) &nbsp;&or;&nbsp; (&beta; is a Prime Attribute)</strong>.<br>If BOTH are FALSE (Non-Key &rarr; Non-Key), it violates 3NF and must be decomposed.`,
      tableHeaders: ["FD", "&alpha; &rarr; &beta;", "A: &alpha; Superkey?", "B: &beta; Prime?", "3NF (A &or; B)", "Decomposition Action"],
      tableRows: [
        ["<code>FD1</code>", "<code>incident_id &rarr; rest</code>", "TRUE (PK)", "FALSE", '<span class="tag-pass">PASS</span>', "Keep in <code>crime_incidents</code>.", false],
        ["<code>FD2</code>", "<code>iucr_code &rarr; primary_type, description, fbi_code</code>", "FALSE", "FALSE", '<span class="tag-warn">FAILS 3NF</span>', "<strong>SPLIT 1:</strong> Extract <code>offense_types(iucr_code PK, primary_type, description, fbi_code)</code>; keep <code>iucr_code</code> FK.", true],
        ["<code>FD3</code>", "<code>incident_date &rarr; Year</code>", "FALSE", "FALSE", '<span class="tag-warn">FAILS 3NF</span>', "<strong>DROP:</strong> Derived column (computable via <code>YEAR(incident_date)</code>).", true],
        ["<code>FD5</code>", "<code>community_area_id &rarr; area_name, 7 metrics</code>", "TRUE (PK)", "Mixed", '<span class="tag-pass">PASS</span>', "Keep in <code>community_areas</code>.", false],
        ["<code>FD6</code>", "<code>area_name &rarr; community_area_id, 7 metrics</code>", "TRUE (CK)", "Mixed", '<span class="tag-pass">PASS</span>', "Enforce <code>UNIQUE(area_name)</code> in <code>community_areas</code>.", false],
        ["<code>FD7</code>", "<code>district_id &rarr; district_name, addr, ...</code>", "TRUE (PK)", "Mixed", '<span class="tag-pass">PASS</span>', "Keep in <code>police_districts</code>.", false],
        ["<code>FD8</code>", "<code>zip_code &rarr; CITY, STATE</code>", "FALSE", "FALSE", '<span class="tag-warn">FAILS 3NF</span>', "<strong>DROP:</strong> Transitive &amp; constant citywide (<code>'Chicago', 'IL'</code>).", true],
        ["<code>Premise</code>", "121 repeated <code>location_description</code> strings &times; 175k rows", "Redundancy", "Non-Prime", '<span class="tag-info">LOOKUP SPLIT</span>', "<strong>SPLIT 2:</strong> Extract <code>location_types(location_type_id PK, location_description UNIQUE)</code>; keep integer FK.", true]
      ],
      leftTitle: "Where & Why We Split the Tables",
      leftItems: [
        "<strong>Split 1 (<code>offense_types</code> — 326 rows):</strong> Eliminates <code>FD2</code> transitive dependency; prevents update anomalies if a crime description changes.",
        "<strong>Split 2 (<code>location_types</code> — 121 rows):</strong> Eliminates 175,649 repeated premise strings (<code>STREET</code>, <code>APARTMENT</code>) and enforces standardized vocabulary."
      ],
      rightTitle: "Final 5-Table Star Schema Produced",
      rightItems: [
        "1. <code>community_areas</code> (77 rows) — PK: <code>community_area_id</code>",
        "2. <code>police_districts</code> (22 rows) — PK: <code>district_id</code>",
        "3. <code>offense_types</code> (326 rows) — PK: <code>iucr_code</code>",
        "4. <code>location_types</code> (121 rows) — PK: <code>location_type_id</code>",
        "5. <code>crime_incidents</code> (175,649 rows) — PK: <code>incident_id</code> + 4 FKs"
      ],
      outcome: "3NF Achieved ✓ — All transitive dependencies and text repetition anomalies removed via 2 clean table splits (3 CSVs &rarr; 5 tables)."
    },

    bcnf: {
      title: "Stage 4: Boyce-Codd Normal Form (BCNF) + Lossless Join & Dependency Proof",
      formula: `<strong>BCNF Formal Condition:</strong> For EVERY non-trivial FD <code>&alpha; &rarr; &beta;</code> in EVERY final table, <strong>&alpha; MUST be a Superkey</strong>.<br>(Removes 3NF's "&beta; is prime" loophole — zero non-superkey determinants permitted anywhere.)`,
      tableHeaders: ["Final Table", "All Surviving Non-Trivial FDs", "Determinants (&alpha;)", "Every &alpha; a Superkey?", "BCNF Verdict"],
      tableRows: [
        ["<code>community_areas</code> (77)", "<code>community_area_id &rarr; all</code> &amp; <code>area_name &rarr; all</code>", "<code>community_area_id</code> (PK), <code>area_name</code> (UK)", "YES — both are CKs", '<span class="tag-pass">BCNF ✓</span>', false],
        ["<code>police_districts</code> (22)", "<code>district_id &rarr; all</code> &amp; <code>district_name &rarr; all</code>", "<code>district_id</code> (PK), <code>district_name</code> (UK)", "YES — both are CKs", '<span class="tag-pass">BCNF ✓</span>', false],
        ["<code>offense_types</code> (326)", "<code>iucr_code &rarr; primary_type, description, fbi_code</code>", "<code>iucr_code</code> (PK)", "YES — only PK", '<span class="tag-pass">BCNF ✓</span>', false],
        ["<code>location_types</code> (121)", "<code>location_type_id &harr; location_description</code>", "<code>location_type_id</code> (PK), <code>location_description</code> (UK)", "YES — both are CKs", '<span class="tag-pass">BCNF ✓</span>', false],
        ["<code>crime_incidents</code> (175,649)", "<code>incident_id &rarr; case_number, date, 4 FKs, flags, gps</code>", "<code>incident_id</code> (PK)", "YES — only PK", '<span class="tag-pass">BCNF ✓</span>', false]
      ],
      leftTitle: "Lossless-Join Proof: (R1 &cap; R2) &rarr; R1 or R2",
      leftItems: [
        "<strong>Split 1:</strong> <code>crime_incidents &cap; offense_types = {iucr_code}</code>, which is the PK (Superkey) of <code>offense_types</code> &rarr; <strong>Lossless ✓</strong>",
        "<strong>Split 2:</strong> <code>crime_incidents &cap; location_types = {location_type_id}</code>, which is the PK (Superkey) of <code>location_types</code> &rarr; <strong>Lossless ✓</strong>",
        "Joining all 5 tables reconstructs all 175,649 incidents with zero spurious tuples."
      ],
      rightTitle: "Dependency Preservation Proof",
      rightItems: [
        "Every surviving FD sits completely inside one table (<code>FD1</code> in <code>crime_incidents</code>, <code>FD2</code> in <code>offense_types</code>, <code>FD5/FD6</code> in <code>community_areas</code>, <code>FD7</code> in <code>police_districts</code>).",
        "Zero FDs lost across splits — MySQL verifies all keys &amp; constraints locally without cross-table triggers &rarr; <strong>Preserved ✓</strong>"
      ],
      outcome: "BCNF Verified ✓ — All 5 tables strictly satisfy BCNF with lossless joins, 100% dependency preservation, and zero redundancy."
    }
  };

  const normContainer = document.getElementById("normStageContainer");
  const normBtns = document.querySelectorAll("#normTabs .filter-btn");

  function renderNormStage(key) {
    const s = normStages[key];
    const headHtml = "<tr>" + s.tableHeaders.map((h) => `<th>${h}</th>`).join("") + "</tr>";
    const bodyHtml = s.tableRows.map((row) => {
      const isFail = row[row.length - 1] === true;
      return `<tr class="${isFail ? "row-fail" : ""}">${row.slice(0, -1).map((c) => `<td>${c}</td>`).join("")}</tr>`;
    }).join("");

    normContainer.innerHTML = `
      <h3>${s.title}</h3>
      <div class="formula-box">${s.formula}</div>
      <div class="norm-table-wrap">
        <table class="norm-eval-table"><thead>${headHtml}</thead><tbody>${bodyHtml}</tbody></table>
      </div>
      <div class="grid-2">
        <div class="split-box"><h4>${s.leftTitle}</h4><ul>${s.leftItems.map((i) => `<li>${i}</li>`).join("")}</ul></div>
        <div class="split-box"><h4>${s.rightTitle}</h4><ul>${s.rightItems.map((i) => `<li>${i}</li>`).join("")}</ul></div>
      </div>
      <div class="norm-outcome">${s.outcome}</div>`;
  }

  normBtns.forEach((btn) => btn.addEventListener("click", () => {
    normBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderNormStage(btn.dataset.step);
  }));
  renderNormStage("nf1");

  /* 4. Interactive Table Column & Constraint Inspector */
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
      ["beat / ward", "INT", "NOT NULL, CHECK (beat>0, ward 0–50)", "Patrol beat and city ward (ward DEFAULT 0)"],
      ["district_id", "INT", "FK, NOT NULL", "References police_districts(district_id)"],
      ["community_area_id", "INT", "FK, NOT NULL", "References community_areas(community_area_id)"],
      ["latitude / longitude", "DECIMAL(9,6)", "NOT NULL, CHECK (valid GPS)", "Atomic GPS coordinates"]
    ],
    areas: [
      ["community_area_id", "INT", "PK, CHECK (1–77)", "Official Chicago community area number"],
      ["area_name", "VARCHAR(100)", "NOT NULL, UNIQUE", "Alternate candidate key — neighborhood name"],
      ["pct_housing_crowded", "DECIMAL(5,2)", "NOT NULL, DEFAULT 0.00, CHECK (0–100)", "% crowded housing units"],
      ["pct_below_poverty", "DECIMAL(5,2)", "NOT NULL, DEFAULT 0.00, CHECK (0–100)", "% households below poverty"],
      ["pct_unemployed", "DECIMAL(5,2)", "NOT NULL, DEFAULT 0.00, CHECK (0–100)", "% aged 16+ unemployed"],
      ["pct_no_hs_diploma", "DECIMAL(5,2)", "NOT NULL, DEFAULT 0.00", "% aged 25+ without high school diploma"],
      ["pct_under_18_over_64", "DECIMAL(5,2)", "NOT NULL, DEFAULT 0.00", "Dependent age population %"],
      ["per_capita_income", "INT", "NOT NULL, CHECK (> 0)", "Per capita annual income (USD)"],
      ["hardship_index", "INT", "NOT NULL, CHECK (1–100)", "Composite socioeconomic hardship score"]
    ],
    districts: [
      ["district_id", "INT", "PK, CHECK (> 0)", "Numbered CPD patrol district (22 active)"],
      ["district_name", "VARCHAR(100)", "NOT NULL, UNIQUE", "Alternate candidate key — district name"],
      ["address", "VARCHAR(150)", "NOT NULL", "District headquarters street address"],
      ["zip_code", "VARCHAR(10)", "NOT NULL, DEFAULT '60600'", "Chicago ZIP code"],
      ["phone", "VARCHAR(25)", "NOT NULL, DEFAULT 'UNKNOWN'", "Station non-emergency phone"],
      ["latitude / longitude", "DECIMAL(9,6)", "NOT NULL, CHECK (valid GPS)", "Station GPS coordinates"]
    ],
    offenses: [
      ["iucr_code", "VARCHAR(10)", "PK", "Illinois Uniform Crime Reporting code (326 unique)"],
      ["primary_type", "VARCHAR(60)", "NOT NULL", "Main offense category (31 categories)"],
      ["description", "VARCHAR(150)", "NOT NULL", "Detailed offense subcategory"],
      ["fbi_code", "VARCHAR(10)", "NOT NULL, DEFAULT '00'", "FBI UCR classification code"]
    ],
    locations: [
      ["location_type_id", "INT", "PK, CHECK (> 0)", "Surrogate key for premise category (1–121)"],
      ["location_description", "VARCHAR(120)", "NOT NULL, UNIQUE, DEFAULT 'UNKNOWN'", "Standardized premise string"]
    ]
  };

  const schemaBody = document.getElementById("schemaBody");
  const tabButtons = document.querySelectorAll("#schemaTabs .filter-btn");
  function showTable(name) {
    schemaBody.innerHTML = tables[name].map((c) => `<tr><td><code>${c[0]}</code></td><td>${c[1]}</td><td><strong>${c[2]}</strong></td><td>${c[3]}</td></tr>`).join("");
  }
  tabButtons.forEach((btn) => btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    showTable(btn.dataset.table);
  }));
  showTable("incidents");

  /* 5. Full-screen ER Diagram Zoom Modal + Escape Key */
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
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.classList.add("hidden"); });
});