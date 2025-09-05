/**
 * Script para verificar la conexión entre frontend y backend
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('Iniciando prueba de conexión frontend-backend...');
    
    // Crear elemento para mostrar resultados
    const testResultsContainer = document.createElement('div');
    testResultsContainer.id = 'connection-test-results';
    testResultsContainer.style.position = 'fixed';
    testResultsContainer.style.bottom = '20px';
    testResultsContainer.style.right = '20px';
    testResultsContainer.style.backgroundColor = '#f8f9fa';
    testResultsContainer.style.border = '1px solid #ddd';
    testResultsContainer.style.borderRadius = '5px';
    testResultsContainer.style.padding = '15px';
    testResultsContainer.style.boxShadow = '0 0 10px rgba(0,0,0,0.1)';
    testResultsContainer.style.zIndex = '9999';
    testResultsContainer.style.maxWidth = '400px';
    testResultsContainer.style.maxHeight = '80vh';
    testResultsContainer.style.overflowY = 'auto';
    testResultsContainer.innerHTML = '<h3 style="margin-top:0">Prueba de Conexión</h3><div id="test-results-content"></div>';
    document.body.appendChild(testResultsContainer);
    
    const resultsContent = document.getElementById('test-results-content');
    
    // Función para agregar resultado de prueba
    function addTestResult(name, success, message) {
        const resultItem = document.createElement('div');
        resultItem.style.marginBottom = '10px';
        resultItem.style.padding = '8px';
        resultItem.style.borderRadius = '4px';
        resultItem.style.backgroundColor = success ? '#d4edda' : '#f8d7da';
        resultItem.style.color = success ? '#155724' : '#721c24';
        resultItem.innerHTML = `<strong>${name}:</strong> ${message}`;
        resultsContent.appendChild(resultItem);
    }
    
    // Verificar si apiService está disponible
    if (!window.apiService) {
        addTestResult('API Service', false, 'El servicio API no está disponible. Verifica que api-service.js esté cargado correctamente.');
        return;
    } else {
        addTestResult('API Service', true, 'El servicio API está disponible.');
    }
    
    // Verificar servicios individuales
    const services = [
        { name: 'Auth Service', service: window.apiService.authService },
        { name: 'Evaluation Service', service: window.apiService.evaluationService },
        { name: 'Test Result Service', service: window.apiService.testResult }
    ];
    
    services.forEach(item => {
        if (item.service) {
            addTestResult(item.name, true, 'Servicio disponible.');
        } else {
            addTestResult(item.name, false, `El servicio ${item.name} no está disponible.`);
        }
    });
    
    // Probar conexión al backend
    addTestResult('Backend Connection', null, 'Probando conexión al backend...');
    
    // Intentar obtener evaluaciones (endpoint público)
    window.apiService.evaluationService.getAllEvaluations()
        .then(response => {
            if (response && Array.isArray(response)) {
                addTestResult('Backend Connection', true, `Conexión exitosa. Se obtuvieron ${response.length} evaluaciones.`);
            } else {
                addTestResult('Backend Connection', false, 'La respuesta del servidor no tiene el formato esperado.');
            }
        })
        .catch(error => {
            addTestResult('Backend Connection', false, `Error al conectar con el backend: ${error.message}`);
            console.error('Error de conexión:', error);
        });
    
    // Agregar botón para cerrar
    const closeButton = document.createElement('button');
    closeButton.textContent = 'Cerrar';
    closeButton.style.marginTop = '10px';
    closeButton.style.padding = '5px 10px';
    closeButton.style.backgroundColor = '#6c757d';
    closeButton.style.color = 'white';
    closeButton.style.border = 'none';
    closeButton.style.borderRadius = '4px';
    closeButton.style.cursor = 'pointer';
    closeButton.onclick = function() {
        document.body.removeChild(testResultsContainer);
    };
    testResultsContainer.appendChild(closeButton);
});