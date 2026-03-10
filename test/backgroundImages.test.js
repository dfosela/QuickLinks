/**
 * Tests for src/lib/backgroundImages.js
 *
 * Covers:
 *  - loadBackgroundImages(): data found, not found, Firebase error
 *  - saveBackgroundImages(): success, Firebase error
 *  - getRandomImage(): all branch paths (null, empty, valid array)
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { get, set, ref } from 'firebase/database';
import {
    loadBackgroundImages,
    saveBackgroundImages,
    getRandomImage,
} from '../src/lib/backgroundImages.js';

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Build a mock Firebase DataSnapshot */
const makeSnapshot = (exists, value = null) => ({
    exists: () => exists,
    val: () => value,
});

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('backgroundImages – loadBackgroundImages()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('returns the value when snapshot exists', async () => {
        const images = ['img1.jpg', 'img2.jpg'];
        get.mockResolvedValueOnce(makeSnapshot(true, images));

        const result = await loadBackgroundImages();

        expect(get).toHaveBeenCalledOnce();
        expect(result).toEqual(images);
    });

    it('returns null when snapshot does NOT exist', async () => {
        get.mockResolvedValueOnce(makeSnapshot(false));

        const result = await loadBackgroundImages();

        expect(result).toBeNull();
    });

    it('returns null when Firebase throws an error', async () => {
        get.mockRejectedValueOnce(new Error('network error'));

        const result = await loadBackgroundImages();

        expect(result).toBeNull();
    });
});

describe('backgroundImages – saveBackgroundImages()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('returns true on success', async () => {
        set.mockResolvedValueOnce(undefined);

        const result = await saveBackgroundImages(['a.jpg', 'b.jpg']);

        expect(set).toHaveBeenCalledOnce();
        expect(result).toBe(true);
    });

    it('returns false when Firebase throws an error', async () => {
        set.mockRejectedValueOnce(new Error('write failed'));

        const result = await saveBackgroundImages(['a.jpg']);

        expect(result).toBe(false);
    });
});

describe('backgroundImages – getRandomImage()', () => {
    it('returns the fallback for null input', () => {
        expect(getRandomImage(null)).toBe('/images/default.jpg');
    });

    it('returns the fallback for undefined input', () => {
        expect(getRandomImage(undefined)).toBe('/images/default.jpg');
    });

    it('returns the fallback for an empty array', () => {
        expect(getRandomImage([])).toBe('/images/default.jpg');
    });

    it('returns the fallback for a non-array value', () => {
        expect(getRandomImage('not-an-array')).toBe('/images/default.jpg');
        expect(getRandomImage(42)).toBe('/images/default.jpg');
        expect(getRandomImage({})).toBe('/images/default.jpg');
    });

    it('returns an item from the array', () => {
        const images = ['a.jpg', 'b.jpg', 'c.jpg'];
        const result = getRandomImage(images);
        expect(images).toContain(result);
    });

    it('always returns the only item in a single-element array', () => {
        expect(getRandomImage(['only.jpg'])).toBe('only.jpg');
    });

    it('distribution: returns every item at least once over many calls', () => {
        const images = ['x.jpg', 'y.jpg', 'z.jpg'];
        const seen = new Set();

        // With 300 iterations the probability of missing any item is negligible
        for (let i = 0; i < 300; i++) {
            seen.add(getRandomImage(images));
        }

        expect(seen.size).toBe(images.length);
    });
});
