
// =====================================================
// MEMBER 3 — FRONTEND DEMOS & DATA VISUALISATION
// City Crime & Safety Tracker — Chicago 2026
// =====================================================

document.addEventListener('DOMContentLoaded', () => {

    // =================================================
    // 1. LIVE COUNTER DEMO
    // =================================================

    let count = 0;

    const value = document.getElementById('counterValue');
    const increase = document.getElementById('increase');
    const decrease = document.getElementById('decrease');
    const reset = document.getElementById('reset');

    const updateCounter = () => {
        if (value) {
            value.textContent = count;
        }
    };

    if (increase) {
        increase.addEventListener('click', () => {
            count++;
            updateCounter();
        });
    }

    if (decrease) {
        decrease.addEventListener('click', () => {
            count--;
            updateCounter();
        });
    }

    if (reset) {
        reset.addEventListener('click', () => {
            count = 0;
            updateCounter();
        });
    }


    // =================================================
    // 2. COLOR CHANGER DEMO
    // =================================================

    const colors = [
        '#dce8dc',
        '#f1dfd4',
        '#dce5f0',
        '#eee5c9',
        '#e7dff0'
    ];

    let colorIndex = 0;

    const colorBox = document.getElementById('colorBox');
    const changeColor = document.getElementById('changeColor');

    if (changeColor && colorBox) {

        changeColor.addEventListener('click', () => {

            colorIndex = (colorIndex + 1) % colors.length;

            colorBox.style.backgroundColor = colors[colorIndex];

        });

    }


    // =================================================
    // 3. SHOW / HIDE DETAILS DEMO
    // =================================================

    const details = document.getElementById('hiddenDetails');
    const toggleDetails = document.getElementById('toggleDetails');

    if (toggleDetails && details) {

        toggleDetails.addEventListener('click', (event) => {

            details.classList.toggle('hidden');

            event.currentTarget.textContent =
                details.classList.contains('hidden')
                    ? 'Show details'
                    : 'Hide details';

        });

    }


    // =================================================
    // 4. GRAPH GALLERY — SEARCH & CATEGORY FILTERS
    // =================================================

    const cards = Array.from(
        document.querySelectorAll('.graph-card')
    );

    const filterButtons = Array.from(
        document.querySelectorAll('#graphFilters button')
    );

    const search = document.getElementById('graphSearch');

    const noGraphs = document.getElementById('noGraphs');

    let activeFilter = 'all';


    function applyFilters() {

        const term = search
            ? search.value.trim().toLowerCase()
            : '';

        let shown = 0;

        cards.forEach((card) => {

            const categories = (
                card.dataset.category || ''
            ).split(' ');

            const matchesCategory =
                activeFilter === 'all' ||
                categories.includes(activeFilter);

            const matchesText =
                card.textContent.toLowerCase().includes(term);

            const visible =
                matchesCategory && matchesText;

            card.classList.toggle('hidden', !visible);

            if (visible) {
                shown++;
            }

        });

        if (noGraphs) {
            noGraphs.classList.toggle('hidden', shown !== 0);
        }

    }


    // Category filter buttons

    filterButtons.forEach((button) => {

        button.addEventListener('click', () => {

            activeFilter = button.dataset.filter || 'all';

            filterButtons.forEach((btn) => {
                btn.classList.toggle('active', btn === button);
            });

            applyFilters();

        });

    });


    // Graph search

    if (search) {
        search.addEventListener('input', applyFilters);
    }


    // =================================================
    // 5. ORIGINAL POWERPOINT GRAPH IMAGE ZOOM
    // =================================================

    const modal = document.getElementById('graphModal');

    const modalImage = document.getElementById('modalGraphImage');

    const modalCaption = document.getElementById('modalGraphCaption');

    const closeModalButton = document.getElementById('closeGraphModal');

    const graphImages = document.querySelectorAll('.graph-image');


    function openGraph(image) {

        if (!modal || !modalImage) return;

        const graphCard = image.closest('.graph-card');

        const title = graphCard
            ? graphCard.querySelector('h3')
            : null;

        modalImage.src = image.src;

        modalImage.alt = image.alt;

        if (modalCaption) {
            modalCaption.textContent = title
                ? title.textContent
                : image.alt;
        }

        modal.classList.add('active');

        document.body.style.overflow = 'hidden';

    }


    function closeGraph() {

        if (!modal) return;

        modal.classList.remove('active');

        document.body.style.overflow = '';

        if (modalImage) {
            modalImage.src = '';
        }

    }


    graphImages.forEach((image) => {

        image.addEventListener('click', () => {
            openGraph(image);
        });

    });


    if (closeModalButton) {
        closeModalButton.addEventListener('click', closeGraph);
    }


    if (modal) {

        modal.addEventListener('click', (event) => {

            if (event.target === modal) {
                closeGraph();
            }

        });

    }


    // Close image preview with Escape key

    document.addEventListener('keydown', (event) => {

        if (event.key === 'Escape') {
            closeGraph();
        }

    });


    // =================================================
    // 6. INITIALISE GRAPH GALLERY
    // =================================================

    applyFilters();

});
