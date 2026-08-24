import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDMk2ZhN0DhWvANIclp5hsekFbAWSq6QF0",
  authDomain: "namarhan-d69ac.firebaseapp.com",
  projectId: "namarhan-d69ac",
  storageBucket: "namarhan-d69ac.firebasestorage.app",
  messagingSenderId: "131517551433",
  appId: "1:131517551433:web:077f82029967e8a67d8098",
  measurementId: "G-HP5L6ZDGC4"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);