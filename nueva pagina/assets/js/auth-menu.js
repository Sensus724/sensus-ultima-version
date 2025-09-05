// Funcionalidad para el menú de autenticación

document.addEventListener('DOMContentLoaded', function() {
    initAuthMenu();
});

// Función para mostrar mensajes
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

function initAuthMenu() {
    // Verificar si el usuario está autenticado
    firebase.auth().onAuthStateChanged(function(user) {
        updateAuthMenu(user);
    });
    
    // Inicializar botones de autenticación en el menú
    setupAuthMenuButtons();
}

function updateAuthMenu(user) {
    const authMenuContainer = document.getElementById('authMenuContainer');
    const mobileAuthMenuContainer = document.getElementById('mobileAuthMenuContainer');
    
    if (!authMenuContainer) return;
    
    if (user) {
        // Usuario autenticado - mostrar menú de usuario
        const userInitial = user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase();
        const userPhotoURL = user.photoURL;
        
        const userMenuHTML = `
            <div class="user-menu">
                <div class="user-avatar">
                    ${userPhotoURL ? 
                        `<img src="${userPhotoURL}" alt="${user.displayName || user.email}">` : 
                        `<div class="user-avatar-placeholder">${userInitial}</div>`
                    }
                </div>
                <div class="user-dropdown">
                    <div class="user-dropdown-item">
                        <i class="fas fa-user"></i>
                        <span>Mi Perfil</span>
                    </div>
                    <div class="user-dropdown-item">
                        <i class="fas fa-chart-line"></i>
                        <span>Mis Resultados</span>
                    </div>
                    <div class="user-dropdown-divider"></div>
                    <div class="user-dropdown-item" id="logoutBtn">
                        <i class="fas fa-sign-out-alt"></i>
                        <span>Cerrar Sesión</span>
                    </div>
                </div>
            </div>
        `;
        
        authMenuContainer.innerHTML = userMenuHTML;
        
        // Versión móvil
        if (mobileAuthMenuContainer) {
            const mobileUserMenuHTML = `
                <div class="mobile-user-info">
                    <div class="user-avatar">
                        ${userPhotoURL ? 
                            `<img src="${userPhotoURL}" alt="${user.displayName || user.email}">` : 
                            `<div class="user-avatar-placeholder">${userInitial}</div>`
                        }
                    </div>
                    <div class="mobile-user-details">
                        <span class="mobile-user-name">${user.displayName || user.email}</span>
                    </div>
                </div>
                <div class="mobile-auth-menu">
                    <a href="#" class="mobile-menu-item">
                        <i class="fas fa-user"></i>
                        <span>Mi Perfil</span>
                    </a>
                    <a href="#" class="mobile-menu-item">
                        <i class="fas fa-chart-line"></i>
                        <span>Mis Resultados</span>
                    </a>
                    <a href="#" class="mobile-menu-item" id="mobileLogoutBtn">
                        <i class="fas fa-sign-out-alt"></i>
                        <span>Cerrar Sesión</span>
                    </a>
                </div>
            `;
            
            mobileAuthMenuContainer.innerHTML = mobileUserMenuHTML;
            
            // Evento para cerrar sesión en móvil
            document.getElementById('mobileLogoutBtn').addEventListener('click', function(e) {
                e.preventDefault();
                logoutUser(window.sensusAuth);
            });
        }
        
        // Evento para cerrar sesión
        document.getElementById('logoutBtn').addEventListener('click', function() {
            logoutUser(window.sensusAuth);
        });
        
    } else {
        // Usuario no autenticado - mostrar botones de login/registro
        const authButtonsHTML = `
            <div class="auth-menu">
                <div class="auth-menu-buttons">
                    <button class="auth-btn login-btn" id="menuLoginBtn">
                        <i class="fas fa-sign-in-alt"></i> Iniciar Sesión
                    </button>
                    <button class="auth-btn register-btn" id="menuRegisterBtn">
                        <i class="fas fa-user-plus"></i> Registrarse
                    </button>
                </div>
            </div>
        `;
        
        authMenuContainer.innerHTML = authButtonsHTML;
        
        // Versión móvil
        if (mobileAuthMenuContainer) {
            const mobileAuthButtonsHTML = `
                <div class="mobile-auth-menu">
                    <button class="auth-btn login-btn" id="mobileMenuLoginBtn">
                        <i class="fas fa-sign-in-alt"></i> Iniciar Sesión
                    </button>
                    <button class="auth-btn register-btn" id="mobileMenuRegisterBtn">
                        <i class="fas fa-user-plus"></i> Registrarse
                    </button>
                </div>
            `;
            
            mobileAuthMenuContainer.innerHTML = mobileAuthButtonsHTML;
            
            // Eventos para móvil
            document.getElementById('mobileMenuLoginBtn').addEventListener('click', function() {
                openAuthModal('loginModal');
            });
            
            document.getElementById('mobileMenuRegisterBtn').addEventListener('click', function() {
                openAuthModal('registerModal');
            });
        }
        
        // Eventos para los botones
        document.getElementById('menuLoginBtn').addEventListener('click', function() {
            openAuthModal('loginModal');
        });
        
        document.getElementById('menuRegisterBtn').addEventListener('click', function() {
            openAuthModal('registerModal');
        });
    }
}

function setupAuthMenuButtons() {
    // Esta función se llama cuando se inicializa el menú
    // y configura los eventos para los botones de autenticación
    
    // Botón de logout
    document.addEventListener('click', function(e) {
        if (e.target && e.target.closest('#logoutBtn')) {
            e.preventDefault();
            firebase.auth().signOut().then(() => {
                console.log('Usuario ha cerrado sesión');
                showMessage('success', 'Has cerrado sesión correctamente');
            }).catch((error) => {
                console.error('Error al cerrar sesión:', error);
                showMessage('error', 'Error al cerrar sesión');
            });
        }
    });
}

function openAuthModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        setTimeout(() => {
            modal.classList.add('active');
        }, 10);
    } else {
        console.error(`Modal con ID ${modalId} no encontrado`);
    }
}