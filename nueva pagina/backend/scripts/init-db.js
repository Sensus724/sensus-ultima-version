/**
 * Script de inicialización de la base de datos
 * Este script configura las colecciones y reglas de seguridad en Firestore
 */

const { db, admin } = require('../config/firebase.config');

// Función principal de inicialización
async function initializeDatabase() {
  try {
    console.log('Iniciando configuración de la base de datos...');
    
    // Crear colecciones si no existen
    await createCollectionsIfNotExist();
    
    // Configurar reglas de seguridad
    await setupSecurityRules();
    
    console.log('Base de datos inicializada correctamente.');
  } catch (error) {
    console.error('Error al inicializar la base de datos:', error);
  }
}

// Crear colecciones si no existen
async function createCollectionsIfNotExist() {
  console.log('Verificando colecciones...');
  
  // Verificar colección de usuarios
  const usersCollection = db.collection('users');
  const usersSnapshot = await usersCollection.limit(1).get();
  
  if (usersSnapshot.empty) {
    console.log('Creando colección de usuarios...');
    // Crear un documento inicial para la colección de usuarios
    await usersCollection.doc('admin').set({
      email: 'admin@sensus.com',
      displayName: 'Administrador',
      role: 'admin',
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      lastLogin: admin.firestore.FieldValue.serverTimestamp(),
      profile: {
        age: null,
        gender: null,
        location: null,
        occupation: 'Administrador'
      }
    });
    console.log('Colección de usuarios creada.');
  } else {
    console.log('La colección de usuarios ya existe.');
  }
  
  // Verificar colección de evaluaciones
  const evaluationsCollection = db.collection('evaluations');
  const evaluationsSnapshot = await evaluationsCollection.limit(1).get();
  
  if (evaluationsSnapshot.empty) {
    console.log('Creando colección de evaluaciones...');
    // Crear un documento inicial para la colección de evaluaciones
    await evaluationsCollection.doc('sample').set({
      userId: 'admin',
      testType: 'hamilton',
      testName: 'Test de Hamilton',
      date: admin.firestore.FieldValue.serverTimestamp(),
      answers: {
        q1: 1,
        q2: 0,
        q3: 1,
        q4: 0,
        q5: 1
      },
      score: 3,
      interpretation: 'Ansiedad leve o mínima.',
      recommendations: [
        'Mantén hábitos saludables de sueño y alimentación.',
        'Practica técnicas de relajación como la respiración profunda.'
      ],
      activities: [
        'Haz una caminata de 20 minutos al aire libre cada día.',
        'Dedica 5 minutos diarios a ejercicios de respiración consciente.'
      ],
      category: 'general'
    });
    console.log('Colección de evaluaciones creada.');
  } else {
    console.log('La colección de evaluaciones ya existe.');
  }
}

// Configurar reglas de seguridad
async function setupSecurityRules() {
  console.log('Configurando reglas de seguridad...');
  
  // Nota: La configuración de reglas de seguridad se hace normalmente a través del
  // archivo firestore.rules y se despliega con Firebase CLI.
  // Aquí solo mostramos un ejemplo de cómo serían las reglas.
  
  const rules = `
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      // Reglas para la colección de usuarios
      match /users/{userId} {
        // Solo el propio usuario puede leer y escribir su perfil
        allow read, write: if request.auth != null && request.auth.uid == userId;
        // Los administradores pueden leer todos los perfiles
        allow read: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      }
      
      // Reglas para la colección de evaluaciones
      match /evaluations/{evaluationId} {
        // Los usuarios pueden leer y escribir sus propias evaluaciones
        allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
        // Los administradores pueden leer todas las evaluaciones
        allow read: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
      }
    }
  }
  `;
  
  console.log('Reglas de seguridad que se deberían configurar:');
  console.log(rules);
  console.log('Para aplicar estas reglas, utiliza Firebase CLI con el comando: firebase deploy --only firestore:rules');
}

// Ejecutar el script si se llama directamente
if (require.main === module) {
  initializeDatabase()
    .then(() => {
      console.log('Script de inicialización completado.');
      process.exit(0);
    })
    .catch(error => {
      console.error('Error en el script de inicialización:', error);
      process.exit(1);
    });
} else {
  // Exportar la función para uso en otros scripts
  module.exports = { initializeDatabase };
}