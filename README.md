# 🚀 FrankSocialBoost

**Plataforma profesional para crecimiento de seguidores de Instagram con integración completa de MercadoPago Argentina**

## 📋 Descripción

FrankSocialBoost es una plataforma web completa que permite a los usuarios comprar seguidores reales de Instagram de manera segura y automatizada. La plataforma integra MercadoPago para pagos en Argentina y se conecta automáticamente con APIs SMM para la entrega de servicios.

## ✨ Características Principales

### 🎨 Frontend Moderno
- **Next.js 15** con TypeScript
- **Tailwind CSS** con efectos glassmorphism
- **Diseño responsive** y mobile-first
- **React Hook Form** para formularios optimizados
- **React Hot Toast** para notificaciones elegantes
- **Lucide Icons** para iconografía moderna

### ⚙️ Backend Robusto  
- **Node.js** con Express.js
- **MongoDB** con Mongoose para base de datos
- **JWT** para autenticación segura
- **Rate limiting** y middlewares de seguridad
- **Integración completa con APIs SMM**

### 💳 Integración de Pagos
- **MercadoPago Argentina** completamente integrado
- **Webhooks automáticos** para confirmación de pagos
- **Páginas de éxito, fallo y pendiente** personalizadas
- **Cálculo automático de precios** en pesos argentinos

### 🔄 Automatización Completa
- **Procesamiento automático** de órdenes después del pago
- **Integración con API SMM** (smmhype.com)
- **Seguimiento en tiempo real** del estado de órdenes
- **Notificaciones por email** automáticas

## 🛠️ Tecnologías Utilizadas

### Frontend
- Next.js 15
- TypeScript
- Tailwind CSS
- React Hook Form
- Axios
- React Hot Toast
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB / Mongoose
- JWT
- Bcryptjs
- Helmet (seguridad)
- CORS
- Express Rate Limit

### Servicios Externos
- **MercadoPago** - Procesamiento de pagos
- **SMM API** (smmhype.com) - Entrega de seguidores
- **MongoDB** - Base de datos

## 📁 Estructura del Proyecto

```
FrankSocialBoost/
│
├── backend/                 # Servidor Node.js
│   ├── models/             # Modelos de MongoDB
│   ├── routes/             # Rutas de la API
│   ├── services/           # Servicios (MercadoPago, SMM)
│   ├── middleware/         # Middlewares de seguridad
│   └── server.js           # Punto de entrada del servidor
│
├── frontend/               # Aplicación Next.js
│   ├── src/
│   │   ├── app/           # App Router de Next.js 15
│   │   ├── components/    # Componentes reutilizables
│   │   └── ...
│   ├── tailwind.config.js # Configuración de Tailwind
│   └── package.json
│
└── README.md              # Documentación del proyecto
```

## 🚀 Instalación y Configuración

### Prerrequisitos
- Node.js 18+ 
- MongoDB
- Cuenta de MercadoPago Argentina
- API Key de SMM service

### 1. Clonar el repositorio
```bash
git clone https://github.com/Scribax/FrankSocialBoost.git
cd FrankSocialBoost
```

### 2. Configurar el Backend
```bash
cd backend
npm install
```

Crear archivo `.env`:
```env
# Server
PORT=5000
NODE_ENV=development

# Database  
MONGODB_URI=mongodb://localhost:27017/franksocialboost

# SMM API
SMM_API_URL=https://smmhype.com/api/v2
SMM_API_KEY=tu_api_key_aqui

# MercadoPago Argentina
MERCADOPAGO_ACCESS_TOKEN=tu_access_token_aqui
MERCADOPAGO_PUBLIC_KEY=tu_public_key_aqui

# URLs
FRONTEND_URL=http://localhost:3000
WEBHOOK_URL=https://tu-dominio.com/webhook/mercadopago

# Precios (ARS)
PRICE_PER_1000_FOLLOWERS=2500
MIN_FOLLOWERS=100
MAX_FOLLOWERS=10000
```

