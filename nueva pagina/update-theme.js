/**
 * Script para actualizar todas las páginas secundarias con modern.css y theme.js
 */

const fs = require('fs');
const path = require('path');

// Directorio de páginas
const pagesDir = path.join(__dirname, 'pages');

// Función para actualizar un archivo HTML
function updateHtmlFile(filePath) {
    try {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Verificar si ya tiene modern.css
        if (!content.includes('modern.css')) {
            // Añadir modern.css después de chatbot.css
            content = content.replace(
                /<link rel="stylesheet" href="..\/(assets\/css\/chatbot\.css)">/,
                '<link rel="stylesheet" href="../$1">\n    <link rel="stylesheet" href="../assets/css/modern.css">'
            );
        }
        
        // Verificar si ya tiene theme.js
        if (!content.includes('theme.js')) {
            // Añadir theme.js después de chatbot.js
            content = content.replace(
                /<script src="..\/(assets\/js\/chatbot\.js)"><\/script>/,
                '<script src="../$1"></script>\n    <script src="../assets/js/theme.js"></script>'
            );
        }
        
        // Verificar si ya tiene modern.js
        if (!content.includes('modern.js')) {
            // Añadir modern.js después de theme.js
            content = content.replace(
                /<script src="..\/(assets\/js\/theme\.js)"><\/script>/,
                '<script src="../$1"></script>\n    <script src="../assets/js/modern.js"></script>'
            );
        }
        
        // Verificar si ya tiene el botón de cambio de tema
        if (!content.includes('theme-toggle')) {
            // Añadir el botón de cambio de tema antes del botón de menú móvil
            content = content.replace(
                /<div class="mobile-menu-toggle" id="mobileMenuToggle">/,
                '<button class="theme-toggle" aria-label="Cambiar tema">\n                    <i class="fas fa-moon"></i>\n                </button>\n                <div class="mobile-menu-toggle" id="mobileMenuToggle">'
            );
        }
        
        // Guardar el archivo actualizado
        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Actualizado: ${filePath}`);
        return true;
    } catch (error) {
        console.error(`Error al actualizar ${filePath}:`, error);
        return false;
    }
}

// Función principal
function updateAllPages() {
    try {
        // Verificar si existe el directorio de páginas
        if (!fs.existsSync(pagesDir)) {
            console.error('El directorio de páginas no existe:', pagesDir);
            return;
        }
        
        // Obtener todos los archivos HTML en el directorio de páginas
        const files = fs.readdirSync(pagesDir);
        let updatedCount = 0;
        
        for (const file of files) {
            if (path.extname(file).toLowerCase() === '.html') {
                const filePath = path.join(pagesDir, file);
                if (updateHtmlFile(filePath)) {
                    updatedCount++;
                }
            }
        }
        
        console.log(`Actualización completada. ${updatedCount} archivos actualizados.`);
    } catch (error) {
        console.error('Error al actualizar las páginas:', error);
    }
}

// Ejecutar la función principal
updateAllPages();