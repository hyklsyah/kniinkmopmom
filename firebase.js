// firebase.js — DIPERBARUI untuk mengekspor query dan limitToLast

// Core Firebase (App) & Realtime Database (modular v10)
// MENAMBAHKAN query dan limitToLast DI SINI
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.3/firebase-app.js";
import { getDatabase, ref, set, onValue, push, query, limitToLast } from "https://www.gstatic.com/firebasejs/10.12.3/firebase-database.js";

// ... (Konfigurasi dan inisialisasi lainnya tetap sama) ...
const firebaseConfig = {
  apiKey: "AIzaSyC0GKL--K2H1vQun5o86uubuq5bE5rbws0",
  authDomain: "webserver-1432a.firebaseapp.com",
  databaseURL: "https://webserver-1432a-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "webserver-1432a",
  storageBucket: "webserver-1432a.firebasestorage.app",
  messagingSenderId: "428220064671",
  appId: "1:428220064671:web:1f7b33f3f4ef8f367253aa",
  measurementId: "G-DFB0XN5GV6"
};
const app = initializeApp(firebaseConfig);
const db  = getDatabase(app);

// ===============================
// Utilitas/fitur yang tetap dipakai
// ===============================

// Inisialisasi node 'monitoring' bila kosong (opsional untuk dev)
async function initializeMonitoringDatabase() {
  try {
    const monitoringRef = ref(db, 'monitoring');
    onValue(monitoringRef, (snapshot) => {
      if (!snapshot.exists()) {
        const defaultData = {
          'init-2024': {
            suhu: 25.0,
            phAir: 7.0,
            kadarNutrisi: 1200,
            statusSistem: "normal",
            timestamp: new Date().toISOString()
          }
        };
        set(monitoringRef, defaultData)
          .then(() => console.log("Database monitoring diinisialisasi."))
          .catch((error) => console.error("Error inisialisasi DB:", error));
      } else {
        console.log("Database monitoring sudah ada.");
      }
    }, { onlyOnce: true });
  } catch (error) {
    console.error("Error inisialisasi database:", error);
  }
}

// Tambah data sensor (opsional untuk dev/simulasi)
function addSensorData(suhu, phAir, kadarNutrisi, statusSistem) {
  try {
    const monitoringRef = ref(db, 'monitoring');
    const newDataRef = push(monitoringRef);
    const sensorData = {
      suhu, phAir, kadarNutrisi, statusSistem,
      timestamp: new Date().toISOString()
    };
    set(newDataRef, sensorData)
      .then(() => console.log("Data sensor ditambahkan:", sensorData))
      .catch((error) => console.error("Error add data:", error));
  } catch (error) {
    console.error("Error addSensorData:", error);
  }
}

// Simulasi data otomatis setiap 5 detik (opsional untuk dev)
function startAutoSimulation() {
  setInterval(() => {
    const suhu = 25 + (Math.random() - 0.5) * 2;
    const phAir = 7.0 + (Math.random() - 0.5) * 0.5;
    const kadarNutrisi = 1200 + (Math.random() - 0.5) * 200;
    const status = (phAir < 6.5 || phAir > 7.5 || suhu > 28) ? "warning" : "normal";
    addSensorData(suhu, phAir, kadarNutrisi, status);
  }, 5000);
}

// Listener realtime untuk update elemen dashboard (Telah diperbaiki menggunakan query)
function startRealtimeListener() {
  try {
    const monitoringRef = ref(db, 'monitoring');
    // MENGGUNAKAN QUERY UNTUK STABILITAS
    const latestDataQuery = query(monitoringRef, limitToLast(1)); 

    onValue(latestDataQuery, (snapshot) => {
      const data = snapshot.val();
      if (!data) return console.log("Tidak ada data di Firebase.");

      const entries = Object.values(data);
      // latest = entries[entries.length - 1]; <-- Ganti ke entries[0]
      const latest = entries[0];
      
      const suhuEl = document.getElementById('suhu');
      const phEl   = document.getElementById('ph-air');
      const tdsEl  = document.getElementById('tds');

      if (suhuEl) suhuEl.textContent = Number(latest.suhu).toFixed(1);
      if (phEl)   phEl.textContent   = Number(latest.phAir).toFixed(1);
      if (tdsEl)  tdsEl.textContent  = Math.round(Number(latest.kadarNutrisi));

      // perbarui status
      const status = String(latest.statusSistem || 'normal');
      const statusEls = [
        document.getElementById('status-suhu'),
        document.getElementById('status-ph'),
        document.getElementById('status-tds'),
      ];
      statusEls.forEach((el) => {
        if (!el) return;
        el.textContent = status.charAt(0).toUpperCase() + status.slice(1);
        el.className = `status ${status}`;
      });

      const connEl = document.getElementById('conn');
      if (connEl) connEl.textContent = 'Terhubung ke Firebase';
    });
  } catch (error) {
    console.error("Error listener realtime:", error);
  }
}

export {
  app, db,
  // Ekspor fungsi dasar Firebase
  ref, set, onValue, push, query, limitToLast, // TAMBAHKAN query dan limitToLast
  initializeMonitoringDatabase,
  addSensorData,
  startAutoSimulation,
  startRealtimeListener
};