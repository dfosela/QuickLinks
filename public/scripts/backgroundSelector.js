/**
 * GeniovaLink - Background Selector (external script)
 * Multi-select: one image = fixed, multiple = random rotation on reload
 */

console.log("BackgroundSelector: Script loaded (multi-select)");

const BACKGROUND_IMAGES = [
    '/images/autumn_forest_1770122258037.png',
    '/images/bamboo_forest_1770122422306.png',
    '/images/beach-1.jpg',
    '/images/canyon_landscape_1770122504637.png',
    '/images/cherry_blossoms_1770122352451.png',
    '/images/city_skyline_1770122291266.png',
    '/images/desert_dunes_1770122307550.png',
    '/images/forest-1.jpg',
    '/images/lavender_field_1770122382414.png',
    '/images/misty_mountains_1770122397401.png',
    '/images/mountain_lake_1770122241534.png',
    '/images/mountains-1.jpg',
    '/images/northern_lights_1770122336911.png',
    '/images/ocean_waves_1770122367045.png',
    '/images/rice_terraces_1770122520337.png',
    '/images/snowy_peaks_1770122467315.png',
    '/images/starry_night_1770122437544.png',
    '/images/sunset_clouds_1770122481059.png',
    '/images/tropical_beach_1770122275448.png',
    '/images/waterfall_jungle_1770122451929.png'
];

// State
let currentMode = 'random';
let selectedImages = []; // multi-select array
let customImageUrl = null;
let bgFrequency = "reload";

// DOM Elements
const toggle = document.getElementById('bg-selector-toggle');
const modal = document.getElementById('bg-selector-modal');
const overlay = document.getElementById('bg-selector-overlay');
const closeBtn = document.getElementById('bg-modal-close');
const modeButtons = document.querySelectorAll('.bg-mode-btn');
const galleryGrid = document.getElementById('bg-gallery-grid');
const selectionCounter = document.getElementById('bg-selection-counter');
const frequencyContainer = document.getElementById("bg-frequency-container");
const frequencySelect = document.getElementById("bg-frequency");
const saveBtn = document.getElementById('btn-save-bg');
const resetBtn = document.getElementById('btn-reset-bg');
const customUrlInput = document.getElementById('bg-custom-url');
const applyUrlBtn = document.getElementById('btn-apply-url');
const customFileInput = document.getElementById('bg-custom-file');

// Update the counter badge text
function updateCounter() {
    if (!selectionCounter) return;
    const n = selectedImages.length;
    if (n === 0) {
        selectionCounter.textContent = '';
        if (frequencyContainer) frequencyContainer.classList.add("hidden");
    } else if (n === 1) {
        selectionCounter.textContent = '1 imagen seleccionada — fondo fijo';
        if (frequencyContainer) frequencyContainer.classList.add("hidden");
    } else {
        selectionCounter.textContent = `${n} imágenes seleccionadas`;
        if (frequencyContainer) frequencyContainer.classList.remove("hidden");
    }
}

// Load saved preferences
function loadPreferences() {
    const saved = localStorage.getItem('geniovaBackgroundPreferences');
    if (saved) {
        try {
            const prefs = JSON.parse(saved);
            currentMode = prefs.mode || 'random';
            customImageUrl = prefs.customImageUrl || null;
            // Support both old (selectedImage) and new (selectedImages) format
            if (Array.isArray(prefs.selectedImages) && prefs.selectedImages.length > 0) {
                selectedImages = prefs.selectedImages;
            } else if (prefs.selectedImage) {
                selectedImages = [prefs.selectedImage];
            } else {
                selectedImages = [];
            }

            bgFrequency = prefs.bgFrequency || "reload";
            if (frequencySelect) {
                frequencySelect.value = bgFrequency;
            }

            console.log('BackgroundSelector: Loaded preferences:', prefs);
            return prefs;
        } catch (e) {
            console.error('BackgroundSelector: Error loading preferences', e);
        }
    }
    return { mode: 'random', selectedImages: [], customImageUrl: null, bgFrequency: "reload" };
}

// Save preferences
function savePreferences() {
    const prefs = {
        mode: currentMode,
        selectedImages: selectedImages,
        selectedImage: selectedImages[0] || null, // backwards compat
        customImageUrl: customImageUrl,
        bgFrequency: frequencySelect ? frequencySelect.value : "reload"
    };
    localStorage.setItem('geniovaBackgroundPreferences', JSON.stringify(prefs));
    console.log('BackgroundSelector: Saved preferences:', prefs);
}

