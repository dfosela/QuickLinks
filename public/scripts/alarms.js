/**
 * GeniovaLink - Alarm System Logic
 * Manages alarm clock features: UI, localStorage persistence, background loops and notifications
 */

console.log("Alarms: Script loaded");

// ==========================================================================
// Definitions & Variables
// ==========================================================================
// Default alarm data structure
// { id: number, time: "HH:MM", repeatDays: [], soundEnabled: boolean, title: string, active: boolean, lastTriggered: "YYYY-MM-DD-HH-MM" }
const STORAGE_KEY = "geniovaAlarms";
let alarms = [];
let alarmCheckInterval = null;

// Fixed default public MP3 sound
const ALARM_SOUND_URL = "https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_long.ogg";

// ==========================================================================
// DOM Elements
// ==========================================================================
const toggleBtn = document.getElementById("alarm-system-toggle");
const modal = document.getElementById("alarm-system-modal");
const overlay = document.getElementById("alarm-system-overlay");
const closeBtn = document.getElementById("alarm-modal-close");

// Form
const timeInput = document.getElementById("alarmTime");
const soundInput = document.getElementById("alarmSound");
const titleInput = document.getElementById("alarmTitle");
const daysCheckboxes = document.querySelectorAll('.day-checkbox input');
const addAlarmBtn = document.getElementById("add-alarm-btn");

// List
const alarmsList = document.getElementById("alarms-list");

// Alarm Fired Modal
const alarmFiredModal = document.getElementById("alarm-fired-modal");
const alarmFiredOverlay = document.getElementById("alarm-fired-overlay");
const dismissBtn = document.getElementById("dismiss-alarm-btn");
const triggeredTitle = document.getElementById("triggered-alarm-title");
const triggeredTime = document.getElementById("triggered-alarm-time");

// Audio Element
const audioPlayer = new Audio(ALARM_SOUND_URL);
audioPlayer.loop = true;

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
// Data Logic
// ==========================================================================
function loadAlarms() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            alarms = JSON.parse(saved);
        } catch (e) {
            console.error("Failed to parse alarms", e);
            alarms = [];
        }
    }
    renderAlarms();
    startAlarmClock();
}

function saveAlarms() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(alarms));
    renderAlarms();
}

function addAlarm() {
    const time = timeInput.value;
    const title = titleInput.value.trim() || 'Alarma';
    const soundEnabled = soundInput.checked;

    // Get array of checked days
    const repeatDays = [];
    daysCheckboxes.forEach(cb => {
        if (cb.checked) {
            // value is 0-6 corresponding to Date.getDay()
            repeatDays.push(parseInt(cb.value));
        }
    });

    if (!time) {
        alert("Debes seleccionar una hora.");
        return;
    }

    const newAlarm = {
        id: Date.now(),
        time,
        title,
        soundEnabled,
        repeatDays,
        active: true,
        lastTriggered: null // To prevent multiple triggers on the exact same minute
    };

    alarms.push(newAlarm);
    saveAlarms();

    // reset form
    timeInput.value = "";
    titleInput.value = "";
    daysCheckboxes.forEach(cb => cb.checked = false);
}

function deleteAlarm(id) {
    alarms = alarms.filter(a => a.id !== id);
    saveAlarms();
}

function toggleAlarmActive(id, isActive) {
    const ai = alarms.findIndex(a => a.id === id);
    if (ai >= 0) {
        alarms[ai].active = isActive;
        saveAlarms();
    }
}

