// Rutas para las evaluaciones
const express = require('express');
const router = express.Router();
const evaluationController = require('../controllers/evaluation.controller');
const { verifyToken, checkRole } = require('../middleware/auth.middleware');

// Rutas públicas
router.get('/public', evaluationController.getAllEvaluations);
router.get('/public/:id', evaluationController.getEvaluationById);
router.get('/public/type/:type', evaluationController.getEvaluationsByType);

// Rutas protegidas (requieren autenticación)
router.use(verifyToken);

// Rutas para usuarios autenticados
router.get('/', evaluationController.getAllEvaluations);
router.get('/me', evaluationController.getEvaluationsByUser);
router.get('/:id', evaluationController.getEvaluationById);
router.post('/', evaluationController.createEvaluation);
router.put('/:id', evaluationController.updateEvaluation);
router.delete('/:id', evaluationController.deleteEvaluation);

// Rutas para administradores
router.get('/user/:userId', checkRole(['admin']), evaluationController.getEvaluationsByUser);

module.exports = router;