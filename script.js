// Main homepage navigation. Keep this file for root index.html only.
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mainNav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }
});


/* =========================================
   WEBSITE-WIDE SEARCH
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const searchInput = document.querySelector(".site-search-input");
    const resultsBox = document.querySelector(".search-results");
    const searchContainer = document.querySelector(".site-search");

    if (!searchInput || !resultsBox || !searchContainer) return;

    const base = searchContainer.dataset.base || "./";

    const pages = [
        {
            title: "Home",
            description: "Project overview and dashboard",
            keywords: "home dashboard introduction overview",
            url: "index.html"
        },
        {
            title: "Database",
            description: "Database tables and structure",
            keywords: "database tables records postgresql sql",
            url: "member2_database_querylab/database.html"
        },
        {
            title: "Query Lab",
            description: "SQL queries and query examples",
            keywords: "query lab sql queries execute practice",
            url: "member2_database_querylab/query-lab.html"
        },
        {
            title: "Schema & Cleaning",
            description: "Datasets, cleaning and preprocessing",
            keywords: "schema cleaning datasets preprocessing missing values",
            url: "member1_home_cleaning/cleaning.html"
        },
        {
            title: "Data Visualisation",
            description: "Crime graphs and data charts",
            keywords: "visualisation visualization graphs charts crime data",
            url: "member3_fsd_visualisation/visualisation.html"
        },
        {
            title: "Insights",
            description: "Findings, patterns and recommendations",
            keywords: "insights findings patterns analysis recommendations",
            url: "member4_insights_about/insights.html"
        },
        {
            title: "Frontend Development",
            description: "HTML, CSS, Tailwind and JavaScript",
            keywords: "frontend development html css tailwind javascript",
            url: "member3_fsd_visualisation/frontend-development.html"
        },
        {
            title: "About Project",
            description: "Project details, objectives and team",
            keywords: "about project team members objective edadv dbms fsd",
            url: "member4_insights_about/about.html"
        }
    ];

    searchInput.addEventListener("input", function () {

        const query = searchInput.value.trim().toLowerCase();

        resultsBox.innerHTML = "";

        if (query.length === 0) {
            resultsBox.classList.remove("active");
            return;
        }

        const matches = pages.filter(function (page) {
            const searchableText =
                page.title + " " +
                page.description + " " +
                page.keywords;

            return searchableText.toLowerCase().includes(query);
        });

        if (matches.length === 0) {
            resultsBox.innerHTML =
                '<div class="no-results">No matching page found.</div>';
        } else {

            matches.forEach(function (page) {

                const link = document.createElement("a");

                link.href = base + page.url;
                link.className = "search-result";

                const title = document.createElement("strong");
                title.textContent = page.title;

                const description = document.createElement("small");
                description.textContent = page.description;

                link.appendChild(title);
                link.appendChild(description);

                resultsBox.appendChild(link);
            });
        }

        resultsBox.classList.add("active");
    });

    // Close search results when clicking outside
    document.addEventListener("click", function (event) {
        if (!searchContainer.contains(event.target)) {
            resultsBox.classList.remove("active");
        }
    });

    // Keep results visible when the search input is focused
    searchInput.addEventListener("focus", function () {
        if (searchInput.value.trim() !== "") {
            resultsBox.classList.add("active");
        }
    });

});


/* =========================================
   SCROLL REVEAL ANIMATIONS
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const animatedElements = document.querySelectorAll(
        ".hero, .stat-card, .module-card, " +
        ".graph-card, .insight-card, .card, " +
        ".dataset-card, .section-heading, " +
        ".feature-card, .team-card"
    );

    animatedElements.forEach(function (element) {
        element.classList.add("reveal");
    });

    if ("IntersectionObserver" in window) {

        const observer = new IntersectionObserver(
            function (entries, observer) {

                entries.forEach(function (entry) {

                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        observer.unobserve(entry.target);
                    }

                });

            },
            {
                threshold: 0.12
            }
        );

        animatedElements.forEach(function (element) {
            observer.observe(element);
        });

    } else {
        animatedElements.forEach(function (element) {
            element.classList.add("visible");
        });
    }

});

/* =========================================
   BACK TO TOP BUTTON
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    const backToTop = document.getElementById("backToTop");

    if (!backToTop) return;

    window.addEventListener("scroll", function () {
        if (window.scrollY > 350) {
            backToTop.classList.add("show");
        } else {
            backToTop.classList.remove("show");
        }
    });

    backToTop.addEventListener("click", function () {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

});

/* ==================================
   DARK / LIGHT MODE TOGGLE
================================== */
document.addEventListener("DOMContentLoaded", function () {
  const header = document.querySelector(".site-header");
  if (!header) return;

  // Create toggle button
  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "theme-toggle";
  toggleBtn.setAttribute("aria-label", "Toggle dark and light mode");

  // Load saved preference from localStorage
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    document.body.classList.add("light-mode");
    toggleBtn.textContent = "☾ Dark";
  } else {
    toggleBtn.textContent = "☀ Light";
  }

  // Switch theme on click and save preference
  toggleBtn.addEventListener("click", function () {
    const isLight = document.body.classList.toggle("light-mode");
    localStorage.setItem("theme", isLight ? "light" : "dark");
    toggleBtn.textContent = isLight ? "☾ Dark" : "☀ Light";
  });

  header.appendChild(toggleBtn);
});