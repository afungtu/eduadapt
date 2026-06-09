import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCc_i9Pe8Yguawpq0rdvaZE4ztNaZJyXNE",
  authDomain: "eduadapt-a8c7e.firebaseapp.com",
  projectId: "eduadapt-a8c7e",
  storageBucket: "eduadapt-a8c7e.firebasestorage.app",
  messagingSenderId: "596144666280",
  appId: "1:596144666280:web:9866f3e4c4d75c5d6d349d"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);