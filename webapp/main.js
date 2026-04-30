import { auth, db } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import {
  doc, getDoc, updateDoc, collection, query, where, getDocs
} from "firebase/firestore";

const urlParams = new URLSearchParams(window.location.search);
const serialNumber = urlParams.get("sn");

function renderApp(user) {
  if (!user) {
    document.getElementById("app").innerHTML = `
      <div style="max-width:480px;margin:60px auto;font-family:sans-serif;padding:24px;">
        <h1 style="color:#1F4E79;">📱 Device Manager</h1>
        <h3>Login / Register</h3>
        <input id="email" type="email" placeholder="Email" style="width:100%;padding:10px;margin:6px 0;border:1px solid #ccc;border-radius:6px;"><br>
        <input id="password" type="password" placeholder="Password" style="width:100%;padding:10px;margin:6px 0;border:1px solid #ccc;border-radius:6px;"><br>
        <button id="login-btn" style="padding:10px 24px;margin:6px 4px;background:#2E75B6;color:white;border:none;border-radius:6px;cursor:pointer;">Login</button>
        <button id="register-btn" style="padding:10px 24px;margin:6px 4px;background:#1F4E79;color:white;border:none;border-radius:6px;cursor:pointer;">Register</button>
      </div>`;

    document.getElementById("login-btn").onclick = async () => {
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch(e) { alert("Error: " + e.message); }
    };

    document.getElementById("register-btn").onclick = async () => {
      const email = document.getElementById("email").value;
      const password = document.getElementById("password").value;
      try {
        await createUserWithEmailAndPassword(auth, email, password);
      } catch(e) { alert("Error: " + e.message); }
    };

  } else {
    loadDashboard(user);
  }
}

async function loadDashboard(user) {
  // User ke saare devices fetch karo
  const q = query(collection(db, "devices"), where("owner", "==", user.uid));
  const snapshot = await getDocs(q);

  let deviceCards = "";
  snapshot.forEach(d => {
    const data = d.data();
    deviceCards += `
      <div style="border:1px solid #ddd;border-radius:10px;padding:16px;margin:10px 0;background:#f9f9f9;">
        <h3 style="margin:0;color:#1F4E79;">📦 ${data.serial_number}</h3>
        <p style="margin:4px 0;color:#555;">Type: ${data.device_type} | Status: ${data.status}</p>
        <button onclick="controlLED('${data.serial_number}','ON')" 
          style="padding:8px 18px;background:#F0C419;border:none;border-radius:6px;cursor:pointer;margin:4px;">💡 LED ON</button>
        <button onclick="controlLED('${data.serial_number}','OFF')" 
          style="padding:8px 18px;background:#555;color:white;border:none;border-radius:6px;cursor:pointer;margin:4px;">LED OFF</button>
      </div>`;
  });

  // Agar QR scan karke aaya hai toh claim button dikhao
  let claimSection = "";
  if (serialNumber) {
    const deviceRef = doc(db, "devices", serialNumber);
    const deviceSnap = await getDoc(deviceRef);
    if (deviceSnap.exists() && deviceSnap.data().owner === null) {
      claimSection = `
        <div style="border:2px solid #2E75B6;border-radius:10px;padding:16px;margin:10px 0;background:#EBF3FB;">
          <h3 style="color:#1F4E79;">🔗 Device Claim karo</h3>
          <p>Serial: <b>${serialNumber}</b></p>
          <button id="claim-btn" style="padding:10px 24px;background:#27AE60;color:white;border:none;border-radius:6px;cursor:pointer;">✅ Claim Device</button>
        </div>`;
    }
  }

  document.getElementById("app").innerHTML = `
    <div style="max-width:600px;margin:40px auto;font-family:sans-serif;padding:24px;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <h1 style="color:#1F4E79;margin:0;">📱 Device Manager</h1>
        <button onclick="logout()" style="padding:8px 16px;background:#E74C3C;color:white;border:none;border-radius:6px;cursor:pointer;">Logout</button>
      </div>
      <p style="color:#555;">Welcome: ${user.email}</p>
      ${claimSection}
      <h3>Mere Devices:</h3>
      ${deviceCards || '<p style="color:#999;">Koi device nahi — QR scan karo!</p>'}
    </div>`;

  // Claim button
  if (serialNumber) {
    const claimBtn = document.getElementById("claim-btn");
    if (claimBtn) {
      claimBtn.onclick = async () => {
        await updateDoc(doc(db, "devices", serialNumber), {
          status: "registered",
          owner: user.uid
        });
        alert("✅ Device claim ho gaya!");
        loadDashboard(user);
      };
    }
  }
}

// LED Control
window.controlLED = async (serial, state) => {
  await updateDoc(doc(db, "devices", serial), { led: state });
  alert(`💡 LED ${state} command bheja!`);
};

// Logout
window.logout = () => signOut(auth);

// Auth state
onAuthStateChanged(auth, renderApp);