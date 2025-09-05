// Implementación de Firebase Auth para Sensus

// Importar funciones necesarias de Firebase Auth
// Nota: Estas importaciones funcionan cuando se usa Firebase 9+ con módulos
// Para el enfoque CDN con Firebase 8, usamos el objeto firebase global

document.addEventListener('DOMContentLoaded', function() {
  // Verificar que Firebase esté disponible
  if (typeof firebase === 'undefined') {
    console.error('Firebase SDK no está disponible');
    return;
  }

  // Referencias a elementos del DOM
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const googleLoginBtn = document.getElementById('googleLoginBtn');
  const googleRegisterBtn = document.getElementById('googleRegisterBtn');
  const logoutBtn = document.getElementById('logoutButton');
  const userDisplayName = document.getElementById('userDisplayName');
  const userProfileSection = document.getElementById('userProfile');
  const authButtons = document.getElementById('authButtons');

  // Proveedor de autenticación de Google
  const googleProvider = new firebase.auth.GoogleAuthProvider();

  // Función para iniciar sesión con correo y contraseña
  const signInWithEmailAndPassword = (email, password) => {
    return firebase.auth().signInWithEmailAndPassword(email, password)
      .then((userCredential) => {
        // Usuario ha iniciado sesión
        const user = userCredential.user;
        console.log('Usuario ha iniciado sesión:', user.email);
        showMessage('success', '¡Bienvenido de nuevo!');
        closeAllModals(); // Cerrar modal de login
        return user;
      })
      .catch((error) => {
        console.error('Error al iniciar sesión:', error);
        showMessage('error', 'Error al iniciar sesión: ' + error.message);
        throw error;
      });
  };

  // Función para registrar un nuevo usuario
  const createUserWithEmailAndPassword = (email, password, name) => {
    return firebase.auth().createUserWithEmailAndPassword(email, password)
      .then((userCredential) => {
        // Usuario registrado
        const user = userCredential.user;
        
        // Actualizar el perfil del usuario con su nombre
        return user.updateProfile({
          displayName: name
        }).then(() => {
          // Guardar información adicional en Firestore
          return firebase.firestore().collection('users').doc(user.uid).set({
            name: name,
            email: email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
          });
        }).then(() => {
          console.log('Usuario registrado correctamente:', user.email);
          showMessage('success', '¡Registro exitoso! Bienvenido a Sensus.');
          closeAllModals(); // Cerrar modal de registro
          return user;
        });
      })
      .catch((error) => {
        console.error('Error al registrar usuario:', error);
        showMessage('error', 'Error al registrar: ' + error.message);
        throw error;
      });
  };

  // Función para iniciar sesión con Google
  const signInWithGoogle = () => {
    return firebase.auth().signInWithPopup(googleProvider)
      .then((result) => {
        // Usuario ha iniciado sesión con Google
        const user = result.user;
        const isNewUser = result.additionalUserInfo.isNewUser;
        
        // Si es un nuevo usuario, guardar en Firestore
        if (isNewUser) {
          return firebase.firestore().collection('users').doc(user.uid).set({
            name: user.displayName,
            email: user.email,
            photoURL: user.photoURL,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
            authProvider: 'google'
          }).then(() => {
            console.log('Nuevo usuario de Google registrado:', user.email);
            showMessage('success', '¡Bienvenido a Sensus!');
            closeAllModals();
            return user;
          });
        } else {
          // Actualizar último login
          firebase.firestore().collection('users').doc(user.uid).update({
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
          });
          console.log('Usuario de Google ha iniciado sesión:', user.email);
          showMessage('success', '¡Bienvenido de nuevo!');
          closeAllModals();
          return user;
        }
      })
      .catch((error) => {
        console.error('Error al iniciar sesión con Google:', error);
        showMessage('error', 'Error con Google: ' + error.message);
        throw error;
      });
  };

  // Función para cerrar sesión
  const signOut = () => {
    return firebase.auth().signOut()
      .then(() => {
        console.log('Sesión cerrada');
        showMessage('success', 'Has cerrado sesión correctamente');
      })
      .catch((error) => {
        console.error('Error al cerrar sesión:', error);
        showMessage('error', 'Error al cerrar sesión: ' + error.message);
      });
  };

  // Observador de estado de autenticación
  firebase.auth().onAuthStateChanged((user) => {
    if (user) {
      // Usuario está autenticado
      console.log('Usuario autenticado:', user.displayName || user.email);
      
      // Actualizar UI para usuario autenticado
      if (userDisplayName) {
        userDisplayName.textContent = user.displayName || user.email.split('@')[0];
      }
      
      if (userProfileSection && authButtons) {
        userProfileSection.style.display = 'flex';
        authButtons.style.display = 'none';
      }
      
      // Guardar información del usuario en localStorage para acceso rápido
      localStorage.setItem('user', JSON.stringify({
        uid: user.uid,
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL
      }));
    } else {
      // Usuario no está autenticado
      console.log('No hay usuario autenticado');
      
      // Actualizar UI para usuario no autenticado
      if (userProfileSection && authButtons) {
        userProfileSection.style.display = 'none';
        authButtons.style.display = 'flex';
      }
      
      // Eliminar información del usuario de localStorage
      localStorage.removeItem('user');
    }
  });

  // Event Listeners
  if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = loginForm.email.value;
      const password = loginForm.password.value;
      signInWithEmailAndPassword(email, password);
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = registerForm.name.value;
      const email = registerForm.email.value;
      const password = registerForm.password.value;
      createUserWithEmailAndPassword(email, password, name);
    });
  }

  if (googleLoginBtn) {
    googleLoginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      signInWithGoogle();
    });
  }

  if (googleRegisterBtn) {
    googleRegisterBtn.addEventListener('click', (e) => {
      e.preventDefault();
      signInWithGoogle();
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      signOut();
    });
  }

  // Función auxiliar para mostrar mensajes
  function showMessage(type, message) {
    const messageContainer = document.getElementById('messageContainer') || createMessageContainer();
    
    const messageElement = document.createElement('div');
    messageElement.className = `message ${type}`;
    messageElement.textContent = message;
    
    messageContainer.appendChild(messageElement);
    
    // Auto-eliminar después de 5 segundos
    setTimeout(() => {
      messageElement.classList.add('fade-out');
      setTimeout(() => {
        messageContainer.removeChild(messageElement);
        if (messageContainer.children.length === 0) {
          messageContainer.style.display = 'none';
        }
      }, 500);
    }, 5000);
    
    messageContainer.style.display = 'block';
  }

  // Crear contenedor de mensajes si no existe
  function createMessageContainer() {
    const container = document.createElement('div');
    container.id = 'messageContainer';
    container.className = 'message-container';
    document.body.appendChild(container);
    return container;
  }

  // Función para cerrar todos los modales
  function closeAllModals() {
    const modals = document.querySelectorAll('.auth-modal');
    modals.forEach(modal => {
      modal.classList.remove('active');
    });
    document.body.style.overflow = ''; // Restaurar scroll
  }

  // Exponer funciones de autenticación globalmente
  window.firebaseAuth = {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signInWithGoogle,
    signOut,
    getCurrentUser: () => firebase.auth().currentUser
  };
});