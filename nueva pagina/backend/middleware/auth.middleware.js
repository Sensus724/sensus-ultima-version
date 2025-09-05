// Middleware de autenticación
const jwt = require('jsonwebtoken');
const { auth } = require('../config/firebase.config');

// Middleware para verificar token JWT
const verifyToken = async (req, res, next) => {
  try {
    // Obtener el token del header de autorización
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No se proporcionó token de autenticación',
      });
    }
    
    const token = authHeader.split(' ')[1];
    
    // Verificar el token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verificar que el usuario existe en Firebase
    try {
      await auth.getUser(decoded.uid);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Usuario no válido',
      });
    }
    
    // Agregar información del usuario al objeto request
    req.user = decoded;
    
    next();
  } catch (error) {
    console.error('Error en verificación de token:', error);
    return res.status(401).json({
      success: false,
      message: 'Token inválido o expirado',
      error: error.message,
    });
  }
};

// Middleware para verificar roles
const checkRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'No autenticado',
      });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'No autorizado para acceder a este recurso',
      });
    }
    
    next();
  };
};

module.exports = {
  verifyToken,
  checkRole,
};