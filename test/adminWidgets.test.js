/**
 * Tests for src/lib/adminWidgets.js
 *
 * Covers:
 *  - loadAdminWidgets(): data found, not found, error
 *  - saveAdminWidgets(): success, error
 *  - subscribeToAdminWidgets(): snapshot exists, snapshot missing, error
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { get, set, onValue } from 'firebase/database';
import {
    loadAdminWidgets,
    saveAdminWidgets,
    subscribeToAdminWidgets,
} from '../src/lib/adminWidgets.js';

// ─── Helper ──────────────────────────────────────────────────────────────────

const makeSnapshot = (exists, value = null) => ({
    exists: () => exists,
    val: () => value,
});

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('adminWidgets – loadAdminWidgets()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('returns widget data when snapshot exists', async () => {
        const widgets = { weather: true, saint: false };
        get.mockResolvedValueOnce(makeSnapshot(true, widgets));

        const result = await loadAdminWidgets();

        expect(get).toHaveBeenCalledOnce();
        expect(result).toEqual(widgets);
    });

    it('returns null when no data exists in Firebase', async () => {
        get.mockResolvedValueOnce(makeSnapshot(false));

        const result = await loadAdminWidgets();

        expect(result).toBeNull();
    });

    it('returns null on Firebase error', async () => {
        get.mockRejectedValueOnce(new Error('permission denied'));

        const result = await loadAdminWidgets();

        expect(result).toBeNull();
    });
});

describe('adminWidgets – saveAdminWidgets()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('returns true on successful save', async () => {
        set.mockResolvedValueOnce(undefined);

        const result = await saveAdminWidgets({ weather: true });

        expect(set).toHaveBeenCalledOnce();
        expect(result).toBe(true);
    });

    it('returns false when Firebase write fails', async () => {
        set.mockRejectedValueOnce(new Error('quota exceeded'));

        const result = await saveAdminWidgets({ weather: true });

        expect(result).toBe(false);
    });
});

describe('adminWidgets – subscribeToAdminWidgets()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('calls callback with data when snapshot exists', () => {
        const widgets = { weather: true };

        // Make onValue immediately invoke the listener
        onValue.mockImplementationOnce((_ref, cb) => {
            cb(makeSnapshot(true, widgets));
            return vi.fn(); // unsubscribe function
        });

        const callback = vi.fn();
        subscribeToAdminWidgets(callback);

        expect(callback).toHaveBeenCalledOnce();
        expect(callback).toHaveBeenCalledWith(widgets);
    });

    it('does NOT call callback when snapshot does not exist', () => {
        onValue.mockImplementationOnce((_ref, cb) => {
            cb(makeSnapshot(false));
            return vi.fn();
        });

        const callback = vi.fn();
        subscribeToAdminWidgets(callback);

        expect(callback).not.toHaveBeenCalled();
    });

    it('returns null when onValue throws an error', () => {
        onValue.mockImplementationOnce(() => {
            throw new Error('connection refused');
        });

        const callback = vi.fn();
        const result = subscribeToAdminWidgets(callback);

        expect(result).toBeNull();
        expect(callback).not.toHaveBeenCalled();
    });

    it('returns the unsubscribe function on success', () => {
        const unsubscribe = vi.fn();
        onValue.mockImplementationOnce((_ref, cb) => {
            cb(makeSnapshot(true, {}));
            return unsubscribe;
        });

        const result = subscribeToAdminWidgets(vi.fn());

        expect(result).toBe(unsubscribe);
    });
});
