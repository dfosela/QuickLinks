/// <reference types="astro/client" />

interface Window {
    firebaseDB: import("firebase/database").Database;
    authStore: any; // Type according to actual store if known
    adminWidgets: any;
    backgroundImagesHelper: any;
    corporateLinksHelper: any;
}
