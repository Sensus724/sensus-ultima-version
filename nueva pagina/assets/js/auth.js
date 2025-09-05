// Funcionalidad de autenticación para Sensus

// Referencias a elementos del DOM para login/registro
let loginForm, registerForm, logoutButton, userProfileSection;

// Estado de autenticación
let currentUser = null;

// Proveedor de autenticación de Google
let googleProvider;

document.addEventListener('DOMContentLoaded', function() {
    // Usar las variables globales definidas en config.js
    // El script config.js ya está cargado en el HTML principal
    setTimeout(() => {
        if (window.sensusAuth && window.sensusDB) {
            // Inicializar el proveedor de Google
            googleProvider = new firebase.auth.GoogleAuthProvider();
            googleProvider.setCustomParameters({
                prompt: 'select_account'
            });
            
            // Crear objeto apiService si no existe
            if (!window.apiService) {
                window.apiService = {};
            }
            
            // Agregar servicio de autenticación al apiService
            window.apiService.authService = {
                isAuthenticated: isUserAuthenticated,
                getCurrentUser: getCurrentUser,
                loginWithGoogle: (auth, db) => loginWithGoogle(auth, db),
                logout: (auth) => logoutUser(auth)
            };
            
            initializeAuthUI(window.sensusAuth, window.sensusDB);
        } else {
            console.error('Error: Las variables de Firebase no están disponibles');
        }
    }, 500); // Pequeño retraso para asegurar que config.js se haya cargado
});

// Inicializar la interfaz de autenticación
function initializeAuthUI(auth, db) {
    // Obtener referencias a elementos del DOM
    loginForm = document.getElementById('loginForm');
    registerForm = document.getElementById('registerForm');
    logoutButton = document.getElementById('logoutButton');
    userProfileSection = document.getElementById('userProfile');
    
    // Configurar listeners para formularios
    if (loginForm) {
        loginForm.addEventListener('submit', e => {
            e.preventDefault();
            const email = loginForm.email.value;
            const password = loginForm.password.value;
            loginUser(auth, email, password);
        });
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', e => {
            e.preventDefault();
            const name = registerForm.name.value;
            const email = registerForm.email.value;
            const password = registerForm.password.value;
            registerUser(auth, db, name, email, password);
        });
    }
    
    if (logoutButton) {
        logoutButton.addEventListener('click', () => logoutUser(auth));
    }
    
    // Observador de estado de autenticación
    auth.onAuthStateChanged(user => {
        currentUser = user;
        updateUIForAuthState(user, db);
    });
}

// Iniciar sesión
async function loginUser(auth, email, password) {
    try {
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        showMessage('success', '¡Bienvenido de nuevo!');
    } catch (error) {
        console.error('Error al iniciar sesión:', error);
        showMessage('error', 'Error al iniciar sesión: ' + error.message);
    }
}

// Registrar nuevo usuario (similar a Trae)
async function registerUser(auth, db, name, email, password) {
    try {
        // Validar datos
        if (!validateRegistrationData(name, email, password)) {
            return;
        }
        
        // Mostrar indicador de carga
        showLoadingIndicator(true, 'register');
        
        // Crear usuario en Firebase Auth
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        
        // Detectar plataforma
        const platform = detectPlatform();
        
        // Guardar información adicional en Firestore (formato similar a Trae)
        await db.collection('users').doc(userCredential.user.uid).set({
            name: name,
            email: email,
            createdAt: new Date(),
            lastLogin: new Date(),
            platform: platform,
            preferences: {
                theme: 'light',
                notifications: true,
                language: navigator.language || 'es'
            },
            profile: {
                displayName: name,
                photoURL: null,
                bio: ''
            },
            anxietyTests: [],
            activity: [
                {
                    type: 'account_created',
                    timestamp: new Date(),
                    details: { platform: platform }
                }
            ]
        });
        
        // Actualizar perfil del usuario
        await userCredential.user.updateProfile({
            displayName: name
        });
        
        // Ocultar indicador de carga
        showLoadingIndicator(false, 'register');
        
        // Mostrar mensaje de éxito
        showMessage('success', '¡Cuenta creada exitosamente!');
        
        // Redirigir a la página principal después de un breve retraso
        setTimeout(() => {
            window.location.href = '../index.html';
        }, 1500);
    } catch (error) {
        // Ocultar indicador de carga
        showLoadingIndicator(false, 'register');
        
        console.error('Error al registrar usuario:', error);
        handleRegistrationError(error);
    }
}

// Validar datos de registro
function validateRegistrationData(name, email, password) {
    // Validar nombre
    if (!name || name.trim().length < 3) {
        showMessage('error', 'El nombre debe tener al menos 3 caracteres');
        return false;
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        showMessage('error', 'Por favor, introduce un email válido');
        return false;
    }
    
    // Validar contraseña
    if (!password || password.length < 6) {
        showMessage('error', 'La contraseña debe tener al menos 6 caracteres');
        return false;
    }
    
    return true;
}

