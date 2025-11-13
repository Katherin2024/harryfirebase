import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
const firebaseConfig = {
  apiKey: "AIzaSyB9Tqkyi4MSk-780dO-PPJSMHMwgt-Xt_c",
  authDomain: "harryfirebase-37b76.firebaseapp.com",
  projectId: "harryfirebase-37b76",
  storageBucket: "harryfirebase-37b76.firebasestorage.app",
  messagingSenderId: "376589289926",
  appId: "1:376589289926:web:7b0ae47407acc34f620ac7"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
export { auth, db };