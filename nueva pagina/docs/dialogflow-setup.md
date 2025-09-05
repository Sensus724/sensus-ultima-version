# Configuración de Dialogflow para Sensus

Este documento proporciona instrucciones para configurar Dialogflow con el chatbot de Sensus.

## Requisitos previos

1. Una cuenta de Google Cloud Platform (GCP)
2. Proyecto creado en GCP con la API de Dialogflow habilitada
3. Credenciales de servicio para acceder a la API de Dialogflow

## Pasos para la configuración

### 1. Crear un proyecto en Google Cloud Platform

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Anota el ID del proyecto, lo necesitarás más adelante

### 2. Habilitar la API de Dialogflow

1. En la consola de GCP, ve a "APIs y servicios" > "Biblioteca"
2. Busca "Dialogflow API" y habilítala para tu proyecto

### 3. Crear una cuenta de servicio y descargar las credenciales

1. En la consola de GCP, ve a "APIs y servicios" > "Credenciales"
2. Haz clic en "Crear credenciales" y selecciona "Cuenta de servicio"
3. Completa los detalles de la cuenta de servicio y haz clic en "Crear"
4. Asigna el rol "Dialogflow API Client" a la cuenta de servicio
5. Haz clic en "Crear clave" y selecciona el formato JSON
6. Guarda el archivo JSON en un lugar seguro

### 4. Configurar las variables de entorno

1. Copia el archivo `.env.example` a `.env` en la carpeta `backend`
2. Actualiza las siguientes variables:
   ```
   DIALOGFLOW_PROJECT_ID=tu_id_de_proyecto
   GOOGLE_APPLICATION_CREDENTIALS=ruta/al/archivo/de/credenciales.json
   ```

### 5. Crear un agente en Dialogflow

1. Ve a [Dialogflow Console](https://dialogflow.cloud.google.com/)
2. Crea un nuevo agente y asócialo con tu proyecto de GCP
3. Configura los intents, entidades y respuestas según las necesidades de tu chatbot

## Estructura de intents recomendada

Para el chatbot de Sensus, se recomienda crear los siguientes intents:

1. **Saludo**: Para detectar saludos y presentar el chatbot
2. **Ansiedad_Info**: Para proporcionar información sobre ansiedad
3. **Técnicas_Relajación**: Para ofrecer técnicas de relajación
4. **Test_Hamilton**: Para guiar al usuario hacia el test de Hamilton
5. **Ayuda_Profesional**: Para ofrecer información sobre ayuda profesional
6. **Registro_Usuario**: Para ayudar con el proceso de registro
7. **Fallback**: Para manejar consultas fuera del ámbito del chatbot

## Pruebas

Para probar la integración:

1. Inicia el servidor backend: `cd backend && npm run dev`
2. Abre la aplicación en el navegador
3. Interactúa con el chatbot y verifica que las respuestas provengan de Dialogflow

## Solución de problemas

- **Error de autenticación**: Verifica que la ruta a tu archivo de credenciales sea correcta
- **Error de conexión**: Asegúrate de que la API de Dialogflow esté habilitada
- **Respuestas incorrectas**: Revisa la configuración de tus intents en Dialogflow

## Recursos adicionales

- [Documentación de Dialogflow](https://cloud.google.com/dialogflow/docs)
- [Guía de inicio rápido de Dialogflow](https://cloud.google.com/dialogflow/docs/quick/setup)
- [Mejores prácticas para diseñar chatbots](https://cloud.google.com/dialogflow/docs/best-practices)