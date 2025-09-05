/**
 * Controlador para manejar los resultados de los tests
 */

const { evaluationService } = require('../config/firebase.config');
const { Evaluation } = require('../models/evaluation.model');

/**
 * Controlador para los resultados de tests
 */
const testResultController = {
  /**
   * Guardar un nuevo resultado de test
   * @param {Request} req - Objeto de solicitud Express
   * @param {Response} res - Objeto de respuesta Express
   */
  async saveTestResult(req, res) {
    try {
      const { userId, testType, testName, answers, score, interpretation, recommendations, activities, category } = req.body;
      
      // Validar datos requeridos
      if (!userId || !testType || !testName || !answers || score === undefined) {
        return res.status(400).json({ 
          success: false, 
          message: 'Faltan datos requeridos para guardar el resultado del test' 
        });
      }
      
      // Crear objeto de evaluación
      const evaluation = {
        userId,
        testType,
        testName,
        date: new Date(),
        answers,
        score,
        interpretation: interpretation || '',
        recommendations: recommendations || [],
        activities: activities || [],
        category: category || 'general'
      };
      
      // Si no se proporciona interpretación o recomendaciones, intentar generarlas
      if (!interpretation || !recommendations || !activities) {
        const result = Evaluation.getInterpretationAndRecommendations(testType, score);
        evaluation.interpretation = interpretation || result.interpretation;
        evaluation.recommendations = recommendations || result.recommendations;
        evaluation.activities = activities || result.activities;
      }
      
      // Guardar en la base de datos
      const savedEvaluation = await evaluationService.createEvaluation(evaluation);
      
      res.status(201).json({
        success: true,
        message: 'Resultado del test guardado correctamente',
        data: savedEvaluation
      });
    } catch (error) {
      console.error('Error al guardar resultado del test:', error);
      res.status(500).json({
        success: false,
        message: 'Error al guardar el resultado del test',
        error: error.message
      });
    }
  },
  
  /**
   * Obtener los resultados de tests de un usuario
   * @param {Request} req - Objeto de solicitud Express
   * @param {Response} res - Objeto de respuesta Express
   */
  async getUserTestResults(req, res) {
    try {
      const { userId } = req.params;
      
      // Validar que el usuario solicitado sea el mismo que está autenticado o sea admin
      if (req.user.uid !== userId && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'No tienes permiso para acceder a estos resultados'
        });
      }
      
      // Obtener evaluaciones del usuario
      const evaluations = await evaluationService.getEvaluationsByUserId(userId);
      
      res.status(200).json({
        success: true,
        data: evaluations
      });
    } catch (error) {
      console.error('Error al obtener resultados de tests del usuario:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener los resultados de tests',
        error: error.message
      });
    }
  },
  
  /**
   * Obtener un resultado de test específico
   * @param {Request} req - Objeto de solicitud Express
   * @param {Response} res - Objeto de respuesta Express
   */
  async getTestResult(req, res) {
    try {
      const { id } = req.params;
      
      // Obtener la evaluación
      const evaluation = await evaluationService.getEvaluationById(id);
      
      if (!evaluation) {
        return res.status(404).json({
          success: false,
          message: 'Resultado de test no encontrado'
        });
      }
      
      // Validar que el usuario solicitado sea el mismo que está autenticado o sea admin
      if (req.user.uid !== evaluation.userId && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'No tienes permiso para acceder a este resultado'
        });
      }
      
      res.status(200).json({
        success: true,
        data: evaluation
      });
    } catch (error) {
      console.error('Error al obtener resultado de test:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener el resultado del test',
        error: error.message
      });
    }
  },
  
  /**
   * Obtener estadísticas de tests para un usuario
   * @param {Request} req - Objeto de solicitud Express
   * @param {Response} res - Objeto de respuesta Express
   */
  async getUserTestStats(req, res) {
    try {
      const { userId } = req.params;
      
      // Validar que el usuario solicitado sea el mismo que está autenticado o sea admin
      if (req.user.uid !== userId && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'No tienes permiso para acceder a estas estadísticas'
        });
      }
      
      // Obtener evaluaciones del usuario
      const evaluations = await evaluationService.getEvaluationsByUserId(userId);
      
      // Calcular estadísticas
      const stats = {
        totalTests: evaluations.length,
        testsByType: {},
        latestTests: evaluations.slice(0, 5) // Últimos 5 tests
      };
      
      // Agrupar por tipo de test
      evaluations.forEach(evaluation => {
        if (!stats.testsByType[evaluation.testType]) {
          stats.testsByType[evaluation.testType] = {
            count: 0,
            averageScore: 0,
            tests: []
          };
        }
        
        stats.testsByType[evaluation.testType].count++;
        stats.testsByType[evaluation.testType].tests.push(evaluation);
      });
      
      // Calcular puntuación promedio por tipo
      Object.keys(stats.testsByType).forEach(type => {
        const tests = stats.testsByType[type].tests;
        const totalScore = tests.reduce((sum, test) => sum + test.score, 0);
        stats.testsByType[type].averageScore = totalScore / tests.length;
        
        // No necesitamos devolver todos los tests en las estadísticas
        delete stats.testsByType[type].tests;
      });
      
      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('Error al obtener estadísticas de tests del usuario:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener las estadísticas de tests',
        error: error.message
      });
    }
  }
};

module.exports = testResultController;