import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDKrWk_GEYt_R03c7KvyOts2SiljRlzEzg",
  authDomain: "devpath-2005.firebaseapp.com",
  projectId: "devpath-2005",
  storageBucket: "devpath-2005.firebasestorage.app",
  messagingSenderId: "979421066861",
  appId: "1:979421066861:web:5501bb1927f64ca745f164",
  measurementId: "G-2RZNYW6JR1",
};

const app = initializeApp(firebaseConfig);

getAnalytics(app);

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account",
});

export default app;