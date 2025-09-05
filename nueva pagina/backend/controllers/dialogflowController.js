// Controlador para manejar las solicitudes a Dialogflow
const { SessionsClient } = require('@google-cloud/dialogflow');
const { struct } = require('pb-util');

// Configuración de Dialogflow
const projectId = process.env.DIALOGFLOW_PROJECT_ID;
const sessionClient = new SessionsClient({
    keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
});

/**
 * Detecta la intención del usuario a partir del texto enviado
 * @param {Object} req - Objeto de solicitud Express
 * @param {Object} res - Objeto de respuesta Express
 */
exports.detectIntent = async (req, res) => {
    try {
        const { text, sessionId, languageCode = 'es' } = req.body;
        
        if (!text || !sessionId) {
            return res.status(400).json({ 
                success: false, 
                error: 'Se requiere texto y sessionId' 
            });
        }

        // Formato de la sesión: projects/PROJECT_ID/agent/sessions/SESSION_ID
        const sessionPath = sessionClient.projectAgentSessionPath(
            projectId,
            sessionId
        );

        // Configurar la solicitud a Dialogflow
        const request = {
            session: sessionPath,
            queryInput: {
                text: {
                    text: text,
                    languageCode: languageCode,
                },
            },
        };

        // Enviar solicitud a Dialogflow
        const responses = await sessionClient.detectIntent(request);
        const result = responses[0].queryResult;

        // Formatear la respuesta
        const response = {
            fulfillmentText: result.fulfillmentText,
            intent: result.intent ? result.intent.displayName : 'fallback',
            confidence: result.intentDetectionConfidence,
            parameters: struct.decode(result.parameters) || {},
            contexts: result.outputContexts || []
        };

        return res.status(200).json({
            success: true,
            data: response
        });

    } catch (error) {
        console.error('Error al procesar la solicitud de Dialogflow:', error);
        return res.status(500).json({
            success: false,
            error: 'Error al procesar la solicitud de Dialogflow'
        });
    }
};

/**
 * Endpoint para verificar el estado de la conexión con Dialogflow
 * @param {Object} req - Objeto de solicitud Express
 * @param {Object} res - Objeto de respuesta Express
 */
exports.checkStatus = async (req, res) => {
    try {
        // Verificar que las credenciales estén configuradas
        if (!process.env.GOOGLE_APPLICATION_CREDENTIALS || !process.env.DIALOGFLOW_PROJECT_ID) {
            return res.status(500).json({
                success: false,
                error: 'Credenciales de Dialogflow no configuradas'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Conexión con Dialogflow configurada correctamente'
        });
    } catch (error) {
        console.error('Error al verificar el estado de Dialogflow:', error);
        return res.status(500).json({
            success: false,
            error: 'Error al verificar el estado de Dialogflow'
        });
    }
};