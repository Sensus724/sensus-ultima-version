const admin = require('firebase-admin');
const dotenv = require('dotenv');

dotenv.config();

// Importar modelos
const User = require('../models/user.model');
const Evaluation = require('../models/evaluation.model');

// Verificar si ya está inicializado para evitar múltiples instancias
if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID || 'sensus-app',
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n')
      }),
      databaseURL: process.env.FIREBASE_DATABASE_URL
    });
    console.log('Firebase Admin inicializado correctamente');
  } catch (error) {
    console.error('Error al inicializar Firebase Admin:', error);
  }
}

// Exportar las instancias de Firebase
const db = admin.firestore();
const auth = admin.auth();

// Colecciones de Firestore
const usersCollection = db.collection('users');
const evaluationsCollection = db.collection('evaluations');

// Funciones para manejar usuarios
const userService = {
  async createUser(userData) {
    const user = new User(null, userData);
    const docRef = await usersCollection.add(user.toFirestore());
    return { ...user, id: docRef.id };
  },

  async getUserById(userId) {
    const doc = await usersCollection.doc(userId).get();
    if (!doc.exists) return null;
    return User.fromFirestore(doc);
  },

  async getUserByEmail(email) {
    const snapshot = await usersCollection.where('email', '==', email).limit(1).get();
    if (snapshot.empty) return null;
    return User.fromFirestore(snapshot.docs[0]);
  },

  async updateUser(userId, userData) {
    await usersCollection.doc(userId).update(userData);
    const updatedDoc = await usersCollection.doc(userId).get();
    return User.fromFirestore(updatedDoc);
  },

  async deleteUser(userId) {
    await usersCollection.doc(userId).delete();
    return { id: userId, deleted: true };
  }
};

// Funciones para manejar evaluaciones
const evaluationService = {
  async createEvaluation(evaluationData) {
    const evaluation = new Evaluation(null, evaluationData);
    const docRef = await evaluationsCollection.add(evaluation.toFirestore());
    return { ...evaluation, id: docRef.id };
  },

  async getEvaluationById(evaluationId) {
    const doc = await evaluationsCollection.doc(evaluationId).get();
    if (!doc.exists) return null;
    return Evaluation.fromFirestore(doc);
  },

  async getEvaluationsByUserId(userId) {
    const snapshot = await evaluationsCollection.where('userId', '==', userId).orderBy('date', 'desc').get();
    return snapshot.docs.map(doc => Evaluation.fromFirestore(doc));
  },

  async getEvaluationsByType(testType) {
    const snapshot = await evaluationsCollection.where('testType', '==', testType).orderBy('date', 'desc').get();
    return snapshot.docs.map(doc => Evaluation.fromFirestore(doc));
  },

  async updateEvaluation(evaluationId, evaluationData) {
    await evaluationsCollection.doc(evaluationId).update(evaluationData);
    const updatedDoc = await evaluationsCollection.doc(evaluationId).get();
    return Evaluation.fromFirestore(updatedDoc);
  },

  async deleteEvaluation(evaluationId) {
    await evaluationsCollection.doc(evaluationId).delete();
    return { id: evaluationId, deleted: true };
  }
};

module.exports = { 
  db, 
  auth, 
  admin,
  userService, 
  evaluationService 
};