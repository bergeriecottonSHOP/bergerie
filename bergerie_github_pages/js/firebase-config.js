/* =======================================================================
   FIREBASE-CONFIG.JS — Credenciales de tu proyecto de Firebase e
   inicialización. No necesitas tocar este archivo salvo que crees un
   proyecto nuevo de Firebase y tengas que reemplazar estos valores.
   ======================================================================= */

const firebaseConfig = {
  apiKey: "AIzaSyCljDU8zTMgjTM_VCCmtmvfxpG-GzqM9qw",
  authDomain: "bergerie-comments-bf5e1.firebaseapp.com",
  projectId: "bergerie-comments-bf5e1",
  storageBucket: "bergerie-comments-bf5e1.firebasestorage.app",
  messagingSenderId: "48570768015",
  appId: "1:48570768015:web:237ebfd4a1afc8c8866efa",
  measurementId: "G-V792XYL7WP"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();