// Manejar errores de registro
function handleRegistrationError(error) {
    let errorMessage = 'Error al registrar: ';
    
    switch (error.code) {
        case 'auth/email-already-in-use':
            errorMessage += 'Este email ya está registrado. Intenta iniciar sesión.';
            break;
        case 'auth/invalid-email':
            errorMessage += 'El formato del email no es válido.';
            break;
        case 'auth/weak-password':
            errorMessage += 'La contraseña es demasiado débil. Usa al menos 6 caracteres.';
            break;
        case 'auth/network-request-failed':
            errorMessage += 'Problema de conexión a internet. Verifica tu conexión e intenta de nuevo.';
            break;
        default:
            errorMessage += error.message;
    }
    
    showMessage('error', errorMessage);
}

// Mostrar/ocultar indicador de carga
function showLoadingIndicator(show, formType) {
    const form = formType === 'register' ? registerForm : loginForm;
    if (!form) return;
    
    const submitButton = form.querySelector('button[type="submit"]');
    if (!submitButton) return;
    
    if (show) {
        submitButton.disabled = true;
        submitButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
    } else {
        submitButton.disabled = false;
        submitButton.innerHTML = formType === 'register' ? 'Crear Cuenta' : 'Iniciar Sesión';
    }
}

// Iniciar sesión con Google
async function loginWithGoogle(auth, db, isRegistering = false) {
    try {
        // Detectar plataforma para optimizar la experiencia
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        
        // Guardar el estado de registro en sessionStorage para recuperarlo después de la redirección
        if (isRegistering) {
            sessionStorage.setItem('googleAuthIsRegistering', 'true');
        } else {
            sessionStorage.removeItem('googleAuthIsRegistering');
        }
        
        if (isMobile) {
            // En dispositivos móviles, usar signInWithRedirect para mejor experiencia
            console.log('Usando signInWithRedirect para autenticación en móvil');
            await auth.signInWithRedirect(googleProvider);
            return; // La función termina aquí, el resultado se maneja en getRedirectResult
        } else {
            // En desktop, usar popup
            console.log('Usando signInWithPopup para autenticación en desktop');
            const result = await auth.signInWithPopup(googleProvider);
            await handleGoogleAuthResult(result, auth, db, isRegistering);
        }
    } catch (error) {
        console.error('Error al iniciar sesión con Google:', error);
        handleAuthError(error);
    }
}

// Manejar el resultado de la autenticación con Google
async function handleGoogleAuthResult(result, auth, db, isRegistering) {
    try {
        if (!result || !result.user) {
            console.error('No se recibió un resultado válido de la autenticación con Google');
            return;
        }
        
        const user = result.user;
        console.log('Usuario autenticado con Google:', user.email);
        
        // Verificar si el usuario ya existe en Firestore
        const userDoc = await db.collection('users').doc(user.uid).get();
        
        if (!userDoc.exists || isRegistering) {
            // Si es un nuevo usuario o está registrándose explícitamente, guardar información completa
            console.log('Creando nuevo perfil de usuario en Firestore');
            await db.collection('users').doc(user.uid).set({
                name: user.displayName,
                email: user.email,
                photoURL: user.photoURL,
                createdAt: new Date(),
                lastLogin: new Date(),
                platform: detectPlatform(),
                preferences: {
                    theme: 'light',
                    notifications: true,
                    language: navigator.language || 'es'
                },
                profile: {
                    displayName: user.displayName,
                    photoURL: user.photoURL,
                    bio: ''
                },
                anxietyTests: [],
                activity: [
                    {
                        type: isRegistering ? 'account_created' : 'first_login',
                        timestamp: new Date(),
                        details: { platform: detectPlatform(), method: 'google' }
                    }
                ]
            });
            
            showMessage('success', isRegistering ? '¡Cuenta creada exitosamente!' : '¡Bienvenido por primera vez!');
        } else {
            // Actualizar último login y plataforma
            console.log('Actualizando información de usuario existente');
            await db.collection('users').doc(user.uid).update({
                lastLogin: new Date(),
                platform: detectPlatform(),
                'activity': firebase.firestore.FieldValue.arrayUnion({
                    type: 'login',
                    timestamp: new Date(),
                    details: { platform: detectPlatform(), method: 'google' }
                })
            });
            
            showMessage('success', '¡Bienvenido de nuevo, ' + user.displayName + '!');
        }
        
        // Redirigir a la página principal después de un breve retraso
        setTimeout(() => {
            window.location.href = '../index.html';
        }, 1500);
    } catch (error) {
        console.error('Error al procesar resultado de Google Auth:', error);
        handleAuthError(error);
    }
}

