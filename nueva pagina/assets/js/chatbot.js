// Chatbot interactivo para Sensus

class SensusBot {
    constructor() {
        this.container = null;
        this.chatHistory = [];
        this.isOpen = false;
        this.initialized = false;
        this.dialogflowClient = null;
        this.sessionId = null;
        
        // Respuestas predefinidas (fallback si Dialogflow no está disponible)
        this.responses = {
            greeting: [
                "¡Hola! Soy el Asistente Sensus, tu guía virtual especializado en salud mental. ¿En qué puedo ayudarte hoy?",
                "¡Bienvenido a Sensus! Estoy aquí para responder tus preguntas sobre ansiedad, salud mental y guiarte a través de nuestros recursos.",
                "Hola, soy tu asistente virtual de Sensus. ¿Tienes alguna pregunta sobre ansiedad, necesitas realizar una evaluación o buscas técnicas de manejo?"
            ],
            anxiety: [
                "La ansiedad es una respuesta natural del cuerpo ante situaciones de estrés. Sin embargo, cuando es excesiva o persistente, puede convertirse en un trastorno. En nuestra sección de 'Tipos de Ansiedad' puedes encontrar información detallada sobre cada tipo.",
                "Existen diferentes tipos de ansiedad, como el Trastorno de Ansiedad Generalizada, Trastorno de Pánico, Fobias, Ansiedad Social, entre otros. Cada uno tiene características específicas que puedes consultar en nuestra página de 'Tipos de Ansiedad'.",
                "Los síntomas comunes de ansiedad incluyen preocupación excesiva, inquietud, tensión muscular, problemas de sueño, dificultad para concentrarse y síntomas físicos como palpitaciones o sudoración. Si experimentas estos síntomas, te recomendamos realizar nuestra evaluación.",
                "La ansiedad puede manifestarse de diferentes formas en cada persona. Algunos experimentan principalmente síntomas físicos, mientras que otros tienen más síntomas cognitivos como pensamientos negativos recurrentes. Nuestra plataforma te ayuda a identificar tu tipo específico de ansiedad."
            ],
            help: [
                "Si necesitas ayuda profesional, te recomendamos visitar nuestra sección de 'Ayuda Terapéutica' donde encontrarás recursos y contactos de profesionales especializados en trastornos de ansiedad.",
                "Existen diferentes opciones de tratamiento para la ansiedad, como terapia cognitivo-conductual, terapia de aceptación y compromiso, medicación y técnicas de relajación. Un profesional puede ayudarte a determinar qué es lo más adecuado para tu caso específico.",
                "En situaciones de crisis, es importante buscar ayuda inmediata. Puedes contactar a una línea de ayuda o acudir a un servicio de emergencias. Recuerda que pedir ayuda es un signo de fortaleza, no de debilidad.",
                "La terapia psicológica ha demostrado ser muy efectiva para tratar los trastornos de ansiedad. En nuestra sección de 'Ayuda Terapéutica' puedes encontrar información sobre diferentes enfoques terapéuticos y cómo acceder a ellos."
            ],
            test: [
                "Nuestra evaluación basada en la escala de Hamilton te ayudará a determinar tu nivel de ansiedad. Puedes acceder a ella desde la sección 'Evaluación'. Los resultados te darán una idea clara de la severidad de tus síntomas.",
                "El test de Hamilton es una herramienta validada científicamente para evaluar la severidad de la ansiedad. Te tomará aproximadamente 10 minutos completarlo y te proporcionará información valiosa sobre tu estado actual.",
                "Después de realizar el test, recibirás recomendaciones personalizadas según tu nivel de ansiedad. Esta información puede ser útil para compartir con un profesional de la salud mental.",
                "Además del test de Hamilton, pronto tendremos disponibles otras evaluaciones especializadas para diferentes tipos de ansiedad. Te recomendamos crear una cuenta para guardar tus resultados y seguir tu progreso."
            ],
            techniques: [
                "La respiración diafragmática es una técnica efectiva para reducir la ansiedad. Inhala lentamente por la nariz contando hasta 4, mantén el aire contando hasta 2, y exhala por la boca contando hasta 6. Repite este ciclo durante 5 minutos.",
                "La meditación mindfulness puede ayudarte a manejar la ansiedad. Consiste en prestar atención plena al momento presente, sin juzgar. Comienza con sesiones cortas de 5 minutos e incrementa gradualmente el tiempo.",
                "El ejercicio físico regular es beneficioso para reducir la ansiedad. Incluso una caminata de 20 minutos puede tener efectos positivos en tu estado de ánimo y nivel de ansiedad. Intenta incorporar actividad física a tu rutina diaria.",
                "La técnica de relajación muscular progresiva consiste en tensar y luego relajar diferentes grupos musculares. Comienza por los pies y ve subiendo hasta la cabeza. Esta técnica ayuda a reducir la tensión física asociada con la ansiedad.",
                "Mantener un diario de ansiedad puede ayudarte a identificar desencadenantes y patrones. Anota situaciones que te generan ansiedad, tus pensamientos, sensaciones físicas y nivel de ansiedad del 1 al 10. Con el tiempo, podrás reconocer patrones y trabajar en ellos."
            ],
            registration: [
                "Registrarte en Sensus te permite guardar tus resultados de evaluaciones, acceder a recursos exclusivos y recibir recomendaciones personalizadas. Puedes hacerlo fácilmente desde el botón 'Registrarse' en la esquina superior derecha.",
                "Al crear una cuenta en Sensus, podrás hacer un seguimiento de tu progreso a lo largo del tiempo y acceder a todas nuestras herramientas de manera personalizada. El proceso de registro es rápido y seguro.",
                "Para aprovechar al máximo nuestra plataforma, te recomendamos crear una cuenta. Esto te permitirá guardar tus resultados, recibir contenido personalizado y conectar con profesionales si lo necesitas."
            ],
            default: [
                "Lo siento, no tengo información específica sobre eso. ¿Puedo ayudarte con algo relacionado con ansiedad, evaluación o técnicas de manejo?",
                "No estoy seguro de entender tu pregunta. ¿Podrías reformularla o preguntar sobre ansiedad, evaluación o recursos de ayuda?",
                "Esa es una buena pregunta, pero está fuera de mi conocimiento actual. ¿Hay algo más en lo que pueda ayudarte relacionado con ansiedad o salud mental?",
                "Estoy especializado en temas de ansiedad y salud mental. Si tu pregunta está relacionada con estos temas, intenta reformularla. Si necesitas información sobre otros temas, te recomiendo consultar otras fuentes."
            ]
        };
        
        // Palabras clave para clasificar mensajes
        this.keywords = {
            greeting: ['hola', 'buenos días', 'buenas tardes', 'buenas noches', 'saludos', 'hey', 'bienvenido'],
            anxiety: ['ansiedad', 'nervios', 'preocupación', 'angustia', 'estrés', 'pánico', 'fobia', 'miedo', 'síntomas', 'trastorno', 'ansiosa', 'ansioso'],
            help: ['ayuda', 'terapia', 'psicólogo', 'tratamiento', 'profesional', 'médico', 'emergencia', 'terapeuta', 'psiquiatra', 'consulta', 'clínica'],
            test: ['test', 'evaluación', 'hamilton', 'cuestionario', 'diagnóstico', 'resultado', 'evaluar', 'medir', 'nivel', 'severidad', 'prueba'],
            techniques: ['técnica', 'ejercicio', 'respiración', 'meditación', 'relajación', 'mindfulness', 'calma', 'diafragmática', 'muscular', 'progresiva', 'diario', 'actividad', 'física'],
            registration: ['registro', 'cuenta', 'usuario', 'registrar', 'iniciar sesión', 'login', 'contraseña', 'perfil', 'crear cuenta', 'acceder']
        };
    }
    
