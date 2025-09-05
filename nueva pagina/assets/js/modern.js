/**
 * Mejoras de interactividad con JavaScript moderno para Sensus
 */

// Función para inicializar las mejoras de interactividad
function initModernInteractivity() {
    // Inicializar animaciones al hacer scroll
    initScrollAnimations();
    
    // Inicializar efectos de hover en tarjetas
    initCardHoverEffects();
    
    // Inicializar tooltips
    initTooltips();
    
    // Inicializar contadores
    initCounters();
    
    // Inicializar validación de formularios
    initFormValidation();
}

// Función para inicializar animaciones al hacer scroll
function initScrollAnimations() {
    const animatedElements = document.querySelectorAll('.animate-on-scroll');
    
    // Si no hay elementos para animar, salir
    if (animatedElements.length === 0) return;
    
    // Configurar el observador de intersección
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Obtener la animación del atributo data-animation o usar fadeInUp por defecto
                const animation = entry.target.dataset.animation || 'fadeInUp';
                entry.target.classList.add('animated', animation);
                
                // Dejar de observar el elemento una vez animado
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1, // Activar cuando al menos el 10% del elemento es visible
        rootMargin: '0px 0px -50px 0px' // Margen negativo para activar un poco antes
    });
    
    // Observar todos los elementos
    animatedElements.forEach(element => {
        observer.observe(element);
    });
}

// Función para inicializar efectos de hover en tarjetas
function initCardHoverEffects() {
    const cards = document.querySelectorAll('.feature-card, .team-card, .testimonial, .pricing-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.classList.add('card-hover');
        });
        
        card.addEventListener('mouseleave', function() {
            this.classList.remove('card-hover');
        });
    });
}

// Función para inicializar tooltips
function initTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        // Crear el elemento tooltip
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = element.dataset.tooltip;
        
        // Posicionar el tooltip
        element.addEventListener('mouseenter', function() {
            document.body.appendChild(tooltip);
            const rect = element.getBoundingClientRect();
            
            // Posicionar el tooltip encima del elemento
            tooltip.style.top = `${rect.top - tooltip.offsetHeight - 10 + window.scrollY}px`;
            tooltip.style.left = `${rect.left + (rect.width / 2) - (tooltip.offsetWidth / 2)}px`;
            
            // Mostrar el tooltip con animación
            setTimeout(() => {
                tooltip.classList.add('tooltip-visible');
            }, 10);
        });
        
        // Ocultar el tooltip
        element.addEventListener('mouseleave', function() {
            tooltip.classList.remove('tooltip-visible');
            
            // Eliminar el tooltip del DOM después de la animación
            setTimeout(() => {
                if (tooltip.parentNode) {
                    tooltip.parentNode.removeChild(tooltip);
                }
            }, 300);
        });
    });
}

// Función para inicializar contadores
function initCounters() {
    const counters = document.querySelectorAll('.counter');
    
    // Si no hay contadores, salir
    if (counters.length === 0) return;
    
    // Configurar el observador de intersección
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.dataset.target);
                const duration = parseInt(counter.dataset.duration || 2000);
                const increment = target / (duration / 16); // 60fps
                
                let current = 0;
                const updateCounter = () => {
                    current += increment;
                    if (current < target) {
                        counter.textContent = Math.ceil(current);
                        requestAnimationFrame(updateCounter);
                    } else {
                        counter.textContent = target;
                    }
                };
                
                updateCounter();
                
                // Dejar de observar el contador una vez iniciado
                observer.unobserve(counter);
            }
        });
    }, {
        threshold: 0.5 // Activar cuando al menos el 50% del elemento es visible
    });
    
    // Observar todos los contadores
    counters.forEach(counter => {
        observer.observe(counter);
    });
}

// Función para inicializar validación de formularios
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        // Excluir formularios que ya tienen validación (como los de autenticación)
        if (form.classList.contains('auth-form')) return;
        
        const inputs = form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            // Añadir evento de validación al perder el foco
            input.addEventListener('blur', function() {
                validateInput(this);
            });
            
            // Añadir evento de validación al cambiar (para selects)
            if (input.tagName === 'SELECT') {
                input.addEventListener('change', function() {
                    validateInput(this);
                });
            }
        });
        
        // Validar el formulario al enviarlo
        form.addEventListener('submit', function(event) {
            let isValid = true;
            
            inputs.forEach(input => {
                if (!validateInput(input)) {
                    isValid = false;
                }
            });
            
            if (!isValid) {
                event.preventDefault();
                
                // Mostrar mensaje de error
                const errorMessage = document.createElement('div');
                errorMessage.className = 'form-error-message';
                errorMessage.textContent = 'Por favor, corrige los errores en el formulario.';
                
                // Eliminar mensajes de error anteriores
                const oldErrorMessage = form.querySelector('.form-error-message');
                if (oldErrorMessage) {
                    form.removeChild(oldErrorMessage);
                }
                
                form.insertBefore(errorMessage, form.firstChild);
                
                // Hacer scroll al primer error
                const firstError = form.querySelector('.input-error');
                if (firstError) {
                    firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }
        });
    });
}

// Función para validar un input
function validateInput(input) {
    // Si el input no tiene el atributo required, considerarlo válido
    if (!input.hasAttribute('required')) return true;
    
    let isValid = true;
    const errorElement = input.nextElementSibling;
    
    // Eliminar clases de error anteriores
    input.classList.remove('input-error');
    if (errorElement && errorElement.classList.contains('input-error-message')) {
        errorElement.remove();
    }
    
    // Validar según el tipo de input
    if (input.value.trim() === '') {
        isValid = false;
        showInputError(input, 'Este campo es obligatorio');
    } else if (input.type === 'email' && !validateEmail(input.value)) {
        isValid = false;
        showInputError(input, 'Por favor, introduce un email válido');
    } else if (input.type === 'tel' && !validatePhone(input.value)) {
        isValid = false;
        showInputError(input, 'Por favor, introduce un teléfono válido');
    } else if (input.type === 'url' && !validateUrl(input.value)) {
        isValid = false;
        showInputError(input, 'Por favor, introduce una URL válida');
    } else if (input.minLength && input.value.length < input.minLength) {
        isValid = false;
        showInputError(input, `Este campo debe tener al menos ${input.minLength} caracteres`);
    } else if (input.maxLength && input.value.length > input.maxLength) {
        isValid = false;
        showInputError(input, `Este campo debe tener como máximo ${input.maxLength} caracteres`);
    }
    
    return isValid;
}

// Función para mostrar un error en un input
function showInputError(input, message) {
    input.classList.add('input-error');
    
    const errorElement = document.createElement('div');
    errorElement.className = 'input-error-message';
    errorElement.textContent = message;
    
    input.parentNode.insertBefore(errorElement, input.nextSibling);
}

// Función para validar un email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Función para validar un teléfono
function validatePhone(phone) {
    const re = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
    return re.test(phone);
}

// Función para validar una URL
function validateUrl(url) {
    try {
        new URL(url);
        return true;
    } catch (e) {
        return false;
    }
}

// Inicializar las mejoras de interactividad cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', initModernInteractivity);