// Detectar plataforma del usuario
function detectPlatform() {
    const userAgent = navigator.userAgent;
    
    if (/Windows/i.test(userAgent)) return 'windows';
    if (/iPhone|iPad|iPod/i.test(userAgent)) return 'ios';
    if (/Android/i.test(userAgent)) return 'android';
    
    return 'other';
}

// Manejar errores de autenticación con mensajes específicos por plataforma
function handleAuthError(error) {
    const platform = detectPlatform();
    let errorMessage = 'Error al iniciar sesión con Google: ';
    
    // Errores comunes de Firebase Auth
    if (error.code === 'auth/popup-blocked') {
        if (platform === 'ios') {
            errorMessage += 'El navegador bloqueó la ventana emergente. Por favor, permite ventanas emergentes en Safari.';
        } else {
            errorMessage += 'El navegador bloqueó la ventana emergente. Por favor, permite ventanas emergentes e intenta de nuevo.';
        }
    } else if (error.code === 'auth/popup-closed-by-user') {
        errorMessage = 'Inicio de sesión cancelado. Por favor, completa el proceso para acceder.';
    } else if (error.code === 'auth/network-request-failed') {
        errorMessage += 'Problema de conexión a internet. Verifica tu conexión e intenta de nuevo.';
    } else {
        errorMessage += error.message;
    }
    
    showMessage('error', errorMessage);
}

// Cerrar sesión
async function logoutUser(auth) {
    try {
        await auth.signOut();
        showMessage('success', 'Has cerrado sesión correctamente');
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        showMessage('error', 'Error al cerrar sesión');
    }
}

// Actualizar UI según estado de autenticación
function updateUIForAuthState(user, db) {
    const authButtons = document.querySelectorAll('.auth-buttons');
    const userElements = document.querySelectorAll('.user-content');
    
    if (user) {
        // Usuario autenticado
        authButtons.forEach(el => el.classList.add('hidden'));
        userElements.forEach(el => el.classList.remove('hidden'));
        
        // Actualizar información del perfil si existe
        if (userProfileSection) {
            const nameElement = userProfileSection.querySelector('.user-name');
            if (nameElement) nameElement.textContent = user.displayName || user.email;
            
            // Cargar datos adicionales del usuario desde Firestore
            db.collection('users').doc(user.uid).get()
                .then(doc => {
                    if (doc.exists) {
                        const userData = doc.data();
                        // Actualizar UI con datos del usuario
                        updateUserProfileUI(userData);
                    }
                })
                .catch(error => {
                    console.error('Error al obtener datos del usuario:', error);
                });
        }
    } else {
        // Usuario no autenticado
        authButtons.forEach(el => el.classList.remove('hidden'));
        userElements.forEach(el => el.classList.add('hidden'));
    }
}

// Actualizar UI del perfil con datos del usuario
function updateUserProfileUI(userData) {
    // Implementar según los campos que quieras mostrar
    const lastTestElement = document.getElementById('lastAnxietyTest');
    if (lastTestElement && userData.anxietyTests && userData.anxietyTests.length > 0) {
        const lastTest = userData.anxietyTests[userData.anxietyTests.length - 1];
        lastTestElement.textContent = `Último test: ${lastTest.date.toDate().toLocaleDateString()} - Puntuación: ${lastTest.score}`;
    }
}

// Mostrar mensajes al usuario
function showMessage(type, message) {
    const messageContainer = document.getElementById('authMessages');
    if (!messageContainer) return;
    
    const messageElement = document.createElement('div');
    messageElement.className = `message ${type}`;
    messageElement.textContent = message;
    
    messageContainer.innerHTML = '';
    messageContainer.appendChild(messageElement);
    
    // Auto-eliminar después de 5 segundos
    setTimeout(() => {
        messageElement.remove();
    }, 5000);
}

// Guardar resultados de test de ansiedad para usuario autenticado
async function saveAnxietyTestResult(score, interpretation, date = new Date()) {
    if (!currentUser) return false;
    
    try {
        const userRef = db.collection('users').doc(currentUser.uid);
        
        // Obtener datos actuales
        const doc = await userRef.get();
        if (!doc.exists) return false;
        
        const userData = doc.data();
        const anxietyTests = userData.anxietyTests || [];
        
        // Añadir nuevo test
        anxietyTests.push({
            score,
            interpretation,
            date
        });
        
        // Actualizar documento
        await userRef.update({
            anxietyTests
        });
        
        return true;
    } catch (error) {
        console.error('Error al guardar resultado del test:', error);
        return false;
    }
}

// Hacer disponible globalmente
window.saveAnxietyTestResult = saveAnxietyTestResult;

// Verificar si el usuario está autenticado
function isUserAuthenticated() {
    return currentUser !== null;
}

// Obtener usuario actual
function getCurrentUser() {
    return currentUser;
}

// Hacer disponible globalmente
window.isUserAuthenticated = isUserAuthenticated;
window.getCurrentUser = getCurrentUser;
window.loginWithGoogle = loginWithGoogle;
window.logoutUser = logoutUser;