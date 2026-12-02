# QUANTIX — Plataforma Tecnológica, IA, Ciberseguridad & Asesoría Jurídica

Sitio web corporativo y plataforma interactiva de **QUANTIX**, diseñado con estética minimalista estilo **Starlink / SpaceX**, barra de navegación superior tipo vidrio esmerilado (*Frosted Glass*), red neuronal interactiva de partículas en segundo plano y arquitectura full-stack en **Node.js + Express** lista para desplegar en **Render**.

---

## Características Principales

- **Diseño Visual Inmersivo:** Secciones a pantalla completa (`100vh`) con reproducción inteligente de video y audio exclusivo de la sección visible, alternadas con franjas minimalistas en negro puro (`#000000`) y bloques 50/50.
- **Asesor IA (`QUANTIX AI`):** Chat integrado con **Google Gemini** (`@google/generative-ai`) para orientar a clientes sobre servicios, proyectos y asesoría.
- **Portafolio & Suite WWALLACE:**
  - Página dedicada a **WWALLACE (V1 & V2)**, suite automatizada de auditoría web (DAST) y hacking ético en contenedor Docker sobre Kali Linux orquestada por IA local (Ollama).
  - Proyectos destacados en Visión Artificial (`AI-YOLO-Kalman-Tracker`), Finanzas (`Appa Cuentas`), Comunicaciones (`TCP/IP Rust-Python-Unity`) e IoT/Hardware.
- **Centro de Descargas con Rol Administrador:**
  - Los usuarios comunes pueden filtrar, buscar y descargar archivos/repositorios publicados.
  - Los usuarios con rol `admin` (ej. `admin2109`) acceden desde el login normal para publicar o eliminar enlaces de descarga.
- **Registro Seguro y Perfil de Usuario:**
  - Verificación de cuenta por correo electrónico mediante código de 6 dígitos (hash SHA-256, expiración de 15 min y límite de 5 intentos) enviado gratis vía **Google Apps Script (`MailApp`)**.
  - Pestaña de **Mi Perfil** para actualizar datos personales y cambiar contraseña.
- **Sincronización con Google Sheets & WhatsApp:**
  - Registro automático en Google Sheets (`Usuarios`, `Solicitudes`, `Descargas`) mediante Webhook de Apps Script.
  - Enrutamiento de solicitudes por WhatsApp (`+57 301 725 0231` para Tecnología y `+57 304 606 6330` para Derecho Laboral).
- **División Jurídica Independiente (Derecho Laboral):**
  - Pestaña con identidad visual propia dedicada a la **Abogada Magíster y Especialista Eliana Margarita Moreno Durán**.

---

## Estructura del Proyecto

```text
├── public/
│   ├── images/                # Imágenes y logos de alta resolución
│   ├── video/                 # Videos consecutivos (1.mp4 .. 8.mp4, tarjetas.mp4, portadaServicios.mp4)
│   ├── home.html              # Página principal estilo SpaceX/Starlink
│   ├── products.html          # Servicios y Capacidades (con video hover)
│   ├── projects.html          # Proyectos Destacados
│   ├── wwallace.html          # Página dedicada de WWALLACE V1 & V2
│   ├── downloads.html         # Centro de Descargas (+ panel Admin)
│   ├── chat.html              # Asesor IA (Gemini)
│   ├── about.html             # Nosotros & Equipo
│   ├── contact.html           # Solicitudes de trabajo e información
│   ├── legal.html             # Asesoría Jurídica en Derecho Laboral
│   ├── auth.html              # Login, Registro y Verificación por correo
│   ├── profile.html           # Mi Perfil y cambio de contraseña
│   ├── style.css              # Sistema de diseño Glass + Starlink
│   ├── script.js              # Lógica frontend, videos, auth y formularios
│   └── network.js             # Fondo interactivo de nodos y partículas
├── server.js                  # Servidor Express + APIs REST + Gemini AI
├── db.js                      # Persistencia JSON, hashing bcrypt/SHA-256 y admin inicial
├── googleSheets.js            # Cliente Webhook para Google Apps Script
├── google-apps-script.gs      # Script listo para pegar en Google Sheets
├── whatsapp.js                # Notificaciones opcionales vía Twilio
├── package.json
└── .env.example
```

---

## Variables de Entorno (`.env` / Render)

```env
PORT=3000
JWT_SECRET=tu_clave_secreta
ADMIN_USER=admin2109
ADMIN_PASSWORD=admin2109
GEMINI_API_KEY=tu_api_key_de_gemini
GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/TU_ID/exec
WHATSAPP_NUMBER=+573017250231
LEGAL_WHATSAPP_NUMBER=+573046066330
```

Consulta [GOOGLE_SHEETS_SETUP.md](./GOOGLE_SHEETS_SETUP.md) y [DEPLOYMENT.md](./DEPLOYMENT.md) para la guía completa de despliegue en **Render**.
