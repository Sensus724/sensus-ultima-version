/**
 * Modelo de datos para usuarios
 * Este archivo define la estructura de datos para los usuarios en la base de datos
 */

class User {
  constructor(id, data) {
    this.id = id;
    this.email = data.email || '';
    this.displayName = data.displayName || '';
    this.photoURL = data.photoURL || '';
    this.createdAt = data.createdAt || new Date().toISOString();
    this.lastLogin = data.lastLogin || new Date().toISOString();
    this.role = data.role || 'user'; // 'user', 'admin'
    this.profile = data.profile || {
      age: null,
      gender: null,
      location: null,
      occupation: null
    };
  }

  /**
   * Convierte el objeto de usuario a un formato adecuado para Firestore
   */
  toFirestore() {
    return {
      email: this.email,
      displayName: this.displayName,
      photoURL: this.photoURL,
      createdAt: this.createdAt,
      lastLogin: this.lastLogin,
      role: this.role,
      profile: this.profile
    };
  }

  /**
   * Crea una instancia de User a partir de un documento de Firestore
   * @param {DocumentSnapshot} doc - Documento de Firestore
   * @returns {User} - Instancia de User
   */
  static fromFirestore(doc) {
    const data = doc.data();
    return new User(doc.id, data);
  }
}

module.exports = User;