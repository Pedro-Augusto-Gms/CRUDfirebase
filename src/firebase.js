import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Cole aqui as configs do seu projeto Firebase (console.firebase.google.com)
// Projeto → Configurações → Seus apps → SDK config
const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "pedroraul-c6a08.firebaseapp.com",
  projectId: "pedroraul-c6a08",
  storageBucket: "pedroraul-c6a08.appspot.com",
  messagingSenderId: "SEU_MESSAGING_SENDER_ID",
  appId: "SEU_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);