// PROJECT: GHOST PROTOCOL (V12) - AUTHENTICATION BRIDGE
// PURPOSE: FIREBASE INITIALIZATION & HWID BINDING

// Note: Using the Modular SDK (v9+) approach for Manifest V3 compatibility
import { initializeApp } from "./libs/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged } from "./libs/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc } from "./libs/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAs-ExampleKey_KeepThisPrivate",
  authDomain: "ghost-protocol-v12.firebaseapp.com",
  projectId: "ghost-protocol-v12",
  storageBucket: "ghost-protocol-v12.appspot.com",
  messagingSenderID: "1045239120485",
  appId: "1:1045239120485:web:a9b2c8d7e6f5g4h3i2j1k"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- HWID GENERATION (SHA-256) ---
async function generateHWID() {
  const navigatorInfo = navigator.userAgent + navigator.hardwareConcurrency + screen.colorDepth;
  const encoder = new TextEncoder();
  const data = encoder.encode(navigatorInfo);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export { auth, db, generateHWID, signInWithEmailAndPassword, onAuthStateChanged, doc, getDoc, setDoc };