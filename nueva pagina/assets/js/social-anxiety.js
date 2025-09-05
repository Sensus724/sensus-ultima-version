document.addEventListener('DOMContentLoaded', function() {
    // Elemento para mostrar mensajes de estado
    var statusMessage = document.createElement('div');
    statusMessage.className = 'status-message';
    statusMessage.style.display = 'none';
    statusMessage.style.padding = '10px';
    statusMessage.style.marginTop = '10px';
    statusMessage.style.borderRadius = '5px';
    statusMessage.style.textAlign = 'center';
    statusMessage.style.fontWeight = 'bold';
    document.querySelector('.test-container').appendChild(statusMessage);
    
    function showStatusMessage(message, isError = false) {
        statusMessage.textContent = message;
        statusMessage.style.backgroundColor = isError ? '#ffdddd' : '#ddffdd';
        statusMessage.style.color = isError ? '#ff0000' : '#008800';
        statusMessage.style.display = 'block';
        setTimeout(() => {
            statusMessage.style.display = 'none';
        }, 5000);
    }
    var startTestBtn = document.getElementById('startTest');
    var testIntro = document.querySelector('.test-intro');
    var socialForm = document.getElementById('socialForm');
    var testResults = document.getElementById('testResults');
    var totalScoreSpan = document.getElementById('totalScore');
    var resultText = document.getElementById('resultText');
    var recommendationsList = document.getElementById('recommendationsList');
    var retakeTestBtn = document.getElementById('retakeTest');
    
    // Número total de preguntas en el test
    const totalQuestions = 15;

    // Crear o seleccionar el contenedor de actividades
    var activitiesDiv = document.getElementById('activitiesTasks');
    if (!activitiesDiv) {
        activitiesDiv = document.createElement('div');
        activitiesDiv.id = 'activitiesTasks';
        activitiesDiv.style.marginTop = '2rem';
        testResults.appendChild(activitiesDiv);
    }

    if (startTestBtn && socialForm && testIntro) {
        startTestBtn.addEventListener('click', function() {
            testIntro.style.display = 'none';
            socialForm.style.display = 'block';
            window.scrollTo({ top: socialForm.offsetTop - 100, behavior: 'smooth' });
        });
    }

    if (socialForm && testResults && totalScoreSpan && resultText && recommendationsList) {
        socialForm.addEventListener('submit', function(e) {
            e.preventDefault();
            let total = 0;
            
            // Recopilar respuestas individuales
            let answers = {};
            for (let i = 1; i <= totalQuestions; i++) {
                const radios = socialForm['q' + i];
                let value = null;
                if (radios instanceof NodeList || Array.isArray(radios)) {
                    for (let radio of radios) {
                        if (radio.checked) value = radio.value;
                    }
                } else if (radios) {
                    value = radios.value;
                }
                
                // Guardar la respuesta individual
                answers['q' + i] = parseInt(value, 10);
                
                total += parseInt(value, 10);
            }
            totalScoreSpan.textContent = total;
            let interpretacion = '';
            let recomendaciones = [];
            let actividades = [];
            
            // Interpretación basada en el puntaje total (máximo 60 puntos)
            if (total <= 15) {
                interpretacion = 'Ansiedad social leve o mínima.';
                recomendaciones = [
                    'Continúa practicando habilidades sociales en entornos cómodos.',
                    'Mantén un diario de situaciones sociales positivas.',
                    'Practica técnicas de respiración y relajación básicas.',
                    'Establece pequeños desafíos sociales graduales.'
                ];
                actividades = [
                    'Inicia una conversación breve con un conocido o compañero de trabajo cada día.',
                    'Practica 5 minutos de respiración profunda antes de situaciones sociales.',
                    'Asiste a un evento social pequeño con personas de confianza.',
                    'Haz una lista de tus fortalezas sociales y revísala regularmente.'
                ];
            } else if (total <= 30) {
                interpretacion = 'Ansiedad social moderada.';
                recomendaciones = [
                    'Considera aprender técnicas de terapia cognitivo-conductual.',
                    'Practica la exposición gradual a situaciones sociales temidas.',
                    'Aprende a identificar y desafiar pensamientos negativos automáticos.',
                    'Busca grupos de apoyo o talleres de habilidades sociales.'
                ];
                actividades = [
                    'Establece un objetivo social pequeño cada semana (ej. hacer una pregunta en clase).',
                    'Practica técnicas de atención plena durante 10 minutos diarios.',
                    'Lleva un registro de pensamientos negativos y reemplázalos con alternativas realistas.',
                    'Busca un grupo de interés común donde puedas practicar habilidades sociales.'
                ];
            } else if (total <= 45) {
                interpretacion = 'Ansiedad social moderada a grave.';
                recomendaciones = [
                    'Considera buscar ayuda profesional con un psicólogo o terapeuta.',
                    'Aprende técnicas específicas para manejar la ansiedad social.',
                    'Establece un plan gradual de exposición a situaciones sociales.',
                    'Practica el autocuidado y la autocompasión regularmente.'
                ];
                actividades = [
                    'Contacta a un profesional de salud mental especializado en ansiedad social.',
                    'Practica ejercicios de relajación muscular progresiva diariamente.',
                    'Establece una jerarquía de situaciones sociales temidas, de menor a mayor ansiedad.',
                    'Dedica tiempo a actividades que disfrutes y que refuercen tu autoestima.'
                ];
            } else {
                interpretacion = 'Ansiedad social grave.';
                recomendaciones = [
                    'Busca ayuda profesional lo antes posible.',
                    'Considera terapia individual con un especialista en ansiedad social.',
                    'Evalúa con un profesional si podría beneficiarte un tratamiento combinado.',
                    'Aprende a reconocer y manejar los ataques de pánico si ocurren.'
                ];
                actividades = [
                    'Programa una cita con un profesional de salud mental esta semana.',
                    'Establece una rutina diaria que incluya técnicas de manejo de ansiedad.',
                    'Identifica a una persona de confianza que pueda acompañarte en situaciones difíciles.',
                    'Aprende y practica técnicas de respiración para momentos de crisis.'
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
            
            socialForm.style.display = 'none';
            testResults.style.display = 'block';
            window.scrollTo({ top: testResults.offsetTop - 100, behavior: 'smooth' });
            
            // Guardar el resultado en la base de datos si el usuario está autenticado
            if (window.apiService && window.apiService.authService && window.apiService.authService.isAuthenticated()) {
                showStatusMessage('Guardando resultado...', false);
                
                // Crear objeto de resultado del test
                const testResult = {
                    userId: window.apiService.authService.getCurrentUser().id,
                    testType: 'social-anxiety',
                    testName: 'Test de Ansiedad Social',
                    date: new Date().toISOString(),
                    answers: answers,
                    score: total,
                    interpretation: interpretacion,
                    recommendations: recomendaciones,
                    activities: actividades,
                    category: 'anxiety'
                };
                
                // Guardar el resultado usando el API service
                window.apiService.testResult.saveTestResult(testResult)
                    .then(response => {
                        showStatusMessage('Resultado guardado correctamente', false);
                        console.log('Test result saved:', response);
                    })
                    .catch(error => {
                        showStatusMessage('Error al guardar el resultado: ' + error.message, true);
                        console.error('Error saving test result:', error);
                    });
            } else {
                console.log('Usuario no autenticado. El resultado no se guardará.');
                // Opcional: Mostrar mensaje para que el usuario inicie sesión
                const loginMessage = document.createElement('div');
                loginMessage.className = 'login-message';
                loginMessage.innerHTML = '<p>Inicia sesión para guardar tus resultados y hacer seguimiento de tu progreso.</p>';
                loginMessage.style.marginTop = '1rem';
                loginMessage.style.padding = '10px';
                loginMessage.style.backgroundColor = '#f8f9fa';
                loginMessage.style.borderRadius = '5px';
                loginMessage.style.textAlign = 'center';
                testResults.appendChild(loginMessage);
            }
        });
    }

    if (retakeTestBtn && socialForm && testResults && testIntro) {
        retakeTestBtn.addEventListener('click', function() {
            testResults.style.display = 'none';
            socialForm.reset();
            socialForm.style.display = 'block';
            activitiesDiv.innerHTML = '';
            window.scrollTo({ top: socialForm.offsetTop - 100, behavior: 'smooth' });
        });
    }
    
    // Inicializar partículas
    if (document.getElementById('particles-social')) {
        particlesJS('particles-social', {
            particles: {
                number: { value: 80, density: { enable: true, value_area: 800 } },
                color: { value: '#9351b7' },
                shape: { type: 'circle' },
                opacity: { value: 0.5, random: false },
                size: { value: 3, random: true },
                line_linked: { enable: true, distance: 150, color: '#9351b7', opacity: 0.4, width: 1 },
                move: { enable: true, speed: 2, direction: 'none', random: false, straight: false, out_mode: 'out', bounce: false }
            },
            interactivity: {
                detect_on: 'canvas',
                events: { onhover: { enable: true, mode: 'grab' }, onclick: { enable: true, mode: 'push' }, resize: true },
                modes: { grab: { distance: 140, line_linked: { opacity: 1 } }, push: { particles_nb: 4 } }
            },
            retina_detect: true
        });
    }
});