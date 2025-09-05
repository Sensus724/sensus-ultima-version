// Configuración de Firebase para la base de datos
// IMPORTANTE: Reemplaza estos valores con tus credenciales reales de Firebase
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "sensus-version-pro.firebaseapp.com", // Actualizado al proyecto correcto
  projectId: "sensus-version-pro", // Actualizado al proyecto correcto
  storageBucket: "sensus-version-pro.appspot.com", // Actualizado al proyecto correcto
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);

// Referencias a servicios de Firebase
const auth = firebase.auth();
const db = firebase.firestore();

// Hacer disponible para uso en otros archivos
window.sensusAuth = auth;
window.sensusDB = db;