// Apply background based on current preferences
function applyBackground() {
    const heroBackground = document.querySelector('.hero-background img');
    if (!heroBackground) {
        console.warn('BackgroundSelector: Hero background not found');
        return;
    }

    if (currentMode === 'random') {
        const randomImage = BACKGROUND_IMAGES[Math.floor(Math.random() * BACKGROUND_IMAGES.length)];
        heroBackground.src = randomImage;
        console.log('BackgroundSelector: Applied random background:', randomImage);
    } else if (currentMode === 'gallery' && selectedImages.length > 0) {
        const pick = selectedImages[Math.floor(Math.random() * selectedImages.length)];
        heroBackground.src = pick;
        console.log('BackgroundSelector: Applied gallery image:', pick, `(${selectedImages.length} in pool)`);
    } else if (currentMode === 'custom' && customImageUrl) {
        heroBackground.src = customImageUrl;
        console.log('BackgroundSelector: Applied custom image:', customImageUrl);
    }
}

// Open modal
function openModal() {
    if (modal) modal.classList.add('open');
    if (overlay) overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
    updateModeUI();
}

// Close modal
function closeModal() {
    if (modal) modal.classList.remove('open');
    if (overlay) overlay.classList.remove('visible');
    document.body.style.overflow = '';
}

// Update mode UI
function updateModeUI() {
    modeButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.mode === currentMode);
    });
    document.querySelectorAll('.bg-mode-content').forEach(content => {
        content.classList.toggle('hidden', content.dataset.modeContent !== currentMode);
    });
    if (currentMode === 'gallery') populateGallery();
    if (currentMode === 'custom' && customImageUrl && customUrlInput) {
        customUrlInput.value = customImageUrl;
    }
}

// Populate gallery with multi-select thumbnails
function populateGallery() {
    if (!galleryGrid) return;
    galleryGrid.innerHTML = '';

    BACKGROUND_IMAGES.forEach(imagePath => {
        const thumbnail = document.createElement('div');
        thumbnail.className = 'gallery-thumbnail';
        if (selectedImages.includes(imagePath)) {
            thumbnail.classList.add('selected');
        }

        const img = document.createElement('img');
        img.src = imagePath;
        img.alt = 'Background option';
        img.loading = 'lazy';
        thumbnail.appendChild(img);

        thumbnail.addEventListener('click', () => {
            const idx = selectedImages.indexOf(imagePath);
            if (idx === -1) {
                selectedImages.push(imagePath);
                thumbnail.classList.add('selected');
            } else {
                selectedImages.splice(idx, 1);
                thumbnail.classList.remove('selected');
            }
            updateCounter();
            console.log('BackgroundSelector: Selection:', selectedImages);
        });

        galleryGrid.appendChild(thumbnail);
    });

    updateCounter();
}

// Switch mode
function switchMode(mode) {
    currentMode = mode;
    updateModeUI();
}

// Handle custom URL
function applyCustomUrl() {
    if (!customUrlInput) return;
    const url = customUrlInput.value.trim();
    if (url) {
        customImageUrl = url;
        console.log('BackgroundSelector: Custom URL set:', url);
    }
}

// Handle custom file upload
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
            customImageUrl = e.target.result;
            console.log('BackgroundSelector: Custom file uploaded');
        };
        reader.readAsDataURL(file);
    }
}

// Save and apply
function saveAndApply() {
    if (currentMode === 'custom' && customUrlInput) {
        const url = customUrlInput.value.trim();
        if (url) customImageUrl = url;
    }
    savePreferences();
    applyBackground();
    closeModal();
}

// Reset to default (random)
function resetToDefault() {
    currentMode = 'random';
    selectedImages = [];
    customImageUrl = null;
    bgFrequency = "reload";
    if (customUrlInput) customUrlInput.value = '';
    if (customFileInput) customFileInput.value = '';
    if (frequencySelect) frequencySelect.value = "reload";
    savePreferences();
    applyBackground();
    updateModeUI();
    console.log('BackgroundSelector: Reset to default');
}

// Event Listeners
if (toggle) toggle.addEventListener('click', openModal);
if (closeBtn) closeBtn.addEventListener('click', closeModal);
if (overlay) overlay.addEventListener('click', closeModal);
modeButtons.forEach(btn => btn.addEventListener('click', () => switchMode(btn.dataset.mode)));
if (applyUrlBtn) applyUrlBtn.addEventListener('click', applyCustomUrl);
if (customFileInput) customFileInput.addEventListener('change', handleFileUpload);
if (saveBtn) saveBtn.addEventListener('click', saveAndApply);
if (resetBtn) resetBtn.addEventListener('click', resetToDefault);

// Initialize
function init() {
    console.log('BackgroundSelector: Initializing...');
    const prefs = loadPreferences();
    if (prefs.mode !== 'random') {
        applyBackground();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Export for use by random.js
window.backgroundSelector = {
    getMode: () => currentMode,
    getSelectedImages: () => selectedImages,
    getSelectedImage: () => selectedImages[0] || null,
    getCustomImage: () => customImageUrl,
    getBgFrequency: () => frequencySelect ? frequencySelect.value : "reload",
    applyBackground: applyBackground
};
