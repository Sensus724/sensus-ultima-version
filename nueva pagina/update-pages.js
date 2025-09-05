/**
 * Script para actualizar las rutas en todas las páginas secundarias
 * Este script debe ejecutarse con Node.js
 */

const fs = require('fs');
const path = require('path');

// Colores para la consola
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

// Directorio de páginas
const pagesDir = path.join(__dirname, 'pages');
const indexFile = path.join(__dirname, 'index.html');

// Obtener el footer estándar del index.html
function getStandardFooter() {
    try {
        const indexContent = fs.readFileSync(indexFile, 'utf8');
        const footerMatch = indexContent.match(/<footer class="main-footer">([\s\S]*?)<\/footer>/i);
        
        if (footerMatch && footerMatch[0]) {
            // Ajustar rutas relativas en el footer para páginas secundarias
            let footerContent = footerMatch[0];
            footerContent = footerContent.replace(/href="assets\//g, 'href="../assets/');
            footerContent = footerContent.replace(/src="assets\//g, 'src="../assets/');
            return footerContent;
        }
        
        console.error(`${colors.yellow}No se pudo extraer el footer del index.html${colors.reset}`);
        return null;
    } catch (error) {
        console.error(`${colors.red}Error al leer el archivo index.html:${colors.reset}`, error);
        return null;
    }
}

// Obtener el menú profesional del index.html
function getProfessionalMenu() {
    try {
        const indexContent = fs.readFileSync(indexFile, 'utf8');
        const navMatch = indexContent.match(/<header class="main-header">([\s\S]*?)<\/header>/i);
        
        if (navMatch && navMatch[0]) {
            // Ajustar rutas relativas en el menú para páginas secundarias
            let navContent = navMatch[0];
            navContent = navContent.replace(/href="assets\//g, 'href="../assets/');
            navContent = navContent.replace(/src="assets\//g, 'src="../assets/');
            navContent = navContent.replace(/href="index.html"/g, 'href="../index.html"');
            navContent = navContent.replace(/href="pages\//g, 'href="');
            return navContent;
        }
        
        console.error(`${colors.yellow}No se pudo extraer el menú del index.html${colors.reset}`);
        return null;
    } catch (error) {
        console.error(`${colors.red}Error al leer el archivo index.html:${colors.reset}`, error);
        return null;
    }
}

// Función para actualizar una página HTML
function updatePage(filePath) {
    console.log(`${colors.cyan}Actualizando:${colors.reset} ${filePath}`);
    
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Obtener el footer estándar y el menú profesional
        const standardFooter = getStandardFooter();
        const professionalMenu = getProfessionalMenu();
        
        // Actualizar rutas CSS
        content = content.replace(
            /<link rel="stylesheet" href="styles\.css">/g,
            '<link rel="stylesheet" href="../assets/css/styles.css">\n    <link rel="stylesheet" href="../assets/css/auth.css">\n    <link rel="stylesheet" href="../assets/css/chatbot.css">\n    <link rel="stylesheet" href="../assets/css/modern.css">\n    <link rel="stylesheet" href="../assets/css/custom-color.css">\n    <link rel="stylesheet" href="../assets/css/theme.css">\n    <link rel="stylesheet" href="../assets/css/animations.css">\n    <link rel="stylesheet" href="../assets/css/auth-menu.css">\n    <link rel="stylesheet" href="../assets/css/menu-pro.css">'
        );
        
        // Actualizar favicon
        content = content.replace(
            /<link rel="icon" href="favicon\.png" type="image\/png">/g,
            '<link rel="icon" href="../assets/images/favicon.png" type="image/png">'
        );
        
        // Añadir particles.js y particles-config.js en el head
        content = content.replace(
            /<\/head>/,
            '    <!-- Particles.js -->\n    <script src="../assets/js/particles.min.js"></script>\n    <script src="../assets/js/particles-config.js"></script>\n    <!-- Firebase SDK -->\n    <script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js"></script>\n    <script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-auth-compat.js"></script>\n    <script src="https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore-compat.js"></script>\n</head>'
        );
        
        // Reemplazar el header/menú con el menú profesional
        if (professionalMenu) {
            const headerRegex = /<header class="main-header">([\s\S]*?)<\/header>/i;
            if (headerRegex.test(content)) {
                content = content.replace(headerRegex, professionalMenu);
            }
        }
        
        // Asegurarse de que existe un div para partículas en la sección hero
        if (!content.includes('particles-js') && !content.includes('particles-anxiety')) {
            // Buscar la sección hero
            const heroRegex = /<section class="hero-section">([\s\S]*?)<\/section>/i;
            if (heroRegex.test(content)) {
                content = content.replace(heroRegex, (match) => {
                    // Extraer el nombre de la página del nombre del archivo
                    const pageName = path.basename(filePath, '.html');
                    const particlesId = `particles-${pageName}`;
                    
                    // Insertar el div de partículas al principio de la sección hero
                    return match.replace(/<section class="hero-section">/i, 
                        `<section class="hero-section">\n    <div id="${particlesId}" class="particles-container"></div>`);
                });
            }
        }
        
        // Reemplazar el footer con el footer estándar
        if (standardFooter) {
            const footerRegex = /<footer class="main-footer">[\s\S]*?<\/footer>/i;
            if (footerRegex.test(content)) {
                content = content.replace(footerRegex, standardFooter);
            } else {
                // Si no hay footer, añadirlo antes del cierre del body
                content = content.replace(/<\/body>/i, `${standardFooter}\n</body>`);
            }
        }
        
        // Añadir componentes de autenticación y chatbot antes del footer
        if (!content.includes('authComponentsContainer')) {
            content = content.replace(
                /<footer class="main-footer">/,
                '<!-- Componentes de Autenticación -->\n    <div id="authComponentsContainer"></div>\n\n    <!-- Componente de Chatbot -->\n    <div id="chatbotComponentContainer"></div>\n\n    <footer class="main-footer">'
            );
        }
        
        // Actualizar scripts
        content = content.replace(
            /<script src="script\.js"><\/script>/g,
            '<script src="../database/config.js"></script>\n    <script src="../assets/js/script.js"></script>\n    <script src="../assets/js/auth.js"></script>\n    <script src="../assets/js/init-auth.js"></script>\n    <script src="../assets/js/auth-menu.js"></script>\n    <script src="../assets/js/chatbot.js"></script>\n    <script src="../assets/js/theme.js"></script>\n    <script src="../assets/js/modern.js"></script>'
        );
        
        // Añadir carga de componentes
        content = content.replace(
            /<\/body>/,
            `    <script>
        // Cargar componentes
        document.addEventListener('DOMContentLoaded', function() {
            // Cargar componentes de autenticación
            fetch('../components/auth-forms.html')
                .then(response => response.text())
                .then(html => {
                    document.getElementById('authComponentsContainer').innerHTML = html;
                    // Inicializar autenticación después de cargar componentes
                    if (typeof initAuth === 'function') {
                        initAuth();
                    }
                });

            // Cargar componente de chatbot
            fetch('../components/chatbot.html')
                .then(response => response.text())
                .then(html => {
                    document.getElementById('chatbotComponentContainer').innerHTML = html;
                    // Inicializar chatbot después de cargar componente
                    if (typeof initChatbot === 'function') {
                        initChatbot();
                    }
                });
                
            // Inicializar partículas
            if (typeof particlesJS === 'function') {
                // Detectar qué contenedor de partículas existe en la página
                const pageElements = document.querySelectorAll('[id^="particles-"]');
                pageElements.forEach(element => {
                    if (window.initializeParticles && element.id) {
                        window.initializeParticles(element.id);
                    }
                });
            }
        });
    </script>
</body>`
        );
        
        // Guardar cambios
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`${colors.green}✓ Actualizado:${colors.reset} ${filePath}`);
        
    } catch (error) {
        console.error(`${colors.red}Error al actualizar ${filePath}:${colors.reset}`, error);
    }
}

// Función para actualizar el index.html
function updateIndexPage() {
    console.log(`${colors.cyan}Actualizando index.html...${colors.reset}`);
    
    try {
        let content = fs.readFileSync(indexFile, 'utf8');
        
        // Añadir particles.js y particles-config.js en el head si no existen
        if (!content.includes('particles-config.js')) {
            content = content.replace(
                /<\/head>/,
                '    <!-- Particles.js -->\n    <script src="assets/js/particles.min.js"></script>\n    <script src="assets/js/particles-config.js"></script>\n</head>'
            );
        }
        
        // Asegurarse de que existe un div para partículas en la sección hero
        if (!content.includes('particles-js')) {
            // Buscar la sección hero
            const heroRegex = /<section class="hero-section">([\s\S]*?)<\/section>/i;
            if (heroRegex.test(content)) {
                content = content.replace(heroRegex, (match) => {
                    // Insertar el div de partículas al principio de la sección hero
                    return match.replace(/<section class="hero-section">/i, 
                        `<section class="hero-section">\n    <div id="particles-js" class="particles-container"></div>`);
                });
            }
        }
        
        // Añadir inicialización de partículas en el script de carga de componentes
        if (!content.includes('initializeParticles')) {
            content = content.replace(
                /document\.addEventListener\('DOMContentLoaded', function\(\) \{([\s\S]*?)\}\);/,
                (match, p1) => {
                    return `document.addEventListener('DOMContentLoaded', function() {${p1}
            // Inicializar partículas
            if (typeof particlesJS === 'function') {
                // Detectar qué contenedor de partículas existe en la página
                const pageElements = document.querySelectorAll('[id^="particles-"]');
                pageElements.forEach(element => {
                    if (window.initializeParticles && element.id) {
                        window.initializeParticles(element.id);
                    }
                });
            }
        });`;
                }
            );
        }
        
        // Guardar cambios
        fs.writeFileSync(indexFile, content, 'utf8');
        console.log(`${colors.green}✓ Actualizado:${colors.reset} index.html`);
        
    } catch (error) {
        console.error(`${colors.red}Error al actualizar index.html:${colors.reset}`, error);
    }
}

// Función principal para actualizar todas las páginas
function updateAllPages() {
    console.log(`${colors.bright}${colors.cyan}=== Iniciando actualización de páginas ===${colors.reset}\n`);
    
    // Primero actualizar index.html
    updateIndexPage();
    
    // Luego procesar todas las páginas HTML en el directorio pages
    fs.readdir(pagesDir, (err, files) => {
        if (err) {
            console.error(`${colors.red}Error al leer el directorio de páginas:${colors.reset}`, err);
            return;
        }
        
        // Filtrar solo archivos HTML
        const htmlFiles = files.filter(file => file.endsWith('.html'));
        
        console.log(`${colors.cyan}Encontrados ${htmlFiles.length} archivos HTML para actualizar.${colors.reset}\n`);
        
        // Actualizar cada archivo
        htmlFiles.forEach(file => {
            const filePath = path.join(pagesDir, file);
            updatePage(filePath);
        });
        
        console.log(`\n${colors.bright}${colors.green}=== Actualización completada ===${colors.reset}`);
        console.log(`\n${colors.yellow}Ejecute este script con Node.js:${colors.reset} node update-pages.js`);
    });
}

// Iniciar el proceso de actualización
updateAllPages();