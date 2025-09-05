// Rutas para la API de Dialogflow
const express = require('express');
const router = express.Router();
const dialogflowController = require('../controllers/dialogflowController');

// Ruta para detectar intención
router.post('/detect-intent', dialogflowController.detectIntent);

// Ruta para verificar el estado de la conexión con Dialogflow
router.get('/status', dialogflowController.checkStatus);

module.exports = router;