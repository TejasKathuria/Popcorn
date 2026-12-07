import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBo9-oanoPqpFpOCItnoXLwoDtrNjYW1yM',
  authDomain: 'popcorn-app-login.firebaseapp.com',
  projectId: 'popcorn-app-login',
  storageBucket: 'popcorn-app-login.firebasestorage.app',
  messagingSenderId: '494536764387',
  appId: '1:494536764387:web:fdbfd88900683b86ed0ed6',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
