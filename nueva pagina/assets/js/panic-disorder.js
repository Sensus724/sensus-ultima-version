/**
 * Funcionalidad para el Test de Trastorno de Pánico
 */

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar partículas
    if (document.getElementById('particles-panic')) {
        particlesJS('particles-panic', {
            particles: {
                number: { value: 80, density: { enable: true, value_area: 800 } },
                color: { value: '#9351b7' },
                shape: { type: 'circle', stroke: { width: 0, color: '#000000' }, polygon: { nb_sides: 5 } },
                opacity: { value: 0.5, random: false, anim: { enable: false, speed: 1, opacity_min: 0.1, sync: false } },
                size: { value: 3, random: true, anim: { enable: false, speed: 40, size_min: 0.1, sync: false } },
                line_linked: { enable: true, distance: 150, color: '#9351b7', opacity: 0.4, width: 1 },
                move: { enable: true, speed: 2, direction: 'none', random: false, straight: false, out_mode: 'out', bounce: false, attract: { enable: false, rotateX: 600, rotateY: 1200 } }
            },
            interactivity: {
                detect_on: 'canvas',
                events: { onhover: { enable: true, mode: 'grab' }, onclick: { enable: true, mode: 'push' }, resize: true },
                modes: {
                    grab: { distance: 140, line_linked: { opacity: 1 } },
                    bubble: { distance: 400, size: 40, duration: 2, opacity: 8, speed: 3 },
                    repulse: { distance: 200, duration: 0.4 },
                    push: { particles_nb: 4 },
                    remove: { particles_nb: 2 }
                }
            },
            retina_detect: true
        });
    }

    // Elementos del DOM
    const startTestBtn = document.getElementById('startTest');
    const panicForm = document.getElementById('panicForm');
    const testResults = document.getElementById('testResults');
    const totalScoreElement = document.getElementById('totalScore');
    const resultTextElement = document.getElementById('resultText');
    const recommendationsListElement = document.getElementById('recommendationsList');
    const activitiesTasksElement = document.getElementById('activitiesTasks');
    const retakeTestBtn = document.getElementById('retakeTest');

    // Total de preguntas en el test
    const totalQuestions = 15;

    // Iniciar el test
    if (startTestBtn) {
        startTestBtn.addEventListener('click', function() {
            document.querySelector('.test-intro').style.display = 'none';
            panicForm.style.display = 'block';
            testResults.style.display = 'none';
            window.scrollTo(0, 0);
        });
    }

    // Volver a realizar el test
    if (retakeTestBtn) {
        retakeTestBtn.addEventListener('click', function() {
            panicForm.reset();
            panicForm.style.display = 'block';
            testResults.style.display = 'none';
            window.scrollTo(0, 0);
        });
    }

    // Procesar el formulario
    if (panicForm) {
        panicForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Calcular puntuación total
            let totalScore = 0;
            let answers = {};
            
            for (let i = 1; i <= totalQuestions; i++) {
                const selectedOption = document.querySelector(`input[name="q${i}"]:checked`);
                if (selectedOption) {
                    const value = parseInt(selectedOption.value);
                    totalScore += value;
                    answers[`q${i}`] = value;
                }
            }
            
            // Mostrar puntuación
            totalScoreElement.textContent = totalScore;
            
            // Interpretación del resultado
            let resultText = '';
            let recommendations = [];
            let activities = '';
            
            // Rangos de interpretación (máximo posible: 60 puntos)
            if (totalScore <= 10) {
                resultText = 'Síntomas mínimos o ausentes de trastorno de pánico. Es poco probable que estés experimentando un trastorno de pánico en este momento.';
                recommendations = [
                    'Continúa con tus actividades diarias normales.',
                    'Mantén hábitos saludables como ejercicio regular y una buena higiene del sueño.',
                    'Practica técnicas de relajación preventivas para mantener tu bienestar emocional.'
                ];
                activities = `
                    <h4>Actividades Recomendadas</h4>
                    <div class="activities-container">
                        <div class="activity-card">
                            <i class="fas fa-heart activity-icon"></i>
                            <h5>Autocuidado</h5>
                            <p>Dedica tiempo a actividades que disfrutes y te relajen.</p>
                        </div>
                        <div class="activity-card">
                            <i class="fas fa-running activity-icon"></i>
                            <h5>Ejercicio Regular</h5>
                            <p>Mantén una rutina de actividad física moderada.</p>
                        </div>
                        <div class="activity-card">
                            <i class="fas fa-book activity-icon"></i>
                            <h5>Educación</h5>
                            <p>Aprende sobre técnicas de manejo del estrés como medida preventiva.</p>
                        </div>
                    </div>
                `;
            } else if (totalScore <= 20) {
                resultText = 'Síntomas leves de trastorno de pánico. Podrías estar experimentando algunos síntomas de ansiedad que, aunque no constituyen un trastorno de pánico completo, merecen atención.';
                recommendations = [
                    'Aprende técnicas básicas de respiración y relajación.',
                    'Identifica posibles desencadenantes de tu ansiedad.',
                    'Considera hablar con un profesional si los síntomas persisten o empeoran.',
                    'Mantén un diario de ansiedad para registrar patrones y situaciones que generan malestar.'
                ];
                activities = `
                    <h4>Actividades Recomendadas</h4>
                    <div class="activities-container">
                        <div class="activity-card">
                            <i class="fas fa-wind activity-icon"></i>
                            <h5>Respiración Diafragmática</h5>
                            <p>Practica respiración profunda durante 5 minutos, 3 veces al día.</p>
                        </div>
                        <div class="activity-card">
                            <i class="fas fa-pen activity-icon"></i>
                            <h5>Diario de Ansiedad</h5>
                            <p>Registra situaciones, pensamientos y sensaciones cuando te sientas ansioso.</p>
                        </div>
                        <div class="activity-card">
                            <i class="fas fa-moon activity-icon"></i>
                            <h5>Rutina de Sueño</h5>
                            <p>Establece horarios regulares para dormir y despertar.</p>
                        </div>
                    </div>
                `;
            } else if (totalScore <= 30) {
                resultText = 'Síntomas moderados de trastorno de pánico. Es posible que estés experimentando ataques de pánico ocasionales o síntomas significativos de ansiedad que podrían estar afectando tu calidad de vida.';
                recommendations = [
                    'Busca apoyo profesional para una evaluación más detallada.',
                    'Aprende y practica técnicas de manejo de la ansiedad y el pánico.',
                    'Considera unirte a un grupo de apoyo para personas con trastornos de ansiedad.',
                    'Evita la cafeína, el alcohol y otras sustancias que puedan exacerbar los síntomas.',
                    'Establece una rutina diaria que incluya tiempo para la relajación y el autocuidado.'
                ];
                activities = `
                    <h4>Actividades Recomendadas</h4>
                    <div class="activities-container">
                        <div class="activity-card">
                            <i class="fas fa-brain activity-icon"></i>
                            <h5>Reestructuración Cognitiva</h5>
                            <p>Identifica y desafía pensamientos catastróficos relacionados con el pánico.</p>
                        </div>
                        <div class="activity-card">
                            <i class="fas fa-user-friends activity-icon"></i>
                            <h5>Busca Apoyo</h5>
                            <p>Comparte tus experiencias con personas de confianza o grupos de apoyo.</p>
                        </div>
                        <div class="activity-card">
                            <i class="fas fa-heartbeat activity-icon"></i>
                            <h5>Exposición Gradual</h5>
                            <p>Enfrenta gradualmente situaciones que evitas debido al miedo a los ataques de pánico.</p>
                        </div>
                    </div>
                `;
            } else if (totalScore <= 40) {
                resultText = 'Síntomas moderados a graves de trastorno de pánico. Es muy probable que estés experimentando ataques de pánico recurrentes y significativos que están impactando considerablemente en tu vida diaria.';
                recommendations = [
                    'Busca ayuda profesional lo antes posible para una evaluación y tratamiento adecuados.',
                    'Considera opciones de tratamiento como la terapia cognitivo-conductual, que ha demostrado ser efectiva para el trastorno de pánico.',
                    'Aprende técnicas específicas para manejar los ataques de pánico cuando ocurren.',
                    'Establece una red de apoyo con familiares y amigos que entiendan tu condición.',
                    'Mantén un estilo de vida saludable que incluya ejercicio regular, alimentación balanceada y descanso adecuado.'
                ];
                activities = `
                    <h4>Actividades Recomendadas</h4>
                    <div class="activities-container">
                        <div class="activity-card">
                            <i class="fas fa-hands activity-icon"></i>
                            <h5>Técnica 5-4-3-2-1</h5>
                            <p>Durante un ataque, nombra 5 cosas que ves, 4 que puedes tocar, 3 que oyes, 2 que hueles y 1 que saboreas.</p>
                        </div>
                        <div class="activity-card">
                            <i class="fas fa-walking activity-icon"></i>
                            <h5>Caminata Consciente</h5>
                            <p>Practica caminar prestando atención plena a cada paso y a tu entorno.</p>
                        </div>
                        <div class="activity-card">
                            <i class="fas fa-book-medical activity-icon"></i>
                            <h5>Psicoeducación</h5>
                            <p>Aprende sobre el ciclo del pánico y cómo funciona la respuesta de lucha o huida.</p>
                        </div>
                    </div>
                `;
            } else {
                resultText = 'Síntomas graves de trastorno de pánico. Estás experimentando un nivel severo de síntomas de pánico que probablemente están causando un deterioro significativo en tu funcionamiento diario y calidad de vida.';
                recommendations = [
                    'Busca ayuda profesional inmediata. Un psicólogo o psiquiatra especializado en trastornos de ansiedad puede ofrecerte el tratamiento adecuado.',
                    'Considera un enfoque de tratamiento integral que puede incluir terapia, y en algunos casos, medicación bajo supervisión médica.',
                    'Aprende a reconocer los primeros signos de un ataque de pánico y aplica técnicas de manejo inmediatas.',
                    'Establece un plan de crisis con tu terapeuta y personas cercanas para momentos de intenso pánico.',
                    'Prioriza tu recuperación y bienestar, ajustando temporalmente tus responsabilidades si es necesario.'
                ];
                activities = `
                    <h4>Actividades Recomendadas</h4>
                    <div class="activities-container">
                        <div class="activity-card">
                            <i class="fas fa-calendar-check activity-icon"></i>
                            <h5>Plan de Acción</h5>
                            <p>Desarrolla un plan detallado con pasos específicos para manejar los ataques de pánico.</p>
                        </div>
                        <div class="activity-card">
                            <i class="fas fa-user-md activity-icon"></i>
                            <h5>Terapia Regular</h5>
                            <p>Mantén sesiones consistentes con un profesional especializado en trastornos de ansiedad.</p>
                        </div>
                        <div class="activity-card">
                            <i class="fas fa-balance-scale activity-icon"></i>
                            <h5>Equilibrio Vital</h5>
                            <p>Reorganiza tus actividades para reducir el estrés y priorizar tu recuperación.</p>
                        </div>
                    </div>
                `;
            }
            
            // Mostrar resultados
            resultTextElement.textContent = resultText;
            
            // Mostrar recomendaciones
            recommendationsListElement.innerHTML = '';
            recommendations.forEach(recommendation => {
                const li = document.createElement('li');
                li.textContent = recommendation;
                recommendationsListElement.appendChild(li);
            });
            
            // Mostrar actividades
            activitiesTasksElement.innerHTML = activities;
            
            // Mostrar sección de resultados
            panicForm.style.display = 'none';
            testResults.style.display = 'block';
            window.scrollTo(0, 0);
            
            // Guardar resultado en la base de datos si el usuario está autenticado
            if (window.apiService && window.apiService.authService && window.apiService.authService.isAuthenticated()) {
                const user = window.apiService.authService.getCurrentUser();
                
                // Crear objeto con los datos del resultado
                const testResult = {
                    userId: user.id,
                    testType: 'panic',
                    testName: 'Test de Trastorno de Pánico',
                    date: new Date().toISOString(),
                    answers: answers,
                    score: totalScore,
                    interpretation: resultText,
                    recommendations: recommendations,
                    activities: activities,
                    category: 'panic'
                };
                
                // Mostrar mensaje de estado
                const statusMessage = document.createElement('div');
                statusMessage.className = 'status-message';
                statusMessage.textContent = 'Guardando resultado...';
                testResults.appendChild(statusMessage);
                
                // Guardar en la base de datos
                window.apiService.testResult.saveTestResult(testResult)
                    .then(response => {
                        if (response.success) {
                            statusMessage.textContent = 'Resultado guardado correctamente';
                            statusMessage.className = 'status-message success';
                            
                            // Ocultar mensaje después de 3 segundos
                            setTimeout(() => {
                                statusMessage.style.display = 'none';
                            }, 3000);
                        } else {
                            statusMessage.textContent = 'Error al guardar el resultado: ' + response.message;
                            statusMessage.className = 'status-message error';
                        }
                    })
                    .catch(error => {
                        statusMessage.textContent = 'Error al guardar el resultado';
                        statusMessage.className = 'status-message error';
                        console.error('Error al guardar resultado:', error);
                    });
            } else if (window.apiService) {
                // Si el usuario no está autenticado, mostrar mensaje
                const loginMessage = document.createElement('div');
                loginMessage.className = 'login-message';
                loginMessage.innerHTML = '<p>Inicia sesión para guardar tus resultados y hacer seguimiento de tu progreso.</p><button class="login-btn" id="loginPrompt">Iniciar Sesión</button>';
                testResults.appendChild(loginMessage);
                
                // Agregar evento al botón de inicio de sesión
                document.getElementById('loginPrompt').addEventListener('click', function() {
                    // Abrir modal de inicio de sesión
                    if (typeof showLoginModal === 'function') {
                        showLoginModal();
                    }
                });
            }
        });
    }
});