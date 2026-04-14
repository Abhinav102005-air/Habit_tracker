import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAV6mgmyG1RK1gDCXgZFUZCpl3TkyOputU",
  authDomain: "habit-tracker-y10.firebaseapp.com",
  projectId: "habit-tracker-y10",
  storageBucket: "habit-tracker-y10.firebasestorage.app",
  messagingSenderId: "897530502547",
  appId: "1:897530502547:web:2eb4bd2aeda1b8f566dc66",
  measurementId: "G-9TQL51TFDR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
