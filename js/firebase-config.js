import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDxhfmlBpk4fNhAxJvhSiHbRmWSxYu5_-o",
  authDomain: "tk-pembina-seririt.firebaseapp.com",
  projectId: "tk-pembina-seririt",
  storageBucket: "tk-pembina-seririt.firebasestorage.app",
  messagingSenderId: "231296429970",
  appId: "1:231296429970:web:c612ce0332d33d9f1c5b4b",
  measurementId: "G-TQSY7LYESX"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Ganti dengan Cloud Name & Unsigned Upload Preset Cloudinary Anda
export const CLOUDINARY_CLOUD_NAME = "ugwfvvxx";
export const CLOUDINARY_UPLOAD_PRESET = "tk_seririt_upload";
```[cite: 9, 11]

### Langkah Singkat Setelah Edit
1. Klik **Commit changes...** ke branch `main` di repo `LynBuddy/tknpembinakecseririt`[cite: 5, 9].
2. Tunggu *auto-deploy* di Vercel selesai (status **Ready**).
3. Buka `/admin.html`, tekan `Ctrl + Shift + R`, dan cek **Console** (`F12`)[cite: 11].
4. Jika muncul error serupa untuk nama lain (misalnya `CLOUDINARY_UPLOAD_PRESET`), tambahkan juga `export const ...` yang sesuai di `js/firebase-config.js`—atau cek baris 1 `js/admin.js` untuk menyamakan nama *export*-nya[cite: 9, 11].
