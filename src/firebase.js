import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC2UGMWPKO7dkii7Kd64u3jiXppUIS3FEg",
  authDomain: "nebo-120d3.firebaseapp.com",
  projectId: "nebo-120d3",
  storageBucket: "nebo-120d3.firebasestorage.app",
  messagingSenderId: "64266706492",
  appId: "1:64266706492:web:8c2d367d2104d6de77ad39"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);