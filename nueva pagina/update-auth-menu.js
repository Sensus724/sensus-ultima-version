// Script para actualizar todas las páginas HTML con el nuevo menú de autenticación

const fs = require('fs');
const path = require('path');

// Directorios a procesar
const directories = [
    path.join(__dirname),
    path.join(__dirname, 'pages')
];

// Patrones de reemplazo
const replacements = [
    {
        // Agregar CSS de auth-menu
        search: /<link rel="stylesheet" href="(.*?)animations\.css">/,
        replace: (match, p1) => `<link rel="stylesheet" href="${p1}animations.css">\n    <link rel="stylesheet" href="${p1.replace('animations', 'auth-menu')}.css">`
    },
    {
        // Reemplazar auth-container por auth-menu-container
        search: /<div class="auth-container" id="authContainer">\s*<!-- Los botones de autenticación se cargarán dinámicamente con JavaScript -->\s*<\/div>/g,
        replace: `<div id="authMenuContainer" class="auth-menu-container">\n                    <!-- Los botones de autenticación del menú se cargarán dinámicamente con JavaScript -->\n                </div>`
    },
    {
        // Reemplazar mobileAuthItem por mobileAuthMenuContainer
        search: /<li class="mobile-nav-item mobile-auth-item" id="mobileAuthItem">\s*<!-- Los botones de autenticación móvil se cargarán dinámicamente con JavaScript -->\s*<\/li>/g,
        replace: `<li class="mobile-nav-item mobile-auth-item" id="mobileAuthMenuContainer">\n                <!-- Los botones de autenticación móvil se cargarán dinámicamente con JavaScript -->\n            </li>`
    },
    {
        // Agregar script de auth-menu.js
        search: /<script src="(.*?)init-auth\.js"><\/script>/,
        replace: (match, p1) => `<script src="${p1}init-auth.js"></script>\n    <script src="${p1}auth-menu.js"></script>`
    }
];

// Función para procesar un archivo HTML
function processFile(filePath) {
    // Verificar si es un archivo HTML
    if (!filePath.endsWith('.html')) return;
    
    console.log(`Procesando: ${filePath}`);
    
    // Leer el contenido del archivo
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Aplicar reemplazos
    replacements.forEach(({ search, replace }) => {
        content = content.replace(search, replace);
    });
    
    // Guardar el archivo modificado
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Actualizado: ${filePath}`);
}

// Procesar todos los archivos en los directorios
directories.forEach(dir => {
    const files = fs.readdirSync(dir);
    files.forEach(file => {
        const filePath = path.join(dir, file);
        if (fs.statSync(filePath).isFile()) {
            processFile(filePath);
        }
    });
});

console.log('¡Actualización completada!');