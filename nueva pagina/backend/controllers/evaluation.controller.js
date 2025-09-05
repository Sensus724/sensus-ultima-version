// Controlador para las evaluaciones
const dbUtils = require('../config/db.config');

// Controlador de evaluaciones
const evaluationController = {
  // Obtener todas las evaluaciones
  async getAllEvaluations(req, res) {
    try {
      const evaluations = await dbUtils.getAllDocs('evaluations');
      
      return res.status(200).json({
        success: true,
        count: evaluations.length,
        data: evaluations,
      });
    } catch (error) {
      console.error('Error al obtener evaluaciones:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener evaluaciones',
        error: error.message,
      });
    }
  },
  
  // Obtener una evaluación por ID
  async getEvaluationById(req, res) {
    try {
      const { id } = req.params;
      const evaluation = await dbUtils.getDocById('evaluations', id);
      
      if (!evaluation) {
        return res.status(404).json({
          success: false,
          message: 'Evaluación no encontrada',
        });
      }
      
      return res.status(200).json({
        success: true,
        data: evaluation,
      });
    } catch (error) {
      console.error(`Error al obtener evaluación ${req.params.id}:`, error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener evaluación',
        error: error.message,
      });
    }
  },
  
  // Crear una nueva evaluación
  async createEvaluation(req, res) {
    try {
      const { type, questions, userId } = req.body;
      
      if (!type || !questions || !Array.isArray(questions)) {
        return res.status(400).json({
          success: false,
          message: 'Datos de evaluación inválidos',
        });
      }
      
      const newEvaluation = await dbUtils.createDoc('evaluations', {
        type,
        questions,
        userId: userId || req.user.uid, // Usar el ID del usuario autenticado si no se proporciona
        status: 'active',
      });
      
      return res.status(201).json({
        success: true,
        message: 'Evaluación creada correctamente',
        data: newEvaluation,
      });
    } catch (error) {
      console.error('Error al crear evaluación:', error);
      return res.status(500).json({
        success: false,
        message: 'Error al crear evaluación',
        error: error.message,
      });
    }
  },
  
  // Actualizar una evaluación existente
  async updateEvaluation(req, res) {
    try {
      const { id } = req.params;
      const { type, questions, status } = req.body;
      
      // Verificar que la evaluación existe
      const existingEvaluation = await dbUtils.getDocById('evaluations', id);
      
      if (!existingEvaluation) {
        return res.status(404).json({
          success: false,
          message: 'Evaluación no encontrada',
        });
      }
      
      // Actualizar solo los campos proporcionados
      const updateData = {};
      if (type) updateData.type = type;
      if (questions) updateData.questions = questions;
      if (status) updateData.status = status;
      
      const updatedEvaluation = await dbUtils.updateDoc('evaluations', id, updateData);
      
      return res.status(200).json({
        success: true,
        message: 'Evaluación actualizada correctamente',
        data: updatedEvaluation,
      });
    } catch (error) {
      console.error(`Error al actualizar evaluación ${req.params.id}:`, error);
      return res.status(500).json({
        success: false,
        message: 'Error al actualizar evaluación',
        error: error.message,
      });
    }
  },
  
  // Eliminar una evaluación
  async deleteEvaluation(req, res) {
    try {
      const { id } = req.params;
      
      // Verificar que la evaluación existe
      const existingEvaluation = await dbUtils.getDocById('evaluations', id);
      
      if (!existingEvaluation) {
        return res.status(404).json({
          success: false,
          message: 'Evaluación no encontrada',
        });
      }
      
      await dbUtils.deleteDoc('evaluations', id);
      
      return res.status(200).json({
        success: true,
        message: 'Evaluación eliminada correctamente',
        id,
      });
    } catch (error) {
      console.error(`Error al eliminar evaluación ${req.params.id}:`, error);
      return res.status(500).json({
        success: false,
        message: 'Error al eliminar evaluación',
        error: error.message,
      });
    }
  },
  
  // Obtener evaluaciones por tipo
  async getEvaluationsByType(req, res) {
    try {
      const { type } = req.params;
      
      const evaluations = await dbUtils.queryDocs('evaluations', [
        { field: 'type', operator: '==', value: type }
      ]);
      
      return res.status(200).json({
        success: true,
        count: evaluations.length,
        data: evaluations,
      });
    } catch (error) {
      console.error(`Error al obtener evaluaciones de tipo ${req.params.type}:`, error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener evaluaciones por tipo',
        error: error.message,
      });
    }
  },
  
  // Obtener evaluaciones por usuario
  async getEvaluationsByUser(req, res) {
    try {
      const { userId } = req.params;
      
      const evaluations = await dbUtils.queryDocs('evaluations', [
        { field: 'userId', operator: '==', value: userId || req.user.uid }
      ]);
      
      return res.status(200).json({
        success: true,
        count: evaluations.length,
        data: evaluations,
      });
    } catch (error) {
      console.error(`Error al obtener evaluaciones del usuario ${req.params.userId}:`, error);
      return res.status(500).json({
        success: false,
        message: 'Error al obtener evaluaciones por usuario',
        error: error.message,
      });
    }
  },
};

module.exports = evaluationController;