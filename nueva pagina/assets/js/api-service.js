/**
 * Servicio para conectar el frontend con el backend
 * Este archivo contiene funciones para realizar peticiones a la API del backend
 */

// URL base de la API (cambiar según el entorno)
const API_BASE_URL = 'http://localhost:5000/api';

// Servicio de API para autenticación
const authService = {
  /**
   * Registrar un nuevo usuario
   * @param {Object} userData - Datos del usuario a registrar
   * @returns {Promise} - Promesa con la respuesta del servidor
   */
  async register(userData) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });
      
      return await response.json();
    } catch (error) {
      console.error('Error al registrar usuario:', error);
      throw error;
    }
  },
  
  /**
   * Iniciar sesión con email y contraseña
   * @param {Object} credentials - Credenciales del usuario
   * @returns {Promise} - Promesa con la respuesta del servidor
   */
  async login(credentials) {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
      });
      
      const data = await response.json();
      
      // Si el login es exitoso, guardar el token en localStorage
      if (data.success && data.token) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
      }
      
      return data;
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      throw error;
    }
  },
  
  /**
   * Cerrar sesión
   */
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Redirigir a la página de inicio
    window.location.href = '/';
  },
  
  /**
   * Obtener el perfil del usuario actual
   * @returns {Promise} - Promesa con la respuesta del servidor
   */
  async getProfile() {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        throw new Error('No hay token de autenticación');
      }
      
      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      return await response.json();
    } catch (error) {
      console.error('Error al obtener perfil:', error);
      throw error;
    }
  },
  
  /**
   * Verificar si el usuario está autenticado
   * @returns {Boolean} - True si está autenticado, false en caso contrario
   */
  isAuthenticated() {
    return localStorage.getItem('token') !== null;
  },
  
  /**
   * Obtener el usuario actual
   * @returns {Object|null} - Objeto con los datos del usuario o null si no hay usuario
   */
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
  
  /**
   * Obtener el token de autenticación
   * @returns {String|null} - Token de autenticación o null si no hay token
   */
  getToken() {
    return localStorage.getItem('token');
  }
};

// Servicio de API para evaluaciones
const evaluationService = {
  /**
   * Obtener todas las evaluaciones disponibles
   * @returns {Promise} - Promesa con la respuesta del servidor
   */
  async getAllEvaluations() {
    try {
      const response = await fetch(`${API_BASE_URL}/evaluations`);
      return await response.json();
    } catch (error) {
      console.error('Error al obtener evaluaciones:', error);
      throw error;
    }
  },
  
  /**
   * Obtener evaluaciones por tipo
   * @param {String} type - Tipo de evaluación
   * @returns {Promise} - Promesa con la respuesta del servidor
   */
  async getEvaluationsByType(type) {
    try {
      const response = await fetch(`${API_BASE_URL}/evaluations/type/${type}`);
      return await response.json();
    } catch (error) {
      console.error(`Error al obtener evaluaciones de tipo ${type}:`, error);
      throw error;
    }
  },
  
  /**
   * Obtener una evaluación por su ID
   * @param {String} id - ID de la evaluación
   * @returns {Promise} - Promesa con la respuesta del servidor
   */
  async getEvaluationById(id) {
    try {
      const response = await fetch(`${API_BASE_URL}/evaluations/${id}`);
      return await response.json();
    } catch (error) {
      console.error(`Error al obtener evaluación con ID ${id}:`, error);
      throw error;
    }
  }
};

// Servicio de API para resultados de tests
const testResultService = {
  /**
   * Guardar un nuevo resultado de test
   * @param {Object} testResult - Datos del resultado del test
   * @returns {Promise} - Promesa con la respuesta del servidor
   */
  async saveTestResult(testResult) {
    try {
      const token = authService.getToken();
      
      if (!token) {
        throw new Error('No hay token de autenticación');
      }
      
      const response = await fetch(`${API_BASE_URL}/test-results`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(testResult)
      });
      
      return await response.json();
    } catch (error) {
      console.error('Error al guardar resultado del test:', error);
      throw error;
    }
  },
  
  /**
   * Obtener los resultados de tests de un usuario
   * @param {String} userId - ID del usuario
   * @returns {Promise} - Promesa con la respuesta del servidor
   */
  async getUserTestResults(userId) {
    try {
      const token = authService.getToken();
      
      if (!token) {
        throw new Error('No hay token de autenticación');
      }
      
      const response = await fetch(`${API_BASE_URL}/test-results/user/${userId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      return await response.json();
    } catch (error) {
      console.error('Error al obtener resultados de tests del usuario:', error);
      throw error;
    }
  },
  
  /**
   * Obtener un resultado de test específico
   * @param {String} id - ID del resultado del test
   * @returns {Promise} - Promesa con la respuesta del servidor
   */
  async getTestResult(id) {
    try {
      const token = authService.getToken();
      
      if (!token) {
        throw new Error('No hay token de autenticación');
      }
      
      const response = await fetch(`${API_BASE_URL}/test-results/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      return await response.json();
    } catch (error) {
      console.error('Error al obtener resultado del test:', error);
      throw error;
    }
  },
  
  /**
   * Obtener estadísticas de tests para un usuario
   * @param {String} userId - ID del usuario
   * @returns {Promise} - Promesa con la respuesta del servidor
   */
  async getUserTestStats(userId) {
    try {
      const token = authService.getToken();
      
      if (!token) {
        throw new Error('No hay token de autenticación');
      }
      
      const response = await fetch(`${API_BASE_URL}/test-results/stats/user/${userId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      return await response.json();
    } catch (error) {
      console.error('Error al obtener estadísticas de tests del usuario:', error);
      throw error;
    }
  }
};

// Exportar los servicios
window.apiService = {
  auth: authService,
  evaluation: evaluationService,
  testResult: testResultService
};