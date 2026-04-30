import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDt1d8AA7GcaT56v_H7vM0EgUMxPyqESHo",
  authDomain: "esp32-device-manager.firebaseapp.com",
  projectId: "esp32-device-manager",
  storageBucket: "esp32-device-manager.firebasestorage.app",
  messagingSenderId: "54128165424",
  appId: "1:54128165424:web:57a55c662488b2bbe5a3f5"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);