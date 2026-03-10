/**
 * GeniovaLink - Settings Manager
 * Handles customization, persistence, and widgets logic
 */

console.log("Settings: Script loaded and executing global scope");

// ==========================================================================
// Default Settings
// ==========================================================================
const defaultSettings = {
    showTitle: true,
    showTime: true,
    showGreeting: true,
    showQuote: true,
    showWeather: false,
    showSaint: false,
    showDailyInfo: false,
    showSong: false,
    weatherCity: 'Madrid',
    saintText: '',
    dailyInfoText: '',
    songTitle: '',
    songUrl: '',
    fontFamily: 'inter'
};

let settings = { ...defaultSettings };
let adminWidgets = null; // Admin-configured widgets from Firebase
let isAdmin = false; // Current user admin status

// ==========================================================================
// DOM Elements
// ==========================================================================
// UI Elements
const brandTitle = document.getElementById('brand-title');
const clockTime = document.getElementById('clock-time');
const greeting = document.getElementById('clock-greeting');
const quoteFooter = document.querySelector('.quote-footer');

// Widget Slots
const slotWeather = document.getElementById('slot-weather');
const slotSaint = document.getElementById('slot-saint');
const slotDailyInfo = document.getElementById('slot-dailyinfo');
const slotSong = document.getElementById('slot-song');

// Widget Content
const weatherText = document.getElementById('weather-text');
const saintTextDisplay = document.getElementById('saint-text');
const dailyInfoTextDisplay = document.getElementById('daily-info-text');
const songTitleDisplay = document.getElementById('song-title');
const songLinkDisplay = document.getElementById('song-link');
const spotifyIframeDisplay = document.getElementById('spotify-iframe');

// Panel Elements
const customizerToggle = document.getElementById('customizer-toggle');
const customizerPanel = document.getElementById('customizer-panel');
const customizerClose = document.getElementById('customizer-close');
const customizerOverlay = document.getElementById('customizer-overlay');
const saveButton = document.getElementById('save-settings');
const resetButton = document.getElementById('reset-settings');

if (!customizerToggle) console.error("Settings: customizerToggle not found in DOM");
else console.log("Settings: customizerToggle found in DOM");

// ==========================================================================
// Settings Management
// ==========================================================================
function loadSettings() {
    try {
        const saved = localStorage.getItem('geniovalink_settings');
        if (saved) {
            settings = { ...defaultSettings, ...JSON.parse(saved) };
            console.log("Settings: Loaded from localStorage", settings);
        } else {
            console.log("Settings: Using defaults");
        }
    } catch (e) {
        console.error("Settings: Error loading settings", e);
    }
}

function saveSettings() {
    try {
        localStorage.setItem('geniovalink_settings', JSON.stringify(settings));
        console.log("Settings: Saved to localStorage");
    } catch (e) {
        console.error("Settings: Error saving settings", e);
    }
}

function resetSettings() {
    settings = { ...defaultSettings };
    saveSettings();
    applySettings();
    updatePanelControls();
    console.log("Settings: Reset to defaults");
}

// ==========================================================================
// UI Updates
// ==========================================================================
function toggleVisibility(element, show) {
    if (!element) return;

    if (show) {
        element.classList.remove('hidden');
        element.style.display = '';
    } else {
        element.classList.add('hidden');
        element.style.display = 'none';
    }
}

