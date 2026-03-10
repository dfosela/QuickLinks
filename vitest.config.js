import { defineConfig } from 'vitest/config';

export default defineConfig({
    define: {
        // Stub import.meta.env for all test files
        'import.meta.env.PUBLIC_FIREBASE_API_KEY': JSON.stringify('test-key'),
        'import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN': JSON.stringify('test.firebaseapp.com'),
        'import.meta.env.PUBLIC_FIREBASE_DATABASE_URL': JSON.stringify('https://test.firebaseio.com'),
        'import.meta.env.PUBLIC_FIREBASE_PROJECT_ID': JSON.stringify('test-project'),
        'import.meta.env.PUBLIC_FIREBASE_STORAGE_BUCKET': JSON.stringify('test.appspot.com'),
        'import.meta.env.PUBLIC_FIREBASE_MESSAGING_SENDER_ID': JSON.stringify('123456'),
        'import.meta.env.PUBLIC_FIREBASE_APP_ID': JSON.stringify('1:123:web:abc'),
    },
    test: {
        environment: 'jsdom',
        globals: true,
        setupFiles: ['./test/setup.js'],
        include: ['test/**/*.test.js'],
    },
});
