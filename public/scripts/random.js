/**
 * GeniovaLink - Random Background & Quote Manager
 * Handles runtime randomization for background images and quotes
 */

console.log("Random: Script loaded");

// Available background images (actual files from /public/images)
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

// Motivational quotes
const QUOTES = [
    {
        text: "El éxito no es la clave de la felicidad. La felicidad es la clave del éxito.",
        author: "Albert Schweitzer"
    },
    {
        text: "La única forma de hacer un gran trabajo es amar lo que haces.",
        author: "Steve Jobs"
    },
    {
        text: "No cuentes los días, haz que los días cuenten.",
        author: "Muhammad Ali"
    },
    {
        text: "El futuro pertenece a quienes creen en la belleza de sus sueños.",
        author: "Eleanor Roosevelt"
    },
    {
        text: "La innovación distingue a un líder de un seguidor.",
        author: "Steve Jobs"
    },
    {
        text: "El éxito es la suma de pequeños esfuerzos repetidos día tras día.",
        author: "Robert Collier"
    },
    {
        text: "La disciplina es el puente entre metas y logros.",
        author: "Jim Rohn"
    },
    {
        text: "No esperes. El momento nunca será perfecto.",
        author: "Napoleon Hill"
    },
    {
        text: "El fracaso es solo la oportunidad de comenzar de nuevo con más inteligencia.",
        author: "Henry Ford"
    },
    {
        text: "La creatividad es la inteligencia divirtiéndose.",
        author: "Albert Einstein"
    },
    {
        text: "La excelencia no es un destino, es un viaje continuo.",
        author: "Brian Tracy"
    },
    {
        text: "No se trata de tener tiempo, se trata de hacer tiempo.",
        author: "Unknown"
    },
    {
        text: "El éxito es ir de fracaso en fracaso sin perder el entusiasmo.",
        author: "Winston Churchill"
    },
    {
        text: "La calidad nunca es un accidente, siempre es el resultado del esfuerzo inteligente.",
        author: "John Ruskin"
    },
    {
        text: "Haz hoy lo que otros no harán, y mañana tendrás lo que otros no tienen.",
        author: "Sean Whalen"
    },
    {
        text: "El cambio es la ley de la vida. Quienes miran solo al pasado o al presente, se pierden el futuro.",
        author: "John F. Kennedy"
    },
    {
        text: "La mejor forma de predecir el futuro es crearlo.",
        author: "Peter Drucker"
    },
    {
        text: "El trabajo en equipo es la capacidad de trabajar juntos hacia una visión común.",
        author: "Andrew Carnegie"
    }
];

// Helper logic for time-based background rotation
let rotationTimeout = null;

function getFrequencyMs(freq) {
    if (freq === '15m') return 15 * 60 * 1000;
    if (freq === '30m') return 30 * 60 * 1000;
    if (freq === '1h') return 60 * 60 * 1000;
    return 0; // reload or unknown
}

function rotateBackground(pool, freqMs, heroBackground) {
    if (!pool || pool.length === 0) return;

    // Try to pick a different image if possible
    let pick = pool[Math.floor(Math.random() * pool.length)];
    const savedState = JSON.parse(localStorage.getItem('geniovaBgState') || '{}');

    if (pool.length > 1 && pick === savedState.lastImage) {
        let newPick;
        do {
            newPick = pool[Math.floor(Math.random() * pool.length)];
        } while (newPick === pick);
        pick = newPick;
    }

    heroBackground.src = pick;
    console.log(`Random: Rotated gallery image to: ${pick}`);

    localStorage.setItem('geniovaBgState', JSON.stringify({
        lastImage: pick,
        lastTime: Date.now()
    }));

    if (freqMs > 0) {
        clearTimeout(rotationTimeout);
        rotationTimeout = setTimeout(() => rotateBackground(pool, freqMs, heroBackground), freqMs);
    }
}

// Set random background image
function setRandomBackground() {
    const heroBackground = document.querySelector('.hero-background img');
    if (!heroBackground) {
        console.warn("Random: Hero background image not found");
        return;
    }

    // Clear any existing rotation timeout
    if (rotationTimeout) clearTimeout(rotationTimeout);

    // Check if user has a specific background preference
    const savedPrefs = localStorage.getItem('geniovaBackgroundPreferences');
    if (savedPrefs) {
        try {
            const prefs = JSON.parse(savedPrefs);

            // Only apply random if mode is 'random' or not set
            if (prefs.mode !== 'random') {
                console.log('Random: User has custom background preference, skipping random');

                if (prefs.mode === 'gallery') {
                    // Multi-select: pick random from selectedImages array
                    const pool = Array.isArray(prefs.selectedImages) && prefs.selectedImages.length > 0
                        ? prefs.selectedImages
                        : (prefs.selectedImage ? [prefs.selectedImage] : null);

                    if (pool && pool.length > 0) {
                        const bgFrequency = prefs.bgFrequency || 'reload';
                        const freqMs = getFrequencyMs(bgFrequency);

                        if (freqMs > 0 && pool.length > 1) {
                            const savedState = JSON.parse(localStorage.getItem('geniovaBgState') || '{}');
                            const now = Date.now();
                            const timePassed = now - (savedState.lastTime || 0);

                            if (timePassed < freqMs && pool.includes(savedState.lastImage)) {
                                heroBackground.src = savedState.lastImage;
                                console.log(`Random: Kept gallery image: ${savedState.lastImage} (Next rotation in ${Math.round((freqMs - timePassed) / 1000 / 60)}m)`);
                                rotationTimeout = setTimeout(() => rotateBackground(pool, freqMs, heroBackground), freqMs - timePassed);
                            } else {
                                rotateBackground(pool, freqMs, heroBackground);
                            }
                        } else {
                            const pick = pool[Math.floor(Math.random() * pool.length)];
                            heroBackground.src = pick;
                            console.log(`Random: Applied gallery image: ${pick} (${pool.length} in pool)`);
                        }
                    }
                } else if (prefs.mode === 'custom' && prefs.customImageUrl) {
                    heroBackground.src = prefs.customImageUrl;
                    console.log(`Random: Applied user custom image`);
                }
                return;
            }
        } catch (e) {
            console.error('Random: Error parsing preferences', e);
        }
    }

    // If we get here, apply random background from full pool
    const randomImage = BACKGROUND_IMAGES[Math.floor(Math.random() * BACKGROUND_IMAGES.length)];
    heroBackground.src = randomImage;
    console.log(`Random: Background set to ${randomImage}`);
}

// Set random quote
function setRandomQuote() {
    const quoteText = document.querySelector('.motivational-quote');
    const quoteAuthor = document.querySelector('.quote-author');

    if (!quoteText || !quoteAuthor) {
        console.warn("Random: Quote elements not found");
        return;
    }

    const randomQuote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
    quoteText.textContent = `"${randomQuote.text}"`;
    quoteAuthor.textContent = `— ${randomQuote.author}`;
    console.log(`Random: Quote set to ${randomQuote.author}`);
}

// Initialize on page load
function init() {
    console.log("Random: Initializing...");
    setRandomBackground();
    setRandomQuote();
}

// Run on DOM ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Listen for background preference changes from BackgroundSelector
window.addEventListener('geniovaBackgroundChanged', () => {
    console.log("Random: Detected background preference change, re-applying...");
    setRandomBackground();
});