    // Inicializar el chatbot
    initialize() {
        if (this.initialized) return;
        
        // Crear elementos del chatbot
        this.createChatbotElements();
        
        // Añadir eventos
        this.addEventListeners();
        
        // Inicializar cliente de Dialogflow
        this.initDialogflow();
        
        // Marcar como inicializado
        this.initialized = true;
        
        console.log('SensusBot inicializado correctamente');
    }
    
    // Inicializar cliente de Dialogflow
    initDialogflow() {
        try {
            // Crear un ID de sesión único para este usuario
            this.sessionId = this.generateSessionId();
            
            // Inicializar el cliente de Dialogflow
            this.dialogflowClient = new DialogflowClient();
            console.log('Cliente Dialogflow inicializado correctamente');
        } catch (error) {
            console.error('Error al inicializar Dialogflow:', error);
            // Continuar en modo fallback con respuestas predefinidas
        }
    }
    
    // Generar ID de sesión único
    generateSessionId() {
        // Usar un ID almacenado si existe
        let sessionId = localStorage.getItem('sensus_chatbot_session');
        
        // Si no existe, crear uno nuevo
        if (!sessionId) {
            sessionId = 'sensus_' + Date.now() + '_' + Math.random().toString(36).substring(2, 9);
            localStorage.setItem('sensus_chatbot_session', sessionId);
        }
        
        return sessionId;
    }
    