function applySettings() {
    console.log("Settings: Applying settings to UI");

    // Apply Typography
    document.body.classList.remove('font-inter', 'font-roboto', 'font-montserrat');
    const font = settings.fontFamily || 'inter';
    document.body.classList.add(`font-${font}`);

    // Main UI Elements
    toggleVisibility(brandTitle, settings.showTitle);
    toggleVisibility(clockTime, settings.showTime);
    toggleVisibility(greeting, settings.showGreeting);
    toggleVisibility(quoteFooter, settings.showQuote);

    // Merge admin widgets with user settings
    const effectiveSettings = mergeAdminAndUserWidgets();

    // Weather Widget
    toggleVisibility(slotWeather, effectiveSettings.showWeather);
    if (effectiveSettings.showWeather) {
        updateWeather(effectiveSettings.weatherCity);
    }

    // Saint Widget
    toggleVisibility(slotSaint, effectiveSettings.showSaint);
    if (slotSaint && effectiveSettings.saintText) {
        if (saintTextDisplay) saintTextDisplay.textContent = effectiveSettings.saintText || '--';
    }

    // Daily Info Widget
    toggleVisibility(slotDailyInfo, effectiveSettings.showDailyInfo);
    if (slotDailyInfo && effectiveSettings.dailyInfoText) {
        if (dailyInfoTextDisplay) dailyInfoTextDisplay.textContent = effectiveSettings.dailyInfoText || '--';
    }

    // Song Widget
    toggleVisibility(slotSong, effectiveSettings.showSong);
    if (slotSong && effectiveSettings.songTitle) {
        if (songTitleDisplay) songTitleDisplay.textContent = effectiveSettings.songTitle || '--';

        let url = effectiveSettings.songUrl || '#';
        let isSpotify = false;
        let spotifyEmbedUrl = '';

        // Extract and format Spotify URLs
        if (url.includes('spotify.com/')) {
            isSpotify = true;
            try {
                // Remove trailing query params for base clean URL
                const cleanUrl = url.split('?')[0];

                // e.g. https://open.spotify.com/intl-es/track/4c... or https://open.spotify.com/track/4c...
                // e.g. https://open.spotify.com/playlist/37...

                let type = '';
                let id = '';

                if (cleanUrl.includes('/track/')) {
                    type = 'track';
                    id = cleanUrl.split('/track/')[1];
                } else if (cleanUrl.includes('/playlist/')) {
                    type = 'playlist';
                    id = cleanUrl.split('/playlist/')[1];
                } else if (cleanUrl.includes('/album/')) {
                    type = 'album';
                    id = cleanUrl.split('/album/')[1];
                } else if (cleanUrl.includes('/artist/')) {
                    type = 'artist';
                    id = cleanUrl.split('/artist/')[1];
                }

                if (type && id) {
                    // Remove trailing slashes if any
                    id = id.replace(/\/$/, "");
                    spotifyEmbedUrl = `https://open.spotify.com/embed/${type}/${id}`;
                } else {
                    isSpotify = false; // Couldn't parse proper spotify type/id
                }
            } catch (e) {
                console.error("Settings: Invalid Spotify URL", e);
                isSpotify = false;
            }
        }

        if (isSpotify && spotifyEmbedUrl) {
            // Show Spotify iframe embed
            if (spotifyIframeDisplay) {
                spotifyIframeDisplay.src = spotifyEmbedUrl;
                toggleVisibility(spotifyIframeDisplay, true);
            }
            if (songLinkDisplay) toggleVisibility(songLinkDisplay, false);

            // Adjust widget UI when iframe is shown
            const widgetContent = slotSong.querySelector('.widget-content');
            if (widgetContent) {
                widgetContent.style.flexDirection = 'column';
                widgetContent.style.alignItems = 'stretch'; /* stretch to fill width */
            }
        } else {
            // Standard fallback link
            if (songLinkDisplay) {
                songLinkDisplay.href = url;
                toggleVisibility(songLinkDisplay, true);
            }
            if (spotifyIframeDisplay) {
                toggleVisibility(spotifyIframeDisplay, false);
                spotifyIframeDisplay.src = ''; // Clear iframe to stop playback if hidden
            }

            // Revert adjustments
            const widgetContent = slotSong.querySelector('.widget-content');
            if (widgetContent) {
                widgetContent.style.flexDirection = '';
                widgetContent.style.alignItems = '';
            }
        }
    }
}

/**
 * Merge admin widgets with user settings
 * Admin widgets are ALWAYS applied as global defaults for ALL users (logged and non-logged)
 * This ensures when an admin enables widgets, they appear for everyone
 */
function mergeAdminAndUserWidgets() {
    const merged = { ...settings };

    // If no admin widgets exist, return user settings only
    if (!adminWidgets) {
        console.log("Settings: No admin widgets loaded, using user settings only");
        return merged;
    }

    console.log("Settings: Applying admin widgets globally for all users");

    // Admin widgets are applied as global defaults
    // Admin settings take priority to ensure global consistency
    const widgetKeys = ['showWeather', 'showSaint', 'showDailyInfo', 'showSong'];
    const dataKeys = ['weatherCity', 'saintText', 'dailyInfoText', 'songTitle', 'songUrl'];

    widgetKeys.forEach(key => {
        // Use admin widget visibility setting (global for all users)
        if (adminWidgets.hasOwnProperty(key)) {
            merged[key] = adminWidgets[key];
        }
    });

    dataKeys.forEach(key => {
        // Use admin widget data (global for all users)
        if (adminWidgets[key]) {
            merged[key] = adminWidgets[key];
        }
    });

    return merged;
}

