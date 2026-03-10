/**
 * GeniovaLink - Pomodoro System Logic
 * Manages the countdown timer, UI updates, and modes
 */

console.log("Pomodoro: Script loaded");

// ==========================================================================
// Variables & State
// ==========================================================================
let timerInterval = null;
let currentMode = "pomodoro"; // "pomodoro" or "short-break"
let timeLeft = 25 * 60; // in seconds
let isRunning = false;


const MODES = {
    "pomodoro": 25 * 60,
    "short-break": 5 * 60
};

// Replace with a gentle bell sound or similar for Pomodoro if desired
const POMODORO_SOUND_URL = "https://actions.google.com/sounds/v1/alarms/spaceship_alarm.ogg";
const audioPlayer = new Audio(POMODORO_SOUND_URL);

// ==========================================================================
// DOM Elements
// ==========================================================================
// ==========================================================================
// DOM Initialization
// ==========================================================================
function setupPomodoroTimer() {
    localStorage.setItem("pomodoro-timer", JSON.stringify({
        currentMode: currentMode,
        timeLeft: timeLeft,
        isRunning: isRunning
    }));
}

function getPomodoroTimeLeft() {
    return JSON.parse(localStorage.getItem("pomodoro-timer")).timeLeft;
}

function initPomodoro() {
    console.log("Pomodoro: Initializing DOM elements...");
    toggleBtn = document.getElementById("pomodoro-system-toggle");
    modal = document.getElementById("pomodoro-system-modal");
    overlay = document.getElementById("pomodoro-system-overlay");
    closeBtn = document.getElementById("pomodoro-modal-close");

    modeBtns = document.querySelectorAll(".pomodoro-mode-btn");
    timerDisplay = document.getElementById("pomodoro-timer-display");

    startBtn = document.getElementById("pomodoro-start-btn");
    pauseBtn = document.getElementById("pomodoro-pause-btn");
    resetBtn = document.getElementById("pomodoro-reset-btn");

    if (!toggleBtn || !modal) {
        console.warn("Pomodoro: Required DOM elements missing.");
        return;
    }

    // Rebind Events inside here since elements are now grabbed
    toggleBtn.addEventListener("click", openModal);
    closeBtn.addEventListener("click", closeModal);
    overlay.addEventListener("click", closeModal);

    startBtn.addEventListener("click", startTimer);
    pauseBtn.addEventListener("click", pauseTimer);
    resetBtn.addEventListener("click", resetTimer);

    if (modeBtns) {
        modeBtns.forEach(btn => {
            btn.addEventListener("click", (e) => {
                switchMode(e.target.dataset.mode);
            });
        });
    }

    // Init display
    updateDisplay();
    console.log("Pomodoro: Initialized successfully.");
}

// Fallback for different rendering lifecycles
function tryInit() {
    if (document.getElementById("pomodoro-system-toggle")) {
        initPomodoro();
    } else {
        setTimeout(tryInit, 100);
    }
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", tryInit);
} else {
    tryInit();
}

// Support for Astro View Transitions if enabled
document.addEventListener('astro:page-load', () => {
    // Only init if toggleBtn wasn't already hooked up to prevent double-binding
    const btn = document.getElementById("pomodoro-system-toggle");
    if (btn && !btn.hasAttribute("data-initialized")) {
        btn.setAttribute("data-initialized", "true");
        initPomodoro();
    }
});

// ==========================================================================
// Modal Logic
// ==========================================================================
function openModal() {
    if (modal && overlay) {
        modal.classList.add("open");
        overlay.classList.add("visible");
    }
}

function closeModal() {
    if (modal && overlay) {
        modal.classList.remove("open");
        overlay.classList.remove("visible");
    }
}

// ==========================================================================
// Timer Logic
// ==========================================================================

function updatePomodoroTimer() {
    const pomodoroSystemTimer = document.getElementById("pomodoro-timer-display-index");
    if (!pomodoroSystemTimer) return;
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    pomodoroSystemTimer.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateDisplay() {
    if (!timerDisplay) return;
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    updatePomodoroTimer();
}

function switchMode(mode) {
    if (isRunning) {
        const confirmSwitch = confirm("El temporizador está funcionando. ¿Seguro que quieres cambiar de modo?");
        if (!confirmSwitch) return;
        pauseTimer();
    }

    currentMode = mode;
    timeLeft = MODES[mode];

    // Update active button visually
    modeBtns.forEach(btn => {
        if (btn.dataset.mode === mode) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });

    updateDisplay();
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;

    // Toggle UI buttons
    startBtn.classList.add("hidden");
    pauseBtn.classList.remove("hidden");

    timerInterval = setInterval(() => {
        if (timeLeft > 0) {
            timeLeft--;
            updateDisplay();
        } else {
            timerFinished();
        }
    }, 1000);
}

function pauseTimer() {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(timerInterval);

    // Toggle UI buttons
    pauseBtn.classList.add("hidden");
    startBtn.classList.remove("hidden");
}

function resetTimer() {
    pauseTimer();
    timeLeft = MODES[currentMode];
    updateDisplay();
}

function timerFinished() {
    pauseTimer();

    // Play sound if possible
    audioPlayer.currentTime = 0;
    audioPlayer.play().catch(e => console.warn("Browser blocked audio playback:", e));

    // Push a browser notification if permitted (optional)
    if (Notification.permission === "granted") {
        new Notification("Pomodoro Terminado", {
            body: currentMode === "pomodoro" ? "¡Es hora de un descanso!" : "¡A trabajar de nuevo!",
            icon: "/favicon.png"
        });
    } else if (Notification.permission !== "denied") {
        Notification.requestPermission();
    }

    // Let user know visually
    alert(currentMode === "pomodoro" ? "¡Pomodoro finalizado! Tómate un descanso." : "¡Descanso terminado! Volvemos a la tarea.");
}

// Add listener to escape key identical to alarms
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
    }
});

// Request notification permission initially just in case
if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
}
