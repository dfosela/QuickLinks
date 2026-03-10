/**
 * Tests for src/lib/corporateLinks.js
 *
 * Covers:
 *  - loadCorporateLinks(): found, empty, error
 *  - subscribeToCorporateLinks(): data, empty snapshot, error
 *  - saveCorporateLink(): success, throws on error
 *  - addCorporateLink(): returns new key, throws on error
 *  - deleteCorporateLink(): success, throws on error
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { get, set, remove, push, onValue } from 'firebase/database';
import {
    loadCorporateLinks,
    subscribeToCorporateLinks,
    saveCorporateLink,
    addCorporateLink,
    deleteCorporateLink,
} from '../src/lib/corporateLinks.js';

// ─── Helper ──────────────────────────────────────────────────────────────────

const makeSnapshot = (exists, value = null) => ({
    exists: () => exists,
    val: () => value,
});

// ─── loadCorporateLinks ───────────────────────────────────────────────────────

describe('corporateLinks – loadCorporateLinks()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('returns the links object when snapshot exists', async () => {
        const links = { abc: { name: 'Google', url: 'https://google.com' } };
        get.mockResolvedValueOnce(makeSnapshot(true, links));

        const result = await loadCorporateLinks();

        expect(result).toEqual(links);
    });

    it('returns an empty object when no links exist', async () => {
        get.mockResolvedValueOnce(makeSnapshot(false));

        const result = await loadCorporateLinks();

        expect(result).toEqual({});
    });

    it('returns null on Firebase error', async () => {
        get.mockRejectedValueOnce(new Error('network error'));

        const result = await loadCorporateLinks();

        expect(result).toBeNull();
    });
});

// ─── subscribeToCorporateLinks ────────────────────────────────────────────────

describe('corporateLinks – subscribeToCorporateLinks()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('calls callback with links when snapshot exists', () => {
        const links = { abc: { name: 'Jira', url: 'https://jira.com' } };
        onValue.mockImplementationOnce((_ref, cb) => {
            cb(makeSnapshot(true, links));
            return vi.fn();
        });

        const callback = vi.fn();
        subscribeToCorporateLinks(callback);

        expect(callback).toHaveBeenCalledOnce();
        expect(callback).toHaveBeenCalledWith(links);
    });

    it('calls callback with empty object when snapshot is empty', () => {
        onValue.mockImplementationOnce((_ref, cb) => {
            cb(makeSnapshot(false));
            return vi.fn();
        });

        const callback = vi.fn();
        subscribeToCorporateLinks(callback);

        expect(callback).toHaveBeenCalledWith({});
    });

    it('returns a no-op unsubscribe function on Firebase error', () => {
        onValue.mockImplementationOnce(() => {
            throw new Error('connection dropped');
        });

        const callback = vi.fn();
        const unsubscribe = subscribeToCorporateLinks(callback);

        // Should not throw and should return a callable function
        expect(typeof unsubscribe).toBe('function');
        expect(() => unsubscribe()).not.toThrow();
        expect(callback).not.toHaveBeenCalled();
    });
});

// ─── saveCorporateLink ────────────────────────────────────────────────────────

describe('corporateLinks – saveCorporateLink()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('returns true on successful save', async () => {
        set.mockResolvedValueOnce(undefined);

        const result = await saveCorporateLink('id-1', { name: 'GitHub', url: 'https://github.com' });

        expect(set).toHaveBeenCalledOnce();
        expect(result).toBe(true);
    });

    it('throws the error when Firebase write fails', async () => {
        const err = new Error('write failed');
        set.mockRejectedValueOnce(err);

        await expect(
            saveCorporateLink('id-1', { name: 'GitHub', url: 'https://github.com' })
        ).rejects.toThrow('write failed');
    });
});

// ─── addCorporateLink ─────────────────────────────────────────────────────────

describe('corporateLinks – addCorporateLink()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('returns the new Firebase key on success', async () => {
        // push is already mocked in setup.js to return { key: 'new-mock-key' }
        set.mockResolvedValueOnce(undefined);

        const key = await addCorporateLink({ name: 'Slack', url: 'https://slack.com' });

        expect(push).toHaveBeenCalledOnce();
        expect(set).toHaveBeenCalledOnce();
        expect(key).toBe('new-mock-key');
    });

    it('throws when Firebase push/set fails', async () => {
        set.mockRejectedValueOnce(new Error('quota exceeded'));

        await expect(
            addCorporateLink({ name: 'Slack', url: 'https://slack.com' })
        ).rejects.toThrow('quota exceeded');
    });
});

// ─── deleteCorporateLink ──────────────────────────────────────────────────────

describe('corporateLinks – deleteCorporateLink()', () => {
    beforeEach(() => vi.clearAllMocks());

    it('returns true on successful delete', async () => {
        remove.mockResolvedValueOnce(undefined);

        const result = await deleteCorporateLink('id-1');

        expect(remove).toHaveBeenCalledOnce();
        expect(result).toBe(true);
    });

    it('throws when Firebase remove fails', async () => {
        remove.mockRejectedValueOnce(new Error('permission denied'));

        await expect(deleteCorporateLink('id-1')).rejects.toThrow('permission denied');
    });
});
