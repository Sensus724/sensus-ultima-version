// Script para desplegar la aplicación a Firebase
const { execSync } = require('child_process');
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

// Función para ejecutar comandos
function runCommand(command, directory = '.') {
  try {
    console.log(`${colors.cyan}Ejecutando: ${colors.bright}${command}${colors.reset}`);
    execSync(command, { stdio: 'inherit', cwd: directory });
    return true;
  } catch (error) {
    console.error(`${colors.red}Error al ejecutar: ${command}${colors.reset}`);
    console.error(error.message);
    return false;
  }
}

// Función principal de despliegue
async function deploy() {
  console.log(`\n${colors.bright}${colors.cyan}=== INICIANDO DESPLIEGUE DE SENSUS APP ===${colors.reset}\n`);
  
  // 1. Instalar dependencias del backend
  console.log(`\n${colors.yellow}Instalando dependencias del backend...${colors.reset}`);
  if (!runCommand('npm install', './backend')) {
    return;
  }
  
  // 2. Verificar configuración de Firebase
  if (!fs.existsSync('./.firebaserc')) {
    console.error(`${colors.red}Error: No se encontró el archivo .firebaserc${colors.reset}`);
    console.log(`${colors.yellow}Ejecuta: firebase init para configurar tu proyecto${colors.reset}`);
    return;
  }
  
  // 3. Desplegar funciones (backend)
  console.log(`\n${colors.yellow}Desplegando funciones (backend)...${colors.reset}`);
  if (!runCommand('firebase deploy --only functions')) {
    return;
  }
  
  // 4. Desplegar hosting (frontend)
  console.log(`\n${colors.yellow}Desplegando hosting (frontend)...${colors.reset}`);
  if (!runCommand('firebase deploy --only hosting')) {
    return;
  }
  
  // 5. Desplegar reglas de Firestore
  console.log(`\n${colors.yellow}Desplegando reglas de Firestore...${colors.reset}`);
  if (!runCommand('firebase deploy --only firestore')) {
    return;
  }
  
  console.log(`\n${colors.bright}${colors.green}=== DESPLIEGUE COMPLETADO CON ÉXITO ===${colors.reset}`);
  console.log(`${colors.green}Tu aplicación está ahora disponible en Firebase.${colors.reset}\n`);
}

// Ejecutar el despliegue
deploy().catch(error => {
  console.error(`${colors.red}Error durante el despliegue:${colors.reset}`, error);
  process.exit(1);
});