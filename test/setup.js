/**
 * Global test setup — runs before every test file.
 * import.meta.env values are provided by vitest.config.js define block.
 */
import { vi } from 'vitest';

// jsdom does not implement window.alert — stub it globally
global.alert = vi.fn();


// ---------- Mock Firebase App ----------
vi.mock('firebase/app', () => ({
    initializeApp: vi.fn(() => ({})),
}));

// ---------- Mock Firebase Auth ----------
vi.mock('firebase/auth', () => ({
    getAuth: vi.fn(() => ({})),
    OAuthProvider: vi.fn().mockImplementation(() => ({
        setCustomParameters: vi.fn(),
    })),
    onAuthStateChanged: vi.fn(),
    signInWithPopup: vi.fn(),
    signOut: vi.fn(),
}));

// ---------- Mock Firebase Database ----------
vi.mock('firebase/database', () => ({
    getDatabase: vi.fn(() => ({})),
    ref: vi.fn(() => ({ key: 'mock-key' })),
    get: vi.fn(),
    set: vi.fn(),
    remove: vi.fn(),
    push: vi.fn(() => ({ key: 'new-mock-key' })),
    onValue: vi.fn(),
    child: vi.fn(() => ({})),
}));

// ---------- Mock the firebase lib module (both with and without .js extension) ----------
vi.mock('../src/lib/firebase.js', () => ({
    auth: {},
    db: {},
    microsoftProvider: { setCustomParameters: vi.fn() },
}));

vi.mock('../src/lib/firebase', () => ({
    auth: {},
    db: {},
    microsoftProvider: { setCustomParameters: vi.fn() },
}));
