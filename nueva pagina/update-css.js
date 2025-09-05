// Script para actualizar todas las páginas HTML y agregar el nuevo archivo CSS

const fs = require('fs');
const path = require('path');

// Función para actualizar un archivo HTML
function updateHtmlFile(filePath) {
    try {
        // Leer el contenido del archivo
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Verificar si el archivo ya tiene el CSS personalizado
        if (content.includes('custom-color.css')) {
            console.log(`El archivo ${filePath} ya tiene el CSS personalizado.`);
            return;
        }
        
        // Determinar la ruta relativa al CSS según la ubicación del archivo
        let cssPath = '';
        if (filePath.includes('pages')) {
            cssPath = '../assets/css/custom-color.css';
        } else {
            cssPath = 'assets/css/custom-color.css';
        }
        
        // Buscar la última etiqueta de CSS y agregar la nueva después
        const modernCssPattern = /(<link[^>]*modern\.css[^>]*>)/i;
        const replacement = `$1\n    <link rel="stylesheet" href="${cssPath}">`;
        
        // Reemplazar en el contenido
        const updatedContent = content.replace(modernCssPattern, replacement);
        
        // Guardar el archivo actualizado
        fs.writeFileSync(filePath, updatedContent, 'utf8');
        console.log(`Archivo ${filePath} actualizado correctamente.`);
    } catch (error) {
        console.error(`Error al actualizar ${filePath}:`, error);
    }
}

// Función para procesar todos los archivos HTML en un directorio
function processDirectory(directory) {
    const files = fs.readdirSync(directory);
    
    files.forEach(file => {
        const filePath = path.join(directory, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
            // Si es un directorio, procesarlo recursivamente
            processDirectory(filePath);
        } else if (file.endsWith('.html')) {
            // Si es un archivo HTML, actualizarlo
            updateHtmlFile(filePath);
        }
    });
}

// Directorio raíz del proyecto
const rootDir = path.resolve(__dirname);

// Procesar el directorio raíz y el directorio de páginas
processDirectory(rootDir);

console.log('Actualización de archivos HTML completada.');