    // Crear elementos del chatbot
    createChatbotElements() {
        // Contenedor principal
        this.container = document.createElement('div');
        this.container.className = 'chatbot-container';
        this.container.innerHTML = `
            <div class="chatbot-toggle">
                <i class="fas fa-comments"></i>
            </div>
            <div class="chatbot-box">
                <div class="chatbot-header">
                    <h3>SensusBot</h3>
                    <button class="chatbot-close"><i class="fas fa-times"></i></button>
                </div>
                <div class="chatbot-messages"></div>
                <div class="chatbot-input-container">
                    <input type="text" class="chatbot-input" placeholder="Escribe tu mensaje aquí...">
                    <button class="chatbot-send"><i class="fas fa-paper-plane"></i></button>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.container);
        
        // Referencias a elementos
        this.toggleButton = this.container.querySelector('.chatbot-toggle');
        this.chatBox = this.container.querySelector('.chatbot-box');
        this.messagesContainer = this.container.querySelector('.chatbot-messages');
        this.inputField = this.container.querySelector('.chatbot-input');
        this.sendButton = this.container.querySelector('.chatbot-send');
        this.closeButton = this.container.querySelector('.chatbot-close');
    }
    
    // Añadir event listeners
    addEventListeners() {
        // Abrir/cerrar chatbot
        this.toggleButton.addEventListener('click', () => this.toggleChat());
        this.closeButton.addEventListener('click', () => this.toggleChat(false));
        
        // Enviar mensaje
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.inputField.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
    }
    
    // Abrir/cerrar el chat
    toggleChat(open = null) {
        this.isOpen = open !== null ? open : !this.isOpen;
        
        if (this.isOpen) {
            this.chatBox.classList.add('open');
            this.toggleButton.classList.add('hidden');
            
            // Si es la primera vez que se abre, enviar mensaje de bienvenida
            if (this.chatHistory.length === 0) {
                setTimeout(() => {
                    this.receiveMessage(this.getRandomResponse('greeting'));
                }, 500);
            }
        } else {
            this.chatBox.classList.remove('open');
            this.toggleButton.classList.remove('hidden');
        }
    }
    
    // Enviar mensaje del usuario
    sendMessage() {
        const message = this.inputField.value.trim();
        if (!message) return;
        
        // Añadir mensaje a la interfaz
        this.addMessageToChat('user', message);
        
        // Limpiar input
        this.inputField.value = '';
        
        // Mostrar indicador de escritura
        this.showTypingIndicator();
        
        // Procesar mensaje y obtener respuesta
        if (this.dialogflowClient && this.sessionId) {
            // Usar Dialogflow si está disponible
            this.dialogflowClient.detectIntent(message, this.sessionId)
                .then(response => {
                    // Ocultar indicador de escritura
                    this.hideTypingIndicator();
                    // Mostrar respuesta de Dialogflow
                    this.receiveMessage(response.fulfillmentText || this.getRandomResponse('default'));
                })
                .catch(error => {
                    console.error('Error al procesar mensaje con Dialogflow:', error);
                    // Ocultar indicador de escritura
                    this.hideTypingIndicator();
                    // Fallback a respuestas predefinidas
                    const response = this.processMessage(message);
                    this.receiveMessage(response);
                });
        } else {
            // Fallback a respuestas predefinidas si Dialogflow no está disponible
            setTimeout(() => {
                // Ocultar indicador de escritura
                this.hideTypingIndicator();
                const response = this.processMessage(message);
                this.receiveMessage(response);
            }, 500 + Math.random() * 1000); // Simular tiempo de respuesta
        }
    }
    
    // Mostrar indicador de escritura
    showTypingIndicator() {
        // Verificar si ya existe un indicador
        if (this.container.querySelector('.typing-indicator')) return;
        
        // Crear indicador de escritura
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'chatbot-message bot-message typing-indicator';
        typingIndicator.innerHTML = `
            <div class="avatar"><i class="fas fa-robot"></i></div>
            <div class="message-content">
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        
        // Añadir al contenedor de mensajes
        this.messagesContainer.appendChild(typingIndicator);
        
        // Scroll al último mensaje
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }
    
