// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDxhfmlBpk4fNhAxJvhSiHbRmWSxYu5_-o",
  authDomain: "tk-pembina-seririt.firebaseapp.com",
  projectId: "tk-pembina-seririt",
  storageBucket: "tk-pembina-seririt.firebasestorage.app",
  messagingSenderId: "231296429970",
  appId: "1:231296429970:web:c612ce0332d33d9f1c5b4b",
  measurementId: "G-TQSY7LYESX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// KONFIGURASI CLOUDINARY GRATIS (Ganti sesuai akun Cloudinary Anda)
export const CLOUDINARY_CLOUD_NAME = "ugwfvvxx";
export const CLOUDINARY_UPLOAD_PRESET = "tk_seririt_upload";