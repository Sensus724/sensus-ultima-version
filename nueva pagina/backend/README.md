# Sensus Backend API

Este es el backend para la aplicación Sensus, que proporciona servicios de API para la autenticación de usuarios y la gestión de evaluaciones psicológicas.

## Estructura del Proyecto

```
backend/
├── config/             # Configuración de la aplicación
│   ├── db.config.js    # Utilidades para la base de datos
│   └── firebase.config.js # Configuración de Firebase
├── controllers/        # Controladores de la API
│   ├── auth.controller.js # Controlador de autenticación
│   └── evaluation.controller.js # Controlador de evaluaciones
├── middleware/         # Middleware personalizado
│   └── auth.middleware.js # Middleware de autenticación
├── models/             # Modelos de datos (si es necesario)
├── routes/             # Rutas de la API
│   ├── auth.routes.js  # Rutas de autenticación
│   └── evaluation.routes.js # Rutas de evaluaciones
├── .env.example        # Ejemplo de variables de entorno
├── package.json        # Dependencias y scripts
├── README.md           # Documentación
└── server.js           # Punto de entrada de la aplicación
```

## Requisitos Previos

- Node.js (v14 o superior)
- Cuenta de Firebase con Firestore y Authentication habilitados

## Instalación

1. Clona este repositorio
2. Instala las dependencias:

```bash
cd backend
npm install
```

3. Crea un archivo `.env` basado en `.env.example` y configura tus variables de entorno:

```bash
cp .env.example .env
# Edita el archivo .env con tus credenciales de Firebase
```

## Ejecución

```bash
# Modo desarrollo
npm run dev

# Modo producción
npm start
```

El servidor se ejecutará en `http://localhost:5000` por defecto.

## API Endpoints

### Autenticación

- `POST /api/auth/register` - Registrar un nuevo usuario
- `POST /api/auth/login` - Iniciar sesión
- `GET /api/auth/profile` - Obtener perfil del usuario (requiere autenticación)

### Evaluaciones

#### Rutas públicas

- `GET /api/evaluations/public` - Obtener todas las evaluaciones públicas
- `GET /api/evaluations/public/:id` - Obtener una evaluación pública por ID
- `GET /api/evaluations/public/type/:type` - Obtener evaluaciones públicas por tipo

#### Rutas protegidas (requieren autenticación)

- `GET /api/evaluations` - Obtener todas las evaluaciones
- `GET /api/evaluations/me` - Obtener evaluaciones del usuario actual
- `GET /api/evaluations/:id` - Obtener una evaluación por ID
- `POST /api/evaluations` - Crear una nueva evaluación
- `PUT /api/evaluations/:id` - Actualizar una evaluación existente
- `DELETE /api/evaluations/:id` - Eliminar una evaluación

#### Rutas para administradores

- `GET /api/evaluations/user/:userId` - Obtener evaluaciones de un usuario específico

## Autenticación

La API utiliza autenticación basada en tokens JWT. Para acceder a las rutas protegidas, incluye el token en el encabezado de la solicitud:

```
Authorization: Bearer <tu_token_jwt>
```

## Base de Datos

El backend utiliza Firebase Firestore como base de datos. Las colecciones principales son:

- `users` - Información de los usuarios
- `evaluations` - Datos de las evaluaciones psicológicas

## Desarrollo

Para contribuir al desarrollo:

1. Crea una rama para tu característica: `git checkout -b feature/nueva-caracteristica`
2. Realiza tus cambios y haz commit: `git commit -m 'Añadir nueva característica'`
3. Envía tus cambios: `git push origin feature/nueva-caracteristica`
4. Crea un Pull Request