/**
 * Modelo de datos para evaluaciones/tests
 * Este archivo define la estructura de datos para las evaluaciones en la base de datos
 */

class Evaluation {
  constructor(id, data) {
    this.id = id;
    this.userId = data.userId || null;
    this.testType = data.testType || 'hamilton'; // 'hamilton', 'social', 'panic', etc.
    this.testName = data.testName || 'Test de Hamilton';
    this.date = data.date || new Date().toISOString();
    this.answers = data.answers || {};
    this.score = data.score || 0;
    this.interpretation = data.interpretation || '';
    this.recommendations = data.recommendations || [];
    this.activities = data.activities || [];
    this.category = data.category || 'general'; // 'general', 'social', 'panic', etc.
  }

  /**
   * Convierte el objeto de evaluación a un formato adecuado para Firestore
   */
  toFirestore() {
    return {
      userId: this.userId,
      testType: this.testType,
      testName: this.testName,
      date: this.date,
      answers: this.answers,
      score: this.score,
      interpretation: this.interpretation,
      recommendations: this.recommendations,
      activities: this.activities,
      category: this.category
    };
  }

  /**
   * Crea una instancia de Evaluation a partir de un documento de Firestore
   * @param {DocumentSnapshot} doc - Documento de Firestore
   * @returns {Evaluation} - Instancia de Evaluation
   */
  static fromFirestore(doc) {
    const data = doc.data();
    return new Evaluation(doc.id, data);
  }

  /**
   * Calcula la interpretación y recomendaciones basadas en el puntaje
   * @param {string} testType - Tipo de test
   * @param {number} score - Puntaje obtenido
   * @returns {Object} - Objeto con interpretación y recomendaciones
   */
  static getInterpretationAndRecommendations(testType, score) {
    // Interpretaciones para el test de Hamilton (20 preguntas, máximo 80 puntos)
    if (testType === 'hamilton') {
      let interpretation = '';
      let recommendations = [];
      let activities = [];
      
      if (score <= 25) {
        interpretation = 'Ansiedad leve o mínima.';
        recommendations = [
          'Mantén hábitos saludables de sueño y alimentación.',
          'Practica técnicas de relajación como la respiración profunda.',
          'Realiza actividad física regularmente.',
          'Establece una rutina diaria que incluya tiempo para el autocuidado.'
        ];
        activities = [
          'Haz una caminata de 20 minutos al aire libre cada día.',
          'Dedica 5 minutos diarios a ejercicios de respiración consciente.',
          'Escribe tres cosas positivas que te hayan pasado hoy.',
          'Limita el tiempo de exposición a noticias y redes sociales.'
        ];
      } else if (score <= 40) {
        interpretation = 'Ansiedad leve a moderada.';
        recommendations = [
          'Considera hablar con un profesional de la salud mental.',
          'Continúa con técnicas de autocuidado y relajación.',
          'Busca apoyo en familiares o amigos.',
          'Identifica y evita los desencadenantes de tu ansiedad.'
        ];
        activities = [
          'Realiza una meditación guiada de 10 minutos (puedes buscar en YouTube).',
          'Haz una lista de tus preocupaciones y clasifícalas en importantes y no importantes.',
          'Practica una rutina de estiramientos suaves antes de dormir.',
          'Establece límites saludables en tus relaciones personales y laborales.'
        ];
      } else if (score <= 55) {
        interpretation = 'Ansiedad moderada a grave.';
        recommendations = [
          'Consulta con un profesional de la salud mental para una evaluación más profunda.',
          'Sigue un plan de manejo de ansiedad personalizado.',
          'Evita el consumo de sustancias que puedan aumentar la ansiedad.',
          'Considera técnicas de terapia cognitivo-conductual para manejar pensamientos negativos.'
        ];
        activities = [
          'Agenda una cita con un psicólogo o terapeuta.',
          'Lleva un diario de emociones durante una semana.',
          'Prueba ejercicios de relajación muscular progresiva cada noche.',
          'Aprende a reconocer los primeros signos de un ataque de ansiedad y aplica técnicas de manejo.'
        ];
      } else {
        interpretation = 'Ansiedad grave.';
        recommendations = [
          'Busca ayuda profesional lo antes posible.',
          'Considera terapia psicológica y/o consulta psiquiátrica.',
          'No enfrentes la ansiedad solo, busca apoyo.',
          'Sigue estrictamente las recomendaciones de los profesionales de salud mental.'
        ];
        activities = [
          'Contacta a un profesional de salud mental hoy mismo.',
          'Informa a un familiar o amigo cercano sobre cómo te sientes.',
          'Evita el aislamiento: intenta mantener contacto diario con alguien de confianza.',
          'Establece un plan de seguridad para momentos de crisis.'
        ];
      }
      
      return { interpretation, recommendations, activities };
    }
    
    // Para otros tipos de test, se pueden agregar más interpretaciones aquí
    return { 
      interpretation: 'No hay interpretación disponible para este tipo de test.', 
      recommendations: [], 
      activities: [] 
    };
  }
}

module.exports = Evaluation;