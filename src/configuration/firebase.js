import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAD_F_8cQBlozVyCic2sC5j1RINJmWbTu4",
  authDomain: "trackmyride-fcbf2.firebaseapp.com",
  projectId: "trackmyride-fcbf2",
  storageBucket: "trackmyride-fcbf2.firebasestorage.app",
  messagingSenderId: "559062232032",
  appId: "1:559062232032:android:02b17077c7ab30c2d09985"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);