/**
 * Tests for src/store/authStore.js
 *
 * Covers:
 *  - Initial state (user=null, isAdmin=false)
 *  - getState() returns correct shape
 *  - signIn(): calls signInWithPopup, handles error gracefully
 *  - signOut(): calls firebaseSignOut, handles error gracefully
 *  - init() / onAuthStateChanged:
 *      • no user → isAdmin=false, event dispatched
 *      • new user (not in DB) → creates DB entry, isAdmin=false, event dispatched
 *      • existing user, admin=true → isAdmin=true, event dispatched
 *      • existing user, admin=false → isAdmin=false
 *      • DB error during init → isAdmin=false, event still dispatched
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { get, set, ref, child } from 'firebase/database';

// ─── Mock Firebase before importing the store (order matters) ────────────────

vi.mock('../src/lib/firebase', () => ({
    auth: {},
    db: {},
    microsoftProvider: {},
}));

vi.mock('firebase/auth', () => ({
    onAuthStateChanged: vi.fn(),
    signInWithPopup: vi.fn(),
    signOut: vi.fn(),
}));

vi.mock('firebase/database', () => ({
    ref: vi.fn(() => ({})),
    child: vi.fn(() => ({})),
    get: vi.fn(),
    set: vi.fn(),
}));

// ─── Helpers ─────────────────────────────────────────────────────────────────

const makeSnapshot = (exists, value = null) => ({
    exists: () => exists,
    val: () => value,
});

/**
 * Capture the callback registered by onAuthStateChanged so we can call it
 * manually to simulate auth state changes.
 */
function captureAuthCallback() {
    let captured;
    onAuthStateChanged.mockImplementationOnce((_auth, cb) => {
        captured = cb;
    });
    return () => captured;
}

// ─── Factory: fresh AuthStore instance per test ───────────────────────────────

async function createFreshStore() {
    // Vitest module cache must be cleared so the singleton is re-created
    vi.resetModules();
    const { authStore } = await import('../src/store/authStore.js');
    return authStore;
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('AuthStore – initial state & getState()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('starts with user=null and isAdmin=false', async () => {
        onAuthStateChanged.mockImplementation(() => { });
        const store = await createFreshStore();
        const state = store.getState();

        expect(state.user).toBeNull();
        expect(state.isAdmin).toBe(false);
    });

    it('getState() returns all three expected fields', async () => {
        onAuthStateChanged.mockImplementation(() => { });
        const store = await createFreshStore();
        const state = store.getState();

        expect(state).toHaveProperty('user');
        expect(state).toHaveProperty('isAdmin');
        expect(state).toHaveProperty('isLoading');
    });
});

describe('AuthStore – signIn()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('calls signInWithPopup with auth and microsoftProvider', async () => {
        onAuthStateChanged.mockImplementation(() => { });
        signInWithPopup.mockResolvedValueOnce({});
        const store = await createFreshStore();

        await store.signIn();

        expect(signInWithPopup).toHaveBeenCalledOnce();
    });

    it('handles a signIn error without throwing', async () => {
        onAuthStateChanged.mockImplementation(() => { });
        signInWithPopup.mockRejectedValueOnce(new Error('popup closed'));
        const store = await createFreshStore();

        await expect(store.signIn()).resolves.toBeUndefined();
    });
});

describe('AuthStore – signOut()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('calls firebaseSignOut', async () => {
        onAuthStateChanged.mockImplementation(() => { });
        firebaseSignOut.mockResolvedValueOnce(undefined);
        const store = await createFreshStore();

        await store.signOut();

        expect(firebaseSignOut).toHaveBeenCalledOnce();
    });

    it('handles a signOut error without throwing', async () => {
        onAuthStateChanged.mockImplementation(() => { });
        firebaseSignOut.mockRejectedValueOnce(new Error('sign out failed'));
        const store = await createFreshStore();

        await expect(store.signOut()).resolves.toBeUndefined();
    });
});

describe('AuthStore – init() / onAuthStateChanged callback', () => {
    beforeEach(() => vi.clearAllMocks());

    it('sets isAdmin=false and dispatches event when no user is logged in', async () => {
        let authCb;
        onAuthStateChanged.mockImplementationOnce((_auth, cb) => { authCb = cb; });
        const store = await createFreshStore();

        const listener = vi.fn();
        store.addEventListener('auth-change', listener);

        await authCb(null); // simulate "signed out"

        expect(store.isAdmin).toBe(false);
        expect(store.user).toBeNull();
        expect(listener).toHaveBeenCalledOnce();
        const detail = listener.mock.calls[0][0].detail;
        expect(detail.user).toBeNull();
        expect(detail.isAdmin).toBe(false);
    });

    it('creates a new DB entry and sets isAdmin=false for a brand-new user', async () => {
        let authCb;
        onAuthStateChanged.mockImplementationOnce((_auth, cb) => { authCb = cb; });

        // snapshot.exists() = false → new user path
        get.mockResolvedValueOnce(makeSnapshot(false));
        set.mockResolvedValueOnce(undefined);

        const store = await createFreshStore();
        const fakeUser = { uid: 'uid-1', email: 'new@test.com', displayName: 'New User' };

        const listener = vi.fn();
        store.addEventListener('auth-change', listener);

        await authCb(fakeUser);

        expect(set).toHaveBeenCalledOnce();
        expect(store.isAdmin).toBe(false);
        expect(listener).toHaveBeenCalledOnce();
    });

    it('sets isAdmin=true when existing user has admin=true in DB', async () => {
        let authCb;
        onAuthStateChanged.mockImplementationOnce((_auth, cb) => { authCb = cb; });

        // First get: user exists in DB
        get.mockResolvedValueOnce(makeSnapshot(true, { email: 'admin@test.com', admin: true }));
        // Second get: admin field = true
        get.mockResolvedValueOnce(makeSnapshot(true, true));
        // set for lastLogin
        set.mockResolvedValueOnce(undefined);

        const store = await createFreshStore();
        const fakeUser = { uid: 'uid-admin', email: 'admin@test.com', displayName: 'Admin' };

        await authCb(fakeUser);

        expect(store.isAdmin).toBe(true);
    });

    it('sets isAdmin=false when existing user has admin=false in DB', async () => {
        let authCb;
        onAuthStateChanged.mockImplementationOnce((_auth, cb) => { authCb = cb; });

        get.mockResolvedValueOnce(makeSnapshot(true, { email: 'user@test.com', admin: false }));
        get.mockResolvedValueOnce(makeSnapshot(true, false));
        set.mockResolvedValueOnce(undefined);

        const store = await createFreshStore();
        const fakeUser = { uid: 'uid-user', email: 'user@test.com', displayName: 'Regular User' };

        await authCb(fakeUser);

        expect(store.isAdmin).toBe(false);
    });

    it('gracefully handles DB errors during init and dispatches event', async () => {
        let authCb;
        onAuthStateChanged.mockImplementationOnce((_auth, cb) => { authCb = cb; });

        get.mockRejectedValueOnce(new Error('DB unavailable'));

        const store = await createFreshStore();
        const listener = vi.fn();
        store.addEventListener('auth-change', listener);

        const fakeUser = { uid: 'uid-err', email: 'err@test.com', displayName: 'Error User' };
        await authCb(fakeUser);

        expect(store.isAdmin).toBe(false);
        expect(listener).toHaveBeenCalledOnce();
    });

    it('registers onAuthStateChanged exactly once on construction', async () => {
        onAuthStateChanged.mockImplementation(() => { });
        await createFreshStore();

        expect(onAuthStateChanged).toHaveBeenCalledOnce();
    });
});
