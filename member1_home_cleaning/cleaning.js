// MEMBER 1 — interactive cleaning workflow
document.addEventListener("DOMContentLoaded", () => {
  const stages = [
    [
      "Load the source datasets",
      "Import the three source files and preserve an untouched copy of each original dataset for comparison and reproducibility."
    ],
    [
      "Inspect the data",
      "Check dimensions, column names, data types, summary statistics and sample records to understand the structure."
    ],
    [
      "Handle missing values",
      "Identify missing or unusable values and apply only the handling rules justified by the analysis."
    ],
    [
      "Remove duplicates",
      "Check for duplicate records and remove confirmed duplicates using the project's documented criteria."
    ],
    [
      "Standardize fields",
      "Normalize date formats, category labels, column names and data types so the datasets can be analyzed consistently."
    ],
    [
      "Validate the cleaned data",
      "Recheck row counts, key fields, ranges and relationships before saving the cleaned datasets."
    ]
  ];

  const buttons = document.querySelectorAll(".pipeline-step");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const index = Number(button.dataset.stage);

      buttons.forEach((b) => b.classList.toggle("active", b === button));

      document.getElementById("stageNumber").textContent = `STAGE ${String(index + 1).padStart(2, "0")}`;
      document.getElementById("stageTitle").textContent = stages[index][0];
      document.getElementById("stageDescription").textContent = stages[index][1];
    });
  });
});