### 3. Configurar el Frontend
```bash
cd frontend
npm install
```

Crear archivo `.env.local`:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

### 4. Iniciar los servicios
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend  
cd frontend
npm run dev
```

## 🌐 URLs de la Aplicación

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Búsqueda de órdenes**: http://localhost:3000/order-lookup
- **Página de éxito**: http://localhost:3000/success
- **Página de fallo**: http://localhost:3000/failure
- **Página pendiente**: http://localhost:3000/pending

## 📊 Funcionalidades

### Para Usuarios
- ✅ Compra de seguidores con formulario simple
- ✅ Pago seguro con MercadoPago Argentina
- ✅ Seguimiento en tiempo real de órdenes
- ✅ Búsqueda de órdenes por email
- ✅ Interfaz moderna y responsive

### Para Administradores
- ✅ Dashboard de administración
- ✅ Gestión de usuarios y órdenes
- ✅ Estadísticas y métricas
- ✅ Control de servicios SMM
- ✅ Monitoring de pagos

## 🔐 Seguridad

- **Autenticación JWT** con tokens seguros
- **Rate limiting** para prevenir abuso
- **Validación de datos** con Joi y express-validator
- **Sanitización** de inputs del usuario
- **Helmet.js** para headers de seguridad
- **CORS** configurado apropiadamente

## 💰 Configuración de Precios

Los precios se configuran en el archivo `.env` del backend:

```env
PRICE_PER_1000_FOLLOWERS=2500  # Precio base por 1000 seguidores
MIN_FOLLOWERS=100              # Mínimo de seguidores por orden
MAX_FOLLOWERS=10000           # Máximo de seguidores por orden
```

El sistema calcula automáticamente:
- 100 seguidores = $250 ARS
- 500 seguidores = $1,250 ARS  
- 1,000 seguidores = $2,500 ARS
- 5,000 seguidores = $12,500 ARS

## 🔄 Flujo de la Aplicación

1. **Usuario ingresa datos** → Formulario con Instagram URL, email, cantidad
2. **Sistema calcula precio** → Cálculo automático en pesos argentinos
3. **Redirección a MercadoPago** → Pago seguro con múltiples métodos
4. **Webhook confirma pago** → Actualización automática del estado
5. **Orden a API SMM** → Envío automático del pedido de seguidores
6. **Seguimiento en tiempo real** → Usuario puede ver progreso

## 📝 API Endpoints

### Públicos
- `GET /health` - Estado del servidor
- `GET /api/pricing` - Cálculo de precios
- `POST /api/create-order` - Crear nueva orden
- `POST /webhook/mercadopago` - Webhook de MercadoPago
- `GET /api/order/:id/status` - Estado de orden
- `GET /api/find-order` - Buscar orden por email

### Privados (requieren autenticación)
- `GET /api/admin/*` - Endpoints de administración
- `POST /api/admin/*` - Gestión de usuarios y órdenes

## 🎨 Diseño y UX

- **Tema**: Gradiente púrpura a rosa con efectos glassmorphism
- **Tipografía**: Sans-serif moderna y legible
- **Iconos**: Lucide React para consistencia
- **Animaciones**: Transiciones suaves y micro-interacciones
- **Responsive**: Optimizado para mobile y desktop

## 📈 Métricas y Analytics

El sistema incluye tracking de:
- Órdenes creadas y completadas
- Ingresos totales y por período
- Tasa de conversión de pagos
- Servicios SMM más populares
- Usuarios activos y recurrentes

## 🛡️ Variables de Entorno Requeridas

Ver archivos `.env.example` en cada directorio para la configuración completa.

## 📞 Soporte

Para soporte técnico o dudas sobre la implementación, contactar al desarrollador.

## 📄 Licencia

Este proyecto es privado y está destinado únicamente para FrankSocialBoost.

---

**Desarrollado con ❤️ por el equipo de FrankSocialBoost**

🚀 **¡Listo para hacer explotar tu Instagram!**