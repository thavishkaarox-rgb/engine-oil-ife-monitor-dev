import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
apiKey: "AIzaSyC9nQYjXYfWKGeRT3f_Y7DNYVVcArHiBpQ",
  authDomain: "engine-oil-life-monitor-dev.firebaseapp.com",
  databaseURL: "https://engine-oil-life-monitor-dev-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "engine-oil-life-monitor-dev",
  storageBucket: "engine-oil-life-monitor-dev.firebasestorage.app",
  messagingSenderId: "830278900164",
  appId: "1:830278900164:web:0a3b8dfcad985002506c91",
  measurementId: "G-K438YVT2J4"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app);
