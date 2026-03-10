/**
 * GeniovaLink - Main JavaScript
 * Handles real-time clock, dynamic greeting, and date display
 */

// ==========================================================================
// Initialization
// ==========================================================================
function initMain() {
    console.log("GeniovaLink: initMain started");

    // DOM Elements
    const clockElement = document.getElementById('clock-time');
    const greetingElement = document.getElementById('clock-greeting');
    const dateElement = document.getElementById('date-text');

    if (!clockElement) console.error("GeniovaLink: Clock element not found!");
    if (!greetingElement) console.error("GeniovaLink: Greeting element not found!");
    // Date element might not exist if link grid isn't loaded yet? No, it's static.

    // ==========================================================================
    // Clock & Date Functions
    // ==========================================================================
    function updateClock() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');

        if (clockElement) {
            clockElement.textContent = `${hours}:${minutes}`;
        }
    }

    function getGreeting() {
        const hour = new Date().getHours();

        if (hour >= 6 && hour < 12) {
            return 'Buenos días.';
        } else if (hour >= 12 && hour < 20) {
            return 'Buenas tardes.';
        } else {
            return 'Buenas noches.';
        }
    }

    function updateGreeting() {
        if (greetingElement) {
            greetingElement.textContent = getGreeting();
        }
    }

    function updateDate() {
        const now = new Date();
        const options = {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        };
        const dateStr = now.toLocaleDateString('es-ES', options);
        // Capitalize first letter
        const capitalizedDate = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);

        if (dateElement) {
            dateElement.textContent = capitalizedDate;
        }
    }

    // Basic Initializations (Run immediately)
    console.log("GeniovaLink: Updating initial UI");
    updateClock();
    updateGreeting();
    updateDate();

    // Intervals
    setInterval(updateClock, 1000);
    setInterval(updateGreeting, 60000);

    // Dynamic Background Loading (Runs in parallel, non-blocking)
    console.log("GeniovaLink: Triggering background load");
    loadDynamicBackground();
}

async function loadDynamicBackground() {
    // Wait for GeniovaReady if dependencies are missing
    if (!window.backgroundImagesHelper) {
        console.log("GeniovaLink: Waiting for GeniovaReady event for background...");
        window.addEventListener('GeniovaReady', loadDynamicBackground);
        return;
    }

    console.log("GeniovaLink: Loading dynamic background...");
    try {
        const images = await window.backgroundImagesHelper.loadBackgroundImages();
        if (images && Array.isArray(images) && images.length > 0) {
            const randomImage = window.backgroundImagesHelper.getRandomImage(images);
            console.log("GeniovaLink: New background selected:", randomImage);

            // Preload image to avoid flicker
            const img = new Image();
            img.onload = () => {
                document.body.style.backgroundImage = `url('${randomImage}')`;
            };
            img.src = randomImage;
        } else {
            console.log("GeniovaLink: No images found in Firebase");
        }
    } catch (e) {
        console.error("GeniovaLink: Error loading dynamic background:", e);
    }
}

// Run init
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMain);
} else {
    initMain();
}
