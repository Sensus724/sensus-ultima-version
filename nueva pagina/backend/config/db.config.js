// Configuración y funciones de utilidad para la base de datos
const { db } = require('./firebase.config');

/**
 * Funciones de utilidad para interactuar con Firestore
 */
const dbUtils = {
  // Obtener un documento por ID
  async getDocById(collection, id) {
    try {
      const docRef = db.collection(collection).doc(id);
      const doc = await docRef.get();
      
      if (!doc.exists) {
        return null;
      }
      
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      console.error(`Error al obtener documento ${id} de ${collection}:`, error);
      throw error;
    }
  },
  
  // Obtener todos los documentos de una colección
  async getAllDocs(collection) {
    try {
      const snapshot = await db.collection(collection).get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error(`Error al obtener documentos de ${collection}:`, error);
      throw error;
    }
  },
  
  // Crear un nuevo documento
  async createDoc(collection, data) {
    try {
      const docRef = await db.collection(collection).add({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error(`Error al crear documento en ${collection}:`, error);
      throw error;
    }
  },
  
  // Actualizar un documento existente
  async updateDoc(collection, id, data) {
    try {
      const docRef = db.collection(collection).doc(id);
      await docRef.update({
        ...data,
        updatedAt: new Date()
      });
      
      return { id, ...data };
    } catch (error) {
      console.error(`Error al actualizar documento ${id} en ${collection}:`, error);
      throw error;
    }
  },
  
  // Eliminar un documento
  async deleteDoc(collection, id) {
    try {
      await db.collection(collection).doc(id).delete();
      return { id };
    } catch (error) {
      console.error(`Error al eliminar documento ${id} de ${collection}:`, error);
      throw error;
    }
  },
  
  // Consultar documentos con filtros
  async queryDocs(collection, filters = []) {
    try {
      let query = db.collection(collection);
      
      // Aplicar filtros si existen
      filters.forEach(filter => {
        query = query.where(filter.field, filter.operator, filter.value);
      });
      
      const snapshot = await query.get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error(`Error al consultar documentos de ${collection}:`, error);
      throw error;
    }
  }
};

module.exports = dbUtils;