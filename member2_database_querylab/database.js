/* MEMBER 2 — DATABASE PAGE JS (Interactive Schema Tabs) */
document.addEventListener("DOMContentLoaded", function () {
  const tables = {
    incidents: [
      ["incident_id", "INT", "PK", "Unique Chicago Police incident ID"],
      ["case_number", "VARCHAR(16)", "NOT NULL", "CPD case report number"],
      ["incident_date", "DATETIME", "NOT NULL", "Date and time of reported crime"],
      ["iucr_code", "VARCHAR(10)", "FK", "Links to offense_types(iucr_code)"],
      ["location_type_id", "INT", "FK", "Links to location_types(location_type_id)"],
      ["district_id", "INT", "FK", "Links to police_districts(district_id)"],
      ["community_area_id", "INT", "FK", "Links to community_areas(community_area_id)"],
      ["arrest / domestic", "TINYINT(1)", "NOT NULL", "1 = Yes, 0 = No"]
    ],
    areas: [
      ["community_area_id", "INT", "PK", "Official Chicago community area (1–77)"],
      ["area_name", "VARCHAR(100)", "NOT NULL", "Neighborhood name (e.g., Austin, Loop)"],
      ["hardship_index", "INT", "—", "Socioeconomic hardship score (1–98)"],
      ["per_capita_income", "INT", "—", "Per capita income in USD"],
      ["pct_below_poverty", "DECIMAL(5,2)", "—", "Percentage of households below poverty"]
    ],
    districts: [
      ["district_id", "INT", "PK", "Numbered CPD patrol district (22 active)"],
      ["district_name", "VARCHAR(100)", "NOT NULL", "District name (e.g., Harrison, Central)"],
      ["address", "VARCHAR(150)", "—", "Police station street address"],
      ["latitude / longitude", "DECIMAL(9,6)", "—", "GPS coordinates for proximity analysis"]
    ],
    offenses: [
      ["iucr_code", "VARCHAR(10)", "PK", "Illinois Uniform Crime Reporting code"],
      ["primary_type", "VARCHAR(60)", "NOT NULL", "Main offense type (31 categories)"],
      ["description", "VARCHAR(150)", "NOT NULL", "Detailed offense subcategory"],
      ["fbi_code", "VARCHAR(10)", "—", "FBI crime classification code"]
    ],
    locations: [
      ["location_type_id", "INT", "PK", "Surrogate key for premise type (1–121)"],
      ["location_description", "VARCHAR(120)", "UNIQUE", "Premise name (STREET, APARTMENT, UNKNOWN)"]
    ]
  };

  const schemaBody = document.getElementById("schemaBody");
  const tabButtons = document.querySelectorAll("#schemaTabs .filter-btn");

  function showTable(name) {
    schemaBody.innerHTML = tables[name]
      .map(function (col) {
        return `<tr><td><code>${col[0]}</code></td><td>${col[1]}</td><td><strong>${col[2]}</strong></td><td>${col[3]}</td></tr>`;
      })
      .join("");
  }

  tabButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      showTable(btn.dataset.table);
    });
  });

  showTable("incidents");
  /* Click-to-zoom full-screen ER diagram viewer */
  const modal = document.getElementById("imgModal");
  const modalImg = document.getElementById("modalImg");
  const modalCaption = document.getElementById("modalCaption");
  const closeModal = document.getElementById("closeModal");

  document.querySelectorAll(".diagram-card img").forEach(function (img) {
    img.addEventListener("click", function () {
      modalImg.src = img.src;
      modalImg.alt = img.alt;
      modalCaption.textContent = img.alt;
      modal.classList.remove("hidden");
    });
  });

  closeModal.addEventListener("click", function () {
    modal.classList.add("hidden");
  });

  modal.addEventListener("click", function (e) {
    if (e.target === modal) modal.classList.add("hidden");
  });
});