// Servidor Express para Sensus Backend como Firebase Function
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const functions = require('firebase-functions');

// Cargar variables de entorno
dotenv.config();

// Inicializar la aplicación Express
const app = express();

// Middleware
app.use(cors()); // Habilitar CORS para todas las rutas
app.use(helmet()); // Seguridad básica para Express
app.use(morgan('dev')); // Logging de solicitudes HTTP
app.use(express.json()); // Parsear solicitudes con JSON
app.use(express.urlencoded({ extended: true })); // Parsear solicitudes con formularios

// Importar rutas
const authRoutes = require('./routes/auth.routes');
const evaluationRoutes = require('./routes/evaluation.routes');
const testResultRoutes = require('./routes/test-result.routes');
const dialogflowRoutes = require('./routes/dialogflowRoutes');

// Usar rutas
app.use('/api/auth', authRoutes);
app.use('/api/evaluations', evaluationRoutes);
app.use('/api/test-results', testResultRoutes);
app.use('/api/dialogflow', dialogflowRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'Bienvenido a la API de Sensus' });
});

// Exportar la API como una función de Firebase
exports.api = functions.https.onRequest(app);

// Para desarrollo local
if (process.env.NODE_ENV === 'development') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
  });
}

module.exports = app; // Para pruebas