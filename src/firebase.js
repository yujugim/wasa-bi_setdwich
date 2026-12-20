// src/firebase.js
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDP4ozhqPQah09NGdezJ9AcR5-n5u6IcUs",
  authDomain: "setdwi-4d4e9.firebaseapp.com",
  projectId: "setdwi-4d4e9",
  storageBucket: "setdwi-4d4e9.firebasestorage.app",
  messagingSenderId: "773801585989",
  appId: "1:773801585989:web:2ea1aeae1f2b529985222c",
  measurementId: "G-MSF4K4X4R6"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const analytics = getAnalytics(app);
const googleProvider = new GoogleAuthProvider();

export { 
  auth, 
  db, 
  analytics, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  googleProvider,
  signInWithPopup 
};