// ==========================================================================
// UI Rendering
// ==========================================================================
function renderAlarms() {
    if (!alarmsList) return;
    alarmsList.innerHTML = "";

    if (alarms.length === 0) {
        alarmsList.innerHTML = `<p style="color: rgba(255,255,255,0.5); font-size: 13px; text-align: center;">No hay alarmas configuradas.</p>`;
        return;
    }

    // Sort by time
    const sorted = [...alarms].sort((a, b) => a.time.localeCompare(b.time));

    sorted.forEach(alarm => {
        const item = document.createElement("div");
        item.className = "setting-group";
        item.style.marginBottom = "8px";
        item.style.padding = "10px";

        const daysMap = { 1: 'L', 2: 'M', 3: 'X', 4: 'J', 5: 'V', 6: 'S', 0: 'D' };
        const daysStr = alarm.repeatDays.length > 0
            ? alarm.repeatDays.map(d => daysMap[d]).join(', ')
            : 'Hoy';

        const soundIcon = alarm.soundEnabled ?
            `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #acf2ac; margin-left:5px;"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>` :
            `<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color: #ffadb3; margin-left:5px;"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`;

        item.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div style="display:flex; flex-direction:column;">
                    <span style="font-size: 16px; font-weight: 600;">${alarm.time} ${soundIcon}</span>
                    <span style="font-size: 12px; color: rgba(255,255,255,0.7);">${alarm.title} • ${daysStr}</span>
                </div>
                <div style="display:flex; align-items: center; gap: 10px;">
                    <label class="switch" style="transform: scale(0.7); transform-origin: right center; margin-bottom: 0;">
                        <input type="checkbox" class="alarm-active-toggle" ${alarm.active ? 'checked' : ''} />
                        <span class="slider round"></span>
                    </label>
                    <button class="delete-alarm-btn" title="Eliminar" aria-label="Eliminar" style="background:none; border:none; cursor:pointer; color:rgba(255,255,255,0.5);">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>
            </div>
        `;

        item.querySelector('.delete-alarm-btn').addEventListener('click', () => deleteAlarm(alarm.id));
        item.querySelector('.alarm-active-toggle').addEventListener('change', (e) => toggleAlarmActive(alarm.id, e.target.checked));

        alarmsList.appendChild(item);
    });
}

// ==========================================================================
// Background Timer
// ==========================================================================
function startAlarmClock() {
    if (alarmCheckInterval) clearInterval(alarmCheckInterval);

    // Check every second to be precise, though 10-30s is fine usually
    alarmCheckInterval = setInterval(checkAlarms, 1000);
}

function checkAlarms() {
    const now = new Date();
    const currentHour = String(now.getHours()).padStart(2, '0');
    const currentMinute = String(now.getMinutes()).padStart(2, '0');
    const currentTime = `${currentHour}:${currentMinute}`;
    const currentDay = now.getDay();
    const currentDateStamp = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${currentHour}-${currentMinute}`;

    let needsSave = false;

    alarms.forEach(alarm => {
        if (!alarm.active) return;

        // Target match condition
        let matchDay = false;
        if (alarm.repeatDays.length === 0) {
            // One-time alarm for "today". Ideally we'd disable it after, let's do this later
            matchDay = true;
        } else if (alarm.repeatDays.includes(currentDay)) {
            matchDay = true;
        }

        if (alarm.time === currentTime && matchDay) {
            // Trigger! But check if we already triggered it this exact minute to prevent spam loops
            if (alarm.lastTriggered !== currentDateStamp) {
                alarm.lastTriggered = currentDateStamp;
                needsSave = true;

                // Disable alarm if it doesn't repeat
                if (alarm.repeatDays.length === 0) {
                    alarm.active = false;
                }

                triggerAlarm(alarm);
            }
        }
    });

    if (needsSave) {
        saveAlarms();
    }
}

function triggerAlarm(alarm) {
    if (triggeredTitle) triggeredTitle.textContent = alarm.title || 'Alarma';
    if (triggeredTime) triggeredTime.textContent = alarm.time;

    // Show the full-screen fired modal
    if (alarmFiredModal) alarmFiredModal.classList.add('open');
    if (alarmFiredOverlay) alarmFiredOverlay.classList.add('visible');

    if (alarm.soundEnabled) {
        audioPlayer.currentTime = 0;
        audioPlayer.play().catch(e => console.warn("Browser blocked audio autoplay:", e));
    }
}

function dismissAlarm() {
    if (alarmFiredModal) alarmFiredModal.classList.remove('open');
    if (alarmFiredOverlay) alarmFiredOverlay.classList.remove('visible');
    audioPlayer.pause();
    audioPlayer.currentTime = 0;
}

// ==========================================================================
// Event Listeners
// ==========================================================================
if (toggleBtn) toggleBtn.addEventListener("click", openModal);
if (closeBtn) closeBtn.addEventListener("click", closeModal);
if (overlay) overlay.addEventListener("click", closeModal);
if (addAlarmBtn) addAlarmBtn.addEventListener("click", addAlarm);
if (dismissBtn) dismissBtn.addEventListener("click", dismissAlarm);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeModal();
        dismissAlarm(); // Also dismiss fired alarm modal with Escape
    }
});

// Run Init
loadAlarms();
