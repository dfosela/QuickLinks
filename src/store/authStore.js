import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut } from 'firebase/auth';
import { ref, get, child, set, update } from 'firebase/database';
import { auth, db, microsoftProvider } from '../lib/firebase';

// Auth State Singleton
class AuthStore extends EventTarget {
    constructor() {
        super();
        this.user = null;
        this.isAdmin = false;
        this.isLoading = true;
        this.init();
    }

    init() {
        onAuthStateChanged(auth, async (currentUser) => {
            this.user = currentUser;

            if (currentUser) {
                try {
                    // Check if user exists in database
                    const userRef = ref(db, `users/${currentUser.uid}`);
                    const userSnapshot = await get(userRef);

                    if (!userSnapshot.exists()) {
                        // User doesn't exist, create new entry
                        console.log('New user detected, creating database entry...');
                        await set(userRef, {
                            email: currentUser.email,
                            displayName: currentUser.displayName || currentUser.email,
                            admin: false,
                            createdAt: new Date().toISOString(),
                            lastLogin: new Date().toISOString()
                        });
                        this.isAdmin = false;
                        console.log('User created successfully');
                    } else {
                        // User exists, check admin status
                        const adminSnapshot = await get(child(userRef, 'admin'));
                        this.isAdmin = adminSnapshot.exists() && adminSnapshot.val() === true;

                        // Update last login
                        await update(userRef, { lastLogin: new Date().toISOString() });
                    }
                } catch (error) {
                    console.error('Error managing user in database:', error);
                    this.isAdmin = false;
                }
            } else {
                this.isAdmin = false;
            }

            this.isLoading = false;
            this.dispatchEvent(new CustomEvent('auth-change', {
                detail: { user: this.user, isAdmin: this.isAdmin, isLoading: this.isLoading }
            }));
        });
    }

    async signIn() {
        try {
            await signInWithPopup(auth, microsoftProvider);
        } catch (error) {
            console.error('Login failed:', error);
            alert('Error al iniciar sesión. Por favor intenta de nuevo.');
        }
    }

    async signOut() {
        try {
            await firebaseSignOut(auth);
        } catch (error) {
            console.error('Logout failed:', error);
        }
    }

    getState() {
        return { user: this.user, isAdmin: this.isAdmin, isLoading: this.isLoading };
    }
}

export const authStore = new AuthStore();
