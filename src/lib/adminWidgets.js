/**
 * GeniovaLink - Firebase Admin Widgets Helper
 * Separate module to handle Firebase operations for admin widgets
 */

import { ref, get, set, onValue } from 'firebase/database';
import { db } from '../lib/firebase.js';

export async function loadAdminWidgets() {
    try {
        const adminWidgetsRef = ref(db, 'admin_widgets');
        const snapshot = await get(adminWidgetsRef);
        if (snapshot.exists()) {
            return snapshot.val();
        }
        return null;
    } catch (e) {
        return null;
    }
}

export async function saveAdminWidgets(widgetData) {
    try {
        const adminWidgetsRef = ref(db, 'admin_widgets');
        await set(adminWidgetsRef, widgetData);
        return true;
    } catch (e) {
        return false;
    }
}

export function subscribeToAdminWidgets(callback) {
    try {
        const adminWidgetsRef = ref(db, 'admin_widgets');
        return onValue(adminWidgetsRef, (snapshot) => {
            if (snapshot.exists()) {
                callback(snapshot.val());
            }
        });
    } catch (e) {
        return null;
    }
}
