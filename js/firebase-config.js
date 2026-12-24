import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDxhfmlBpk4fNhAxJvhSiHbRmWSxYu5_-o" ,
  authDomain: "tk-pembina-seririt.firebaseapp.com" ,
  projectId: "tk-pembina-seririt",
  storageBucket: "tk-pembina-seririt.firebasestorage.app",
  messagingSenderId: "231296429970" 
  appId: "1:231296429970:web:c612ce0332d33d9f1c5b4b" ,
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
  useFetchStreams: false,
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

export const CLOUDINARY_CLOUD_NAME = "ugwfvvxx";
export const CLOUDINARY_UPLOAD_PRESET = "tk_seririt_upload";
