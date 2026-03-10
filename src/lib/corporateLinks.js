import { ref, get, set, remove, onValue, push } from 'firebase/database';
import { db } from './firebase.js';

const LINKS_REF = 'corporateLinks';

/**
 * Loads corporate links once
 */
export async function loadCorporateLinks() {
    try {
        const linksRef = ref(db, `/${LINKS_REF}`);
        const snapshot = await get(linksRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
        return {};
    } catch (e) {
        console.error("Error loading corporate links:", e);
        return null;
    }
}

/**
 * Subscribes to corporate links changes
 */
export function subscribeToCorporateLinks(callback) {
    try {
        const linksRef = ref(db, `/${LINKS_REF}`);
        return onValue(linksRef, (snapshot) => {
            if (snapshot.exists()) {
                callback(snapshot.val());
            } else {
                callback({});
            }
        });
    } catch (e) {
        console.error("Error subscribing to corporate links:", e);
        return () => { };
    }
}

/**
 * Saves or updates a specific corporate link
 */
export async function saveCorporateLink(id, linkData) {
    try {
        const linkRef = ref(db, `/${LINKS_REF}/${id}`);
        await set(linkRef, linkData);
        return true;
    } catch (e) {
        console.error("Error saving corporate link:", e);
        throw e;
    }
}

/**
 * Adds a new corporate link
 */
export async function addCorporateLink(linkData) {
    try {
        const linksRef = ref(db, `/${LINKS_REF}`);
        const newRef = push(linksRef);
        await set(newRef, linkData);
        return newRef.key;
    } catch (e) {
        console.error("Error adding corporate link:", e);
        throw e;
    }
}

/**
 * Deletes a corporate link
 */
export async function deleteCorporateLink(id) {
    try {
        const linkRef = ref(db, `/${LINKS_REF}/${id}`);
        await remove(linkRef);
        return true;
    } catch (e) {
        console.error("Error deleting corporate link:", e);
        throw e;
    }
}