    // Ocultar indicador de escritura
    hideTypingIndicator() {
        const typingIndicator = this.container.querySelector('.typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }
    
    // Recibir mensaje del bot
    receiveMessage(message) {
        this.addMessageToChat('bot', message);
    }
    
    // Añadir mensaje al chat
    addMessageToChat(sender, message) {
        // Crear elemento de mensaje
        const messageElement = document.createElement('div');
        messageElement.className = `chatbot-message ${sender}-message`;
        
        // Añadir avatar según el remitente
        const avatar = sender === 'bot' 
            ? '<div class="avatar"><i class="fas fa-robot"></i></div>'
            : '<div class="avatar"><i class="fas fa-user"></i></div>';
        
        messageElement.innerHTML = `
            ${avatar}
            <div class="message-content">${message}</div>
        `;
        
        // Añadir al contenedor de mensajes
        this.messagesContainer.appendChild(messageElement);
        
        // Scroll al último mensaje
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        
        // Guardar en historial
        this.chatHistory.push({
            sender,
            message,
            timestamp: new Date()
        });
    }
    
    // Procesar mensaje y determinar respuesta
    processMessage(message) {
        const lowerMessage = message.toLowerCase();
        
        // Determinar categoría del mensaje
        let category = 'default';
        let maxMatches = 0;
        
        for (const [cat, keywords] of Object.entries(this.keywords)) {
            const matches = keywords.filter(keyword => lowerMessage.includes(keyword)).length;
            if (matches > maxMatches) {
                maxMatches = matches;
                category = cat;
            }
        }
        
        // Si no hay coincidencias pero es una pregunta, usar default
        if (maxMatches === 0 && (lowerMessage.includes('?') || lowerMessage.includes('¿'))) {
            category = 'default';
        }
        
        // Obtener respuesta aleatoria de la categoría
        return this.getRandomResponse(category);
    }
    
    // Obtener respuesta aleatoria de una categoría
    getRandomResponse(category) {
        const responses = this.responses[category] || this.responses.default;
        const randomIndex = Math.floor(Math.random() * responses.length);
        return responses[randomIndex];
    }
}

// Inicializar chatbot cuando el DOM esté cargado
document.addEventListener('DOMContentLoaded', function() {
    const sensusBot = new SensusBot();
    sensusBot.initialize();
    
    // Exponer el bot globalmente para debugging
    window.sensusBot = sensusBot;
});