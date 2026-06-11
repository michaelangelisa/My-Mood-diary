// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB2mCrSSDcrnfl93JiL0fybPt3O1Ap5qII",
  authDomain: "my-mood-diary-e9778.firebaseapp.com",
  projectId: "my-mood-diary-e9778",
  storageBucket: "my-mood-diary-e9778.firebasestorage.app",
  messagingSenderId: "451437959843",
  appId: "1:451437959843:web:1f22ca8b54583a752bfd16",
  measurementId: "G-7TKLXE1960",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export default app;
export const auth = getAuth(app);
export const db = getFirestore(app);
