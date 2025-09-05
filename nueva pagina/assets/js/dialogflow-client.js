// Dialogflow Client para Sensus

class DialogflowClient {
    constructor(projectId) {
        this.projectId = projectId || 'sensus-chatbot';
        this.sessionId = this.generateSessionId();
        this.apiEndpoint = 'https://dialogflow.googleapis.com/v2';
        this.languageCode = 'es';
    }

    // Generar un ID de sesión único para cada usuario
    generateSessionId() {
        // Usar un ID almacenado si existe
        let sessionId = localStorage.getItem('dialogflow_session_id');
        
        // Si no existe, crear uno nuevo
        if (!sessionId) {
            sessionId = 'sensus-' + Date.now() + '-' + Math.random().toString(36).substring(2, 15);
            localStorage.setItem('dialogflow_session_id', sessionId);
        }
        
        return sessionId;
    }

    // Detectar intención a partir del texto del usuario
    async detectIntent(text) {
        try {
            // En un entorno real, esta solicitud debería hacerse a través de un backend
            // para proteger las credenciales de API
            const response = await fetch('/api/dialogflow', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text,
                    sessionId: this.sessionId,
                    languageCode: this.languageCode
                })
            });

            if (!response.ok) {
                throw new Error(`Error en la respuesta: ${response.status}`);
            }

            const data = await response.json();
            return this.processDialogflowResponse(data);
        } catch (error) {
            console.error('Error al comunicarse con Dialogflow:', error);
            return {
                text: 'Lo siento, estoy teniendo problemas para procesar tu mensaje. Por favor, intenta de nuevo más tarde.',
                intent: 'error',
                parameters: {}
            };
        }
    }

    // Procesar la respuesta de Dialogflow
    processDialogflowResponse(response) {
        // En un entorno de desarrollo sin backend real, simulamos la respuesta
        // En producción, esto procesaría la respuesta real de la API
        if (!response.queryResult) {
            return this.getFallbackResponse();
        }

        return {
            text: response.queryResult.fulfillmentText,
            intent: response.queryResult.intent.displayName,
            parameters: response.queryResult.parameters
        };
    }

    // Respuesta de fallback para modo de desarrollo o cuando hay errores
    getFallbackResponse() {
        const fallbackResponses = [
            'Lo siento, no he podido entender tu mensaje. ¿Podrías reformularlo?',
            'Parece que estoy teniendo dificultades para procesar tu consulta. ¿Puedes intentar con otras palabras?',
            'No estoy seguro de entender lo que necesitas. ¿Podrías ser más específico?'
        ];

        const randomIndex = Math.floor(Math.random() * fallbackResponses.length);
        return {
            text: fallbackResponses[randomIndex],
            intent: 'fallback',
            parameters: {}
        };
    }

    // Método para simular respuestas de Dialogflow en desarrollo
    simulateResponse(text) {
        // Mapeo simple de palabras clave a intenciones
        const keywords = {
            'ansiedad': { intent: 'info_ansiedad', response: 'La ansiedad es una respuesta natural del cuerpo ante situaciones de estrés. Cuando es excesiva, puede convertirse en un trastorno. ¿Te gustaría saber más sobre tipos específicos de ansiedad?' },
            'síntomas': { intent: 'sintomas_ansiedad', response: 'Los síntomas comunes de ansiedad incluyen preocupación excesiva, inquietud, tensión muscular, problemas de sueño, dificultad para concentrarse y síntomas físicos como palpitaciones o sudoración.' },
            'test': { intent: 'solicitar_test', response: 'Tenemos varios tests disponibles para evaluar tu nivel de ansiedad. El test de Hamilton es una herramienta validada científicamente. ¿Te gustaría realizar este test ahora?' },
            'ayuda': { intent: 'solicitar_ayuda', response: 'Si necesitas ayuda profesional, te recomendamos visitar nuestra sección de "Ayuda Terapéutica" donde encontrarás recursos y contactos de profesionales especializados.' },
            'técnicas': { intent: 'tecnicas_relajacion', response: 'La respiración diafragmática es muy efectiva para reducir la ansiedad. Inhala lentamente por la nariz contando hasta 4, mantén el aire contando hasta 2, y exhala por la boca contando hasta 6. ¿Te gustaría conocer más técnicas?' },
            'hola': { intent: 'saludo', response: '¡Hola! Soy el asistente virtual de Sensus. Estoy aquí para ayudarte con información sobre ansiedad, técnicas de relajación, o guiarte a través de nuestros recursos. ¿En qué puedo ayudarte hoy?' }
        };

        // Buscar coincidencias en el texto
        const lowerText = text.toLowerCase();
        for (const [keyword, data] of Object.entries(keywords)) {
            if (lowerText.includes(keyword)) {
                return {
                    text: data.response,
                    intent: data.intent,
                    parameters: {}
                };
            }
        }

        // Si no hay coincidencias, devolver respuesta por defecto
        return this.getFallbackResponse();
    }
}

// Exportar la clase para su uso en otros archivos
window.DialogflowClient = DialogflowClient;