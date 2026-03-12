import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Replace with your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyA6Ao2ooo0_MZpzooim1-xmOiKpGS3XSZc",
  authDomain: "finalpracreact.firebaseapp.com",
  projectId: "finalpracreact",
  storageBucket: "finalpracreact.firebasestorage.app",
  messagingSenderId: "1013066849698",
  appId: "1:1013066849698:web:717d32ed848ae59128e6fb"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Firestore database
export const db = getFirestore(app);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

export default app;
