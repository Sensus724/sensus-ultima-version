document.addEventListener('DOMContentLoaded', function() {
    var startTestBtn = document.getElementById('startTest');
    var testIntro = document.querySelector('.test-intro');
    var hamiltonForm = document.getElementById('hamiltonForm');
    var testResults = document.getElementById('testResults');
    var totalScoreSpan = document.getElementById('totalScore');
    var resultText = document.getElementById('resultText');
    var recommendationsList = document.getElementById('recommendationsList');
    var retakeTestBtn = document.getElementById('retakeTest');
    var saveStatusMessage = document.createElement('div');
    saveStatusMessage.className = 'alert';
    saveStatusMessage.style.display = 'none';
    testResults.appendChild(saveStatusMessage);
    
    // Número total de preguntas en el test (actualizado a 20)
    const totalQuestions = 20;

    // Crear o seleccionar el contenedor de actividades
    var activitiesDiv = document.getElementById('activitiesTasks');
    if (!activitiesDiv) {
        activitiesDiv = document.createElement('div');
        activitiesDiv.id = 'activitiesTasks';
        activitiesDiv.style.marginTop = '2rem';
        testResults.appendChild(activitiesDiv);
    }

    if (startTestBtn && hamiltonForm && testIntro) {
        startTestBtn.addEventListener('click', function() {
            testIntro.style.display = 'none';
            hamiltonForm.style.display = 'block';
            window.scrollTo({ top: hamiltonForm.offsetTop - 100, behavior: 'smooth' });
        });
    }

    if (hamiltonForm && testResults && totalScoreSpan && resultText && recommendationsList) {
        hamiltonForm.addEventListener('submit', function(e) {
            e.preventDefault();
            let total = 0;
            for (let i = 1; i <= totalQuestions; i++) {
                const radios = hamiltonForm['q' + i];
                let value = null;
                if (radios instanceof NodeList || Array.isArray(radios)) {
                    for (let radio of radios) {
                        if (radio.checked) value = radio.value;
                    }
                } else if (radios) {
                    value = radios.value;
                }
                total += parseInt(value, 10);
            }
            totalScoreSpan.textContent = total;
            let interpretacion = '';
            let recomendaciones = [];
            let actividades = [];
            // Ajuste de rangos para el test ampliado (20 preguntas, máximo 80 puntos)
            if (total <= 25) {
                interpretacion = 'Ansiedad leve o mínima.';
                recomendaciones = [
                    'Mantén hábitos saludables de sueño y alimentación.',
                    'Practica técnicas de relajación como la respiración profunda.',
                    'Realiza actividad física regularmente.',
                    'Establece una rutina diaria que incluya tiempo para el autocuidado.'
                ];
                actividades = [
                    'Haz una caminata de 20 minutos al aire libre cada día.',
                    'Dedica 5 minutos diarios a ejercicios de respiración consciente.',
                    'Escribe tres cosas positivas que te hayan pasado hoy.',
                    'Limita el tiempo de exposición a noticias y redes sociales.'
                ];
            } else if (total <= 40) {
                interpretacion = 'Ansiedad leve a moderada.';
                recomendaciones = [
                    'Considera hablar con un profesional de la salud mental.',
                    'Continúa con técnicas de autocuidado y relajación.',
                    'Busca apoyo en familiares o amigos.',
                    'Identifica y evita los desencadenantes de tu ansiedad.'
                ];
                actividades = [
                    'Realiza una meditación guiada de 10 minutos (puedes buscar en YouTube).',
                    'Haz una lista de tus preocupaciones y clasifícalas en importantes y no importantes.',
                    'Practica una rutina de estiramientos suaves antes de dormir.',
                    'Establece límites saludables en tus relaciones personales y laborales.'
                ];
            } else if (total <= 55) {
                interpretacion = 'Ansiedad moderada a grave.';
                recomendaciones = [
                    'Consulta con un profesional de la salud mental para una evaluación más profunda.',
                    'Sigue un plan de manejo de ansiedad personalizado.',
                    'Evita el consumo de sustancias que puedan aumentar la ansiedad.',
                    'Considera técnicas de terapia cognitivo-conductual para manejar pensamientos negativos.'
                ];
                actividades = [
                    'Agenda una cita con un psicólogo o terapeuta.',
                    'Lleva un diario de emociones durante una semana.',
                    'Prueba ejercicios de relajación muscular progresiva cada noche.',
                    'Aprende a reconocer los primeros signos de un ataque de ansiedad y aplica técnicas de manejo.'
                ];
            } else {
                interpretacion = 'Ansiedad grave.';
                recomendaciones = [
                    'Busca ayuda profesional lo antes posible.',
                    'Considera terapia psicológica y/o consulta psiquiátrica.',
                    'No enfrentes la ansiedad solo, busca apoyo.',
                    'Sigue estrictamente las recomendaciones de los profesionales de salud mental.'
                ];
                actividades = [
                    'Contacta a un profesional de salud mental hoy mismo.',
                    'Informa a un familiar o amigo cercano sobre cómo te sientes.',
                    'Evita el aislamiento: intenta mantener contacto diario con alguien de confianza.',
                    'Establece un plan de seguridad para momentos de crisis.'
                ];
            }
            resultText.textContent = interpretacion;
            recommendationsList.innerHTML = '';
            recomendaciones.forEach(function(rec) {
                var li = document.createElement('li');
                li.textContent = rec;
                recommendationsList.appendChild(li);
            });
            // Mostrar actividades/tareas
            activitiesDiv.innerHTML = '<h4>Tareas o Actividades Recomendadas</h4>';
            var ul = document.createElement('ul');
            actividades.forEach(function(act) {
                var li = document.createElement('li');
                li.textContent = act;
                ul.appendChild(li);
            });
            activitiesDiv.appendChild(ul);
            hamiltonForm.style.display = 'none';
            testResults.style.display = 'block';
            window.scrollTo({ top: testResults.offsetTop - 100, behavior: 'smooth' });
            
            // Guardar resultados en la base de datos si el usuario está autenticado
            if (window.apiService && window.apiService.auth.isAuthenticated()) {
                // Recopilar las respuestas del formulario
                let answers = {};
                for (let i = 1; i <= totalQuestions; i++) {
                    const radios = hamiltonForm['q' + i];
                    let value = null;
                    if (radios instanceof NodeList || Array.isArray(radios)) {
                        for (let radio of radios) {
                            if (radio.checked) value = radio.value;
                        }
                    } else if (radios) {
                        value = radios.value;
                    }
                    answers['q' + i] = parseInt(value, 10);
                }
                
                // Obtener el usuario actual
                const currentUser = window.apiService.auth.getCurrentUser();
                
                // Crear objeto con los datos del resultado
                const testResult = {
                    userId: currentUser ? currentUser.uid : 'anonymous',
                    testType: 'hamilton',
                    testName: 'Test de Hamilton para Ansiedad',
                    answers: answers,
                    score: total,
                    interpretation: interpretacion,
                    recommendations: recomendaciones,
                    activities: actividades,
                    category: 'ansiedad'
                };
                
                // Guardar en la base de datos
                window.apiService.testResult.saveTestResult(testResult)
                    .then(response => {
                        if (response.success) {
                            saveStatusMessage.className = 'alert alert-success';
                            saveStatusMessage.textContent = 'Resultados guardados correctamente en tu perfil';
                        } else {
                            saveStatusMessage.className = 'alert alert-danger';
                            saveStatusMessage.textContent = 'Error al guardar resultados: ' + response.message;
                        }
                        saveStatusMessage.style.display = 'block';
                    })
                    .catch(error => {
                        console.error('Error al guardar resultados:', error);
                        saveStatusMessage.className = 'alert alert-danger';
                        saveStatusMessage.textContent = 'Error al guardar resultados. Por favor, inténtalo de nuevo más tarde.';
                        saveStatusMessage.style.display = 'block';
                    });
            } else {
                // Si el usuario no está autenticado, mostrar mensaje para iniciar sesión
                saveStatusMessage.className = 'alert alert-warning';
                saveStatusMessage.textContent = 'Inicia sesión para guardar tus resultados y hacer seguimiento de tu progreso.';
                saveStatusMessage.style.display = 'block';
            }
        });
    }

    if (retakeTestBtn && hamiltonForm && testResults && testIntro) {
        retakeTestBtn.addEventListener('click', function() {
            testResults.style.display = 'none';
            hamiltonForm.reset();
            hamiltonForm.style.display = 'block';
            activitiesDiv.innerHTML = '';
            window.scrollTo({ top: hamiltonForm.offsetTop - 100, behavior: 'smooth' });
        });
    }
});