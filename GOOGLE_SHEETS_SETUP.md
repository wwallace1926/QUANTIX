# Sincronización con Google Sheets (QUANTIX)

El backend de QUANTIX sincroniza automáticamente **dos tipos de registros** hacia tu hoja de cálculo de Google:
1. **Pestaña `Usuarios`**: Cada usuario que se registra en `auth.html` (Nombre completo, usuario, correo, teléfono/WhatsApp, organización y fecha).
2. **Pestaña `Solicitudes`**: Cada solicitud de trabajo, cotización, información o consulta jurídica laboral enviada desde `contact.html`, `products.html`, `projects.html` o `legal.html`.

Además, todos los registros se guardan localmente en `data/db.json` como respaldo.

## Pasos para conectar tu Google Sheet (2 minutos)

1. Crea una nueva hoja de cálculo en [Google Sheets](https://sheets.google.com).
2. En el menú superior ve a **Extensiones → Apps Script**.
3. Borra el contenido por defecto y pega el código de [`google-apps-script.gs`](./google-apps-script.gs).
4. Guarda el proyecto y haz clic en **Implementar → Nueva implementación**.
5. Selecciona tipo **Aplicación web**:
   - **Ejecutar como:** Yo (tu cuenta)
   - **Quién tiene acceso:** Cualquier usuario
6. Autoriza los permisos y copia la **URL de la aplicación web** (`https://script.google.com/macros/s/.../exec`).
7. En tu archivo `.env` (en la raíz de `QUANTIX-main`), agrega:
   ```env
   GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/TU_ID_AQUI/exec
   ```
8. Reinicia el servidor (`npm start`). ¡Listo! Cada registro aparecerá automáticamente en tu hoja de cálculo.
