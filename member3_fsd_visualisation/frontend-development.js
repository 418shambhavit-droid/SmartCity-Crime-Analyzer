
/* MEMBER 3 - FRONTEND DEVELOPMENT JAVASCRIPT */

document.addEventListener("DOMContentLoaded", function () {

    // 1. Live Counter

    let count = 0;

    const counter = document.getElementById("counterValue");

    document.getElementById("increaseBtn").addEventListener("click", function () {
        count++;
        counter.textContent = count;
    });

    document.getElementById("decreaseBtn").addEventListener("click", function () {
        count--;
        counter.textContent = count;
    });

    document.getElementById("resetBtn").addEventListener("click", function () {
        count = 0;
        counter.textContent = count;
    });


    // 2. Color Changer

    const colors = [
        "#dce8dc",
        "#f1dfd4",
        "#dce5f0",
        "#eee5c9",
        "#e7dff0"
    ];

    let colorIndex = 0;

    document.getElementById("colorBtn").addEventListener("click", function () {

        colorIndex = (colorIndex + 1) % colors.length;

        document.getElementById("colorDemo").style.background =
            colors[colorIndex];

    });


    // 3. Show / Hide Content

    const toggleBtn = document.getElementById("toggleBtn");

    const extraText = document.getElementById("extraText");

    toggleBtn.addEventListener("click", function () {

        extraText.classList.toggle("hidden");

        toggleBtn.textContent =
            extraText.classList.contains("hidden")
            ? "Show Details"
            : "Hide Details";

    });


    // 4. Typewriter Effect

    const typeText = document.getElementById("typeText");

    const sentence = "Building interactive websites with JavaScript.";

    let position = 0;

    let typingTimer;

    function startTyping() {

        clearInterval(typingTimer);

        position = 0;

        typeText.textContent = "";

        typingTimer = setInterval(function () {

            if (position < sentence.length) {

                typeText.textContent += sentence.charAt(position);

                position++;

            } else {

                clearInterval(typingTimer);

            }

        }, 55);

    }

    document.getElementById("typeBtn").addEventListener("click", startTyping);

    startTyping();

});
