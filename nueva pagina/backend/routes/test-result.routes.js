/**
 * Rutas para manejar los resultados de los tests
 */

const express = require('express');
const router = express.Router();
const testResultController = require('../controllers/test-result.controller');
const { verifyToken, checkRole } = require('../middleware/auth.middleware');

// Ruta para guardar un nuevo resultado de test
router.post('/', verifyToken, testResultController.saveTestResult);

// Ruta para obtener los resultados de tests de un usuario
router.get('/user/:userId', verifyToken, testResultController.getUserTestResults);

// Ruta para obtener un resultado de test específico
router.get('/:id', verifyToken, testResultController.getTestResult);

// Ruta para obtener estadísticas de tests para un usuario
router.get('/stats/user/:userId', verifyToken, testResultController.getUserTestStats);

module.exports = router;