import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyAmiJiBOMUKRMq7t6tQ4G2xcP84lrePt_0",
    authDomain: "vaishnavi-software.firebaseapp.com",
    projectId: "vaishnavi-software",
    storageBucket: "vaishnavi-software.firebasestorage.app",
    messagingSenderId: "415371118708",
    appId: "1:415371118708:web:62439945c6ac4d40e2a921",
    measurementId: "G-NNVPN6JYP0"
};

// Initialize Firebase only if config is present (Client-side safe)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
