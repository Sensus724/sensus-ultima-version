/**
 * Gestión del tema oscuro/claro para Sensus
 */

// Función para inicializar el tema
function initTheme() {
    const themeToggle = document.querySelector('.theme-toggle');
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Comprobar si hay un tema guardado en localStorage
    const currentTheme = localStorage.getItem('theme');
    
    // Si hay un tema guardado, aplicarlo
    if (currentTheme) {
        document.body.setAttribute('data-theme', currentTheme);
        updateThemeIcon(currentTheme);
    } else if (prefersDarkScheme.matches) {
        // Si el usuario prefiere el tema oscuro en su sistema
        document.body.setAttribute('data-theme', 'dark');
        updateThemeIcon('dark');
    }
    
    // Evento para cambiar el tema
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            let theme = 'light';
            
            // Si el tema actual es claro o no hay tema, cambiar a oscuro
            if (!document.body.getAttribute('data-theme') || 
                document.body.getAttribute('data-theme') === 'light') {
                theme = 'dark';
            }
            
            // Guardar el tema en localStorage
            localStorage.setItem('theme', theme);
            
            // Aplicar el tema
            document.body.setAttribute('data-theme', theme);
            
            // Actualizar el icono
            updateThemeIcon(theme);
        });
    }
}

// Función para actualizar el icono del botón de tema
function updateThemeIcon(theme) {
    const themeToggle = document.querySelector('.theme-toggle i');
    if (themeToggle) {
        if (theme === 'dark') {
            themeToggle.className = 'fas fa-sun';
        } else {
            themeToggle.className = 'fas fa-moon';
        }
    }
}

// Inicializar el tema cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', initTheme);