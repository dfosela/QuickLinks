/**
 * GeniovaLink - Background Images Helper
 * Handles loading background image paths from Firebase
 */

import { ref, get, set } from 'firebase/database';
import { db } from '../lib/firebase.js';

export async function loadBackgroundImages() {
    try {
        const imagesRef = ref(db, 'images');
        const snapshot = await get(imagesRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
        return null;
    } catch (e) {
        console.error("Error fetching background images:", e);
        return null;
    }
}

export async function saveBackgroundImages(images) {
    try {
        const imagesRef = ref(db, 'images');
        await set(imagesRef, images);
        return true;
    } catch (e) {
        console.error("Error saving background images:", e);
        return false;
    }
}

export function getRandomImage(images) {
    if (!images || !Array.isArray(images) || images.length === 0) {
        return '/images/default.jpg'; // fallback
    }
    const randomIndex = Math.floor(Math.random() * images.length);
    return images[randomIndex];
}
