// Controlador para la autenticación
const { auth, db } = require('../config/firebase.config');
const jwt = require('jsonwebtoken');

// Controlador de autenticación
const authController = {
  // Registro de usuario
  async register(req, res) {
    try {
      const { email, password, name } = req.body;
      
      if (!email || !password || !name) {
        return res.status(400).json({ 
          success: false, 
          message: 'Todos los campos son obligatorios' 
        });
      }
      
      // Crear usuario en Firebase Auth
      const userRecord = await auth.createUser({
        email,
        password,
        displayName: name,
      });
      
      // Crear documento de usuario en Firestore
      await db.collection('users').doc(userRecord.uid).set({
        uid: userRecord.uid,
        email,
        name,
        role: 'user',
        createdAt: new Date(),
      });
      
      // Generar token JWT
      const token = jwt.sign(
        { uid: userRecord.uid, email, role: 'user' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );
      
      return res.status(201).json({
        success: true,
        message: 'Usuario registrado correctamente',
        user: {
          uid: userRecord.uid,
          email,
          name,
          role: 'user',
        },
        token,
      });
    } catch (error) {
      console.error('Error en registro:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al registrar usuario',
        error: error.message,
      });
    }
  },
  
  // Inicio de sesión
  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email y contraseña son obligatorios' 
        });
      }
      
      // Verificar credenciales con Firebase Auth
      const signInResult = await auth.getUserByEmail(email);
      
      // Obtener datos del usuario desde Firestore
      const userDoc = await db.collection('users').doc(signInResult.uid).get();
      
      if (!userDoc.exists) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }
      
      const userData = userDoc.data();
      
      // Generar token JWT
      const token = jwt.sign(
        { uid: signInResult.uid, email, role: userData.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
      );
      
      return res.status(200).json({
        success: true,
        message: 'Inicio de sesión exitoso',
        user: {
          uid: signInResult.uid,
          email,
          name: userData.name,
          role: userData.role,
        },
        token,
      });
    } catch (error) {
      console.error('Error en login:', error);
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas',
        error: error.message,
      });
    }
  },
  
  // Obtener perfil de usuario
  async getProfile(req, res) {
    try {
      const { uid } = req.user; // Obtenido del middleware de autenticación
      
      // Obtener datos del usuario desde Firestore
      const userDoc = await db.collection('users').doc(uid).get();
      
      if (!userDoc.exists) {
        return res.status(404).json({
          success: false,
          message: 'Usuario no encontrado',
        });
      }
      
      const userData = userDoc.data();
      
      return res.status(200).json({
        success: true,
        user: {
          uid,
          email: userData.email,
          name: userData.name,
          role: userData.role,
        },
      });
    } catch (error) {
      console.error('Error al obtener perfil:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener perfil de usuario',
        error: error.message,
      });
    }
  },
};

module.exports = authController;