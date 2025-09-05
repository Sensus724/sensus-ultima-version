// Configuración de Firebase para Sensus

// Configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBQZNuNSbHMHxQ1gF6C0iTCRWVs5Zx4Xeg",
  authDomain: "sensus-app.firebaseapp.com",
  projectId: "sensus-app",
  storageBucket: "sensus-app.appspot.com",
  messagingSenderId: "1023052665378",
  appId: "1:1023052665378:web:3f5d8f5a9c9b5f5e5f5e5f",
  measurementId: "G-MEASUREMENT_ID"
};

// Inicializar Firebase
if (typeof firebase !== 'undefined') {
  // Inicializar Firebase solo si no está ya inicializado
  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }
  
  // Exportar servicios de Firebase para uso en otros archivos
  window.sensusAuth = firebase.auth();
  window.sensusDB = firebase.firestore();
  window.sensusStorage = firebase.storage();
  
  console.log('Firebase inicializado correctamente');
} else {
  console.error('Firebase SDK no está disponible. Asegúrate de incluir los scripts de Firebase.');
}

// Configuración global de la aplicación
const appConfig = {
  appName: 'Sensus',
  version: '1.0.0',
  apiBaseUrl: 'https://api.sensus-app.com',
  enableAnalytics: true,
  debugMode: false
};

// Exportar configuración global
window.appConfig = appConfig;