// ==========================================================================
// Panel Logic
// ==========================================================================
function updatePanelControls() {
    console.log("Settings: Updating panel controls from state");

    // Update Font Customizer UI
    const fontBtns = document.querySelectorAll('.ic-font-btn');
    fontBtns.forEach(btn => {
        if (btn.dataset.font === (settings.fontFamily || 'inter')) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Checkboxes
    setInputState('showTitle', settings.showTitle);
    setInputState('showTime', settings.showTime);
    setInputState('showGreeting', settings.showGreeting);
    setInputState('showQuote', settings.showQuote);
    setInputState('showWeather', settings.showWeather);
    setInputState('showSaint', settings.showSaint);
    setInputState('showDailyInfo', settings.showDailyInfo);
    setInputState('showSong', settings.showSong);

    // Text Inputs
    setInputValue('weatherCity', settings.weatherCity);
    setInputValue('saintText', settings.saintText);
    setInputValue('dailyInfoText', settings.dailyInfoText);
    setInputValue('songTitle', settings.songTitle);
    setInputValue('songUrl', settings.songUrl);
}

function setInputState(id, checked) {
    const el = document.getElementById(id);
    if (el) el.checked = checked;
}

function setInputValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value || '';
}

async function readPanelControls() {
    console.log("Settings: Reading panel controls to state");
    // Checkboxes
    settings.showTitle = getCheckedState('showTitle');
    settings.showTime = getCheckedState('showTime');
    settings.showGreeting = getCheckedState('showGreeting');
    settings.showQuote = getCheckedState('showQuote');
    settings.showWeather = getCheckedState('showWeather');
    settings.showSaint = getCheckedState('showSaint');
    settings.showDailyInfo = getCheckedState('showDailyInfo');
    settings.showSong = getCheckedState('showSong');

    // Text Inputs
    settings.weatherCity = getInputValue('weatherCity');
    settings.saintText = getInputValue('saintText');
    settings.dailyInfoText = getInputValue('dailyInfoText');
    settings.songTitle = getInputValue('songTitle');
    settings.songUrl = getInputValue('songUrl');

    saveSettings();

    // If user is admin, save to Firebase as admin widgets
    if (isAdmin) {
        await saveAdminWidgets();
    }

    applySettings();
}

function getCheckedState(id) {
    const el = document.getElementById(id);
    return el ? el.checked : false;
}

function getInputValue(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
}

function openPanel() {
    console.log("Settings: Opening panel");
    if (customizerPanel) customizerPanel.classList.add('open');
    if (customizerOverlay) customizerOverlay.classList.add('visible');
    if (customizerPanel) customizerPanel.setAttribute('aria-hidden', 'false');
    if (customizerOverlay) customizerOverlay.setAttribute('aria-hidden', 'false');
    updatePanelControls(); // Refresh controls with current settings
}

function closePanel() {
    console.log("Settings: Closing panel");
    if (customizerPanel) customizerPanel.classList.remove('open');
    if (customizerOverlay) customizerOverlay.classList.remove('visible');
    if (customizerPanel) customizerPanel.setAttribute('aria-hidden', 'true');
    if (customizerOverlay) customizerOverlay.setAttribute('aria-hidden', 'true');
}

// ==========================================================================
// Weather Logic - Real API (OpenMeteo for Madrid)
// ==========================================================================
async function updateWeather(city) {
    if (!weatherText) return;

    if (!city) {
        weatherText.textContent = 'Configurar ciudad';
        return;
    }

    weatherText.textContent = `Cargando...`;

    try {
        // Madrid coordinates
        const latitude = 40.4168;
        const longitude = -3.7038;

        // OpenMeteo API - free, no API key required
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code&timezone=Europe/Madrid`
        );

        if (!response.ok) {
            throw new Error('Weather API error');
        }

        const data = await response.json();
        const temp = Math.round(data.current.temperature_2m);
        const weatherCode = data.current.weather_code;

        // Weather code to Spanish condition
        const getCondition = (code) => {
            if (code === 0) return 'Despejado';
            if (code <= 3) return 'Parcialmente nublado';
            if (code <= 48) return 'Nublado';
            if (code <= 67) return 'Lluvia';
            if (code <= 77) return 'Nieve';
            if (code <= 99) return 'Tormenta';
            return 'Variado';
        };

        weatherText.textContent = `${temp}ºC, ${getCondition(weatherCode)}`;
    } catch (error) {
        console.error('Weather fetch error:', error);
        weatherText.textContent = 'Error al cargar';
    }
}

// ==========================================================================
// Firebase Admin Widgets
// ==========================================================================
async function loadAdminWidgets() {
    try {
        if (!window.adminWidgets) {
            console.warn('Settings: Admin widgets helper not initialized yet');
            return;
        }

        const data = await window.adminWidgets.loadAdminWidgets();
        if (data) {
            adminWidgets = data;
            console.log("Settings: Admin widgets loaded", data);
        }
    } catch (e) {
        // Error loading admin widgets
        console.error("Settings: Error loading admin widgets", e);
    }
}

async function saveAdminWidgets() {
    try {
        if (!window.adminWidgets) {
            return;
        }

        const widgetData = {
            showWeather: settings.showWeather,
            showSaint: settings.showSaint,
            showDailyInfo: settings.showDailyInfo,
            showSong: settings.showSong,
            weatherCity: settings.weatherCity,
            saintText: settings.saintText,
            dailyInfoText: settings.dailyInfoText,
            songTitle: settings.songTitle,
            songUrl: settings.songUrl
        };

        await window.adminWidgets.saveAdminWidgets(widgetData);
        console.log("Settings: Admin widgets saved");
    } catch (e) {
        console.error("Settings: Error saving admin widgets", e);
    }
}

// Listen for admin widgets changes in real-time
function subscribeToAdminWidgets() {
    try {
        if (!window.adminWidgets) {
            console.warn('Settings: Admin widgets helper not initialized yet');
            return;
        }

        window.adminWidgets.subscribeToAdminWidgets((data) => {
            adminWidgets = data;
            console.log("Settings: Admin widgets update received", data);
            applySettings(); // Re-apply settings when admin widgets change
        });
    } catch (e) {
        console.error("Settings: Error subscribing to admin widgets", e);
    }
}

// ==========================================================================
// Initialization and Event Listeners
// ==========================================================================
async function initSettings() {
    console.log("Settings: initSettings called");

    // Check if dependencies are ready
    if (!window.firebaseDB || !window.authStore || !window.adminWidgets) {
        console.log('Settings: Dependencies not ready, waiting for GeniovaReady event...');
        window.addEventListener('GeniovaReady', () => {
            console.log("Settings: GeniovaReady received, restarting init");
            initSettings();
        });
        return;
    }
    console.log("Settings: Dependencies READY");

    // Get admin status from authStore
    if (window.authStore) {
        const authState = window.authStore.getState();
        isAdmin = authState.isAdmin;
        console.log("Settings: Initial admin status:", isAdmin);

        // Subscribe to auth changes
        window.authStore.addEventListener('auth-change', (e) => {
            isAdmin = e.detail.isAdmin;
            console.log("Settings: Admin status changed:", isAdmin);
            updatePanelControls();
        });
    }

    loadSettings();
    await loadAdminWidgets();
    subscribeToAdminWidgets();
    applySettings();

    // Toggle Button
    if (customizerToggle) {
        console.log("Settings: Attaching listener to customizerToggle");
        customizerToggle.addEventListener('click', (e) => {
            console.log("Settings: Toggle clicked");
            e.preventDefault(); // Prevent default just in case
            openPanel();
        });
    } else {
        console.error("Settings: customizerToggle is NULL/UNDEFINED during init");
    }

    // Close Button & Overlay
    if (customizerClose) customizerClose.addEventListener('click', closePanel);
    if (customizerOverlay) customizerOverlay.addEventListener('click', closePanel);

    // Save Button
    if (saveButton) {
        saveButton.addEventListener('click', async () => {
            console.log("Settings: Save clicked");
            await readPanelControls();
            saveSettings();
            applySettings();
            closePanel();
        });
    }

    // Reset Button
    if (resetButton) {
        resetButton.addEventListener('click', resetSettings);
    }

    // Font Customizer Listeners
    const fontBtns = document.querySelectorAll('.ic-font-btn');
    fontBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const font = btn.dataset.font || 'inter';
            settings.fontFamily = font;
            applySettings();
            saveSettings();

            fontBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Real-time Toggle Listeners - Apply changes immediately
    console.log("Settings: Attaching real-time listeners to toggles");
    const toggleIds = [
        'showTitle', 'showTime', 'showGreeting', 'showQuote',
        'showWeather', 'showSaint', 'showDailyInfo', 'showSong'
    ];

    toggleIds.forEach(id => {
        const checkbox = document.getElementById(id);
        if (checkbox) {
            checkbox.addEventListener('change', () => {
                console.log(`Settings: Toggle ${id} changed to ${checkbox.checked}`);
                // Update settings object
                settings[id] = checkbox.checked;
                // Apply changes immediately
                applySettings();
                // Auto-save to localStorage
                saveSettings();
            });
        } else {
            console.warn(`Settings: Checkbox ${id} not found`);
        }
    });

    // Real-time Text Input Listeners
    const textInputIds = ['weatherCity', 'saintText', 'dailyInfoText', 'songTitle', 'songUrl'];
    textInputIds.forEach(id => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('input', () => {
                console.log(`Settings: Input ${id} changed`);
                settings[id] = input.value.trim();
                applySettings();
                saveSettings();
            });
        }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closePanel();
    });
}

// Run init
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSettings);
} else {
    initSettings();
}
