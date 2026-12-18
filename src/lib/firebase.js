import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyC4BrTNSkPjNoR-I6GrNv_6kSSw131Ok4I",
  authDomain: "mediconnect-aa54f.firebaseapp.com",
  databaseURL: "https://mediconnect-aa54f-default-rtdb.firebaseio.com",
  projectId: "mediconnect-aa54f",
  storageBucket: "mediconnect-aa54f.firebasestorage.app",
  messagingSenderId: "391596217565",
  appId: "1:391596217565:web:28cee94ea0f456bde9b734",
  measurementId: "G-4KSE9RNQ9E"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);