// Rutas de autenticación
const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { verifyToken } = require('../middleware/auth.middleware');

// Ruta para registro de usuarios
router.post('/register', authController.register);

// Ruta para inicio de sesión
router.post('/login', authController.login);

// Ruta para obtener perfil (protegida)
router.get('/profile', verifyToken, authController.getProfile);

module.exports = router;