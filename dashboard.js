/* CHICAGO CRIME TRACKER — DASHBOARD INTERACTIONS
   No fabricated incident rows or severity classifications.
*/
document.addEventListener("DOMContentLoaded", () => {
  const periodButtons = document.querySelectorAll(".period-btn");
  const monthlyImage = document.querySelector(".monthly-source-graph");
  const emptyState = document.getElementById("trendEmpty");
  const emptyTitle = document.getElementById("trendEmptyTitle");
  const emptyText = document.getElementById("trendEmptyText");

  periodButtons.forEach(button => {
    button.addEventListener("click", () => {
      periodButtons.forEach(item => item.classList.toggle("active", item === button));
      const period = button.dataset.period;

      if (period === "monthly") {
        monthlyImage.hidden = false;
        emptyState.hidden = true;
      } else {
        monthlyImage.hidden = true;
        emptyState.hidden = false;
        emptyTitle.textContent = `${period[0].toUpperCase()}${period.slice(1)} trend needs incident-level data`;
        emptyText.textContent = `The project presentation currently provides the monthly visual shown here. ${period[0].toUpperCase()}${period.slice(1)} aggregation will be enabled when the cleaned incident records are connected through PostgreSQL.`;
      }
    });
  });

  const reset = document.getElementById("resetFilters");
  const search = document.getElementById("incidentSearch");
  const selects = document.querySelectorAll(".dashboard-filters select");

  reset?.addEventListener("click", () => {
    if (search) search.value = "";
    selects.forEach(select => select.selectedIndex = 0);
  });

  // Search is intentionally not faked while the incident table is awaiting its database.
  search?.addEventListener("input", () => {
    const summary = document.getElementById("tableSummary");
    if (summary) {
      summary.textContent = search.value.trim()
        ? "Incident search will be available after database integration"
        : "Showing 0 records";
    }
  });
});
