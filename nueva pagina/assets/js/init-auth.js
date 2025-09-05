// Inicialización de componentes de autenticación para Sensus

// Función para inicializar los modales de autenticación
function initAuth() {
    // Obtener referencias a los botones de autenticación
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const profileBtn = document.getElementById('profileBtn');
    const closeModalBtns = document.querySelectorAll('.close-modal');
    const switchAuthLinks = document.querySelectorAll('.switch-auth');
    
    // Obtener referencias a los modales
    const loginModal = document.getElementById('loginModal');
    const registerModal = document.getElementById('registerModal');
    
    // Función para abrir un modal
    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden'; // Evitar scroll en el fondo
        }
    }
    
    // Función para cerrar todos los modales
    function closeAllModals() {
        const modals = document.querySelectorAll('.auth-modal');
        modals.forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = ''; // Restaurar scroll
    }
    
    // Configurar eventos para abrir modales
    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openModal('loginModal');
        });
    }
    
    if (registerBtn) {
        registerBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openModal('registerModal');
        });
    }
    
    if (profileBtn) {
        profileBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openModal('profileModal');
        });
    }
    
    // Configurar eventos para cerrar modales
    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });
    
    // Cerrar modal al hacer clic fuera del contenido
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('auth-modal')) {
            closeAllModals();
        }
    });
    
    // Configurar eventos para cambiar entre modales
    switchAuthLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetModal = link.getAttribute('data-target');
            closeAllModals();
            setTimeout(() => {
                openModal(targetModal + 'Modal');
            }, 100);
        });
    });
    
    // Validación de contraseña en tiempo real
    const passwordInput = document.getElementById('registerPassword');
    const confirmPasswordInput = document.getElementById('registerPasswordConfirm');
    const strengthMeter = document.querySelector('.strength-meter');
    const strengthText = document.querySelector('.strength-text');
    
    if (passwordInput) {
        passwordInput.addEventListener('input', () => {
            const password = passwordInput.value;
            const strength = checkPasswordStrength(password);
            updatePasswordStrengthUI(strength);
        });
    }
    
    if (confirmPasswordInput && passwordInput) {
        confirmPasswordInput.addEventListener('input', () => {
            validatePasswordMatch(passwordInput.value, confirmPasswordInput.value);
        });
    }
    
    // Función para verificar la fuerza de la contraseña
    function checkPasswordStrength(password) {
        let strength = 0;
        
        // Longitud mínima
        if (password.length >= 8) strength += 25;
        
        // Contiene números
        if (/\d/.test(password)) strength += 25;
        
        // Contiene letras minúsculas y mayúsculas
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 25;
        
        // Contiene caracteres especiales
        if (/[^a-zA-Z0-9]/.test(password)) strength += 25;
        
        return strength;
    }
    
    // Actualizar UI de fuerza de contraseña
    function updatePasswordStrengthUI(strength) {
        if (!strengthMeter || !strengthText) return;
        
        strengthMeter.style.width = strength + '%';
        
        if (strength < 25) {
            strengthMeter.style.backgroundColor = '#ff4d4d';
            strengthText.textContent = 'Muy débil';
        } else if (strength < 50) {
            strengthMeter.style.backgroundColor = '#ffa64d';
            strengthText.textContent = 'Débil';
        } else if (strength < 75) {
            strengthMeter.style.backgroundColor = '#ffff4d';
            strengthText.textContent = 'Moderada';
        } else {
            strengthMeter.style.backgroundColor = '#4dff4d';
            strengthText.textContent = 'Fuerte';
        }
    }
    
    // Validar que las contraseñas coincidan
    function validatePasswordMatch(password, confirmPassword) {
        if (!confirmPasswordInput) return;
        
        if (password === confirmPassword) {
            confirmPasswordInput.setCustomValidity('');
        } else {
            confirmPasswordInput.setCustomValidity('Las contraseñas no coinciden');
        }
    }
    
    // Inicializar validación del formulario de registro
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => {
            if (passwordInput && confirmPasswordInput) {
                if (passwordInput.value !== confirmPasswordInput.value) {
                    e.preventDefault();
                    alert('Las contraseñas no coinciden');
                    return false;
                }
                
                const strength = checkPasswordStrength(passwordInput.value);
                if (strength < 50) {
                    e.preventDefault();
                    alert('La contraseña es demasiado débil. Debe contener al menos 8 caracteres, incluyendo números, letras mayúsculas y minúsculas.');
                    return false;
                }
            }
        });
    }
    
    // Inicializar funcionalidad de recuperación de contraseña
    const forgotPasswordLink = document.querySelector('.forgot-password');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            const email = prompt('Ingresa tu correo electrónico para recuperar tu contraseña:');
            if (email && email.trim() !== '') {
                // Aquí se implementaría la lógica de recuperación de contraseña
                alert(`Se ha enviado un correo de recuperación a ${email}`);
            }
        });
    }
    
    // Inicializar botones de login social
    const socialButtons = document.querySelectorAll('.social-btn');
    socialButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.classList.contains('google')) {
                // Llamar a la función de login con Google
                loginWithGoogle(window.sensusAuth, window.sensusDB);
            } else if (button.classList.contains('facebook')) {
                // Por ahora, mostrar mensaje de que está en desarrollo
                alert('Funcionalidad de login con Facebook en desarrollo');
            }
        });
    });
    
    console.log('Componentes de autenticación inicializados correctamente');
}

// Hacer disponible globalmente
window.initAuth = initAuth;