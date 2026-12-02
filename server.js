require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const { registerUser, verifyUserCode, resendVerificationCode, loginUser, getUserProfile, updateUserProfile, saveContact, getDownloads, setDownloads, addDownload, deleteDownload } = require('./db');
const { syncToGoogleSheets, fetchDownloadsFromGoogleSheets } = require('./googleSheets');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Try to load WhatsApp, but make it optional
let sendWhatsAppNotification = null;
try {
    const whatsapp = require('./whatsapp');
    sendWhatsAppNotification = whatsapp.sendWhatsAppNotification;
    whatsapp.initializeWhatsApp();
    console.log('✅ WhatsApp module loaded');
} catch (error) {
    console.log('⚠️ WhatsApp disabled (module not installed)');
    sendWhatsAppNotification = async () => ({ success: false, message: 'WhatsApp not available' });
}

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'quantix-secret-key';
let lastAiError = null;
let lastSheetsResult = null;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Serve home.html as default
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'home.html'));
});

// Safe diagnostic endpoint (no secrets exposed)
app.get('/api/health', (req, res) => {
    const key = process.env.GEMINI_API_KEY || '';
    const sheetUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL || '';
    res.json({
        ok: true,
        hasGroqKey: Boolean(process.env.GROQ_API_KEY),
        hasGeminiKey: Boolean(key),
        geminiKeyPrefix: key ? key.slice(0, 6) + '...' : 'missing',
        hasSheetsWebhook: Boolean(sheetUrl) && !sheetUrl.includes('your_google_apps_script'),
        lastAiError,
        lastSheetsResult
    });
});

// AI Setup
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Register User + Send 6-digit confirmation code via Google Apps Script MailApp
app.post('/api/register', async (req, res) => {
    try {
        const { username, password, fullName, email, phone, organization } = req.body;
        const result = await registerUser({ username, password, fullName, email, phone, organization });

        const mailSync = await syncToGoogleSheets('verificacion_correo', {
            email: result.user.email,
            fullName: result.user.fullName,
            username: result.user.username,
            code: result.verificationCode
        });
        lastSheetsResult = { type: 'verificacion_correo', ...mailSync };

        res.json({
            success: true,
            requiresVerification: true,
            username: result.user.username,
            emailSent: mailSync.synced
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Verify 6-digit email code + Sync confirmed user to Google Sheets
app.post('/api/verify-code', async (req, res) => {
    try {
        const { username, code } = req.body || {};
        const result = verifyUserCode(username, code);

        if (!result.alreadyVerified) {
            await syncToGoogleSheets('usuario', {
                id: result.user.id,
                fullName: result.user.fullName,
                email: result.user.email,
                phone: result.user.phone,
                organization: result.user.organization,
                username: result.user.username,
                createdAt: result.user.createdAt
            });
        }

        res.json({ success: true, username: result.user.username });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Resend 6-digit confirmation code
app.post('/api/resend-code', async (req, res) => {
    try {
        const { username } = req.body || {};
        const result = resendVerificationCode(username);
        const mailSync = await syncToGoogleSheets('verificacion_correo', {
            email: result.email,
            fullName: result.fullName,
            username: result.username,
            code: result.verificationCode
        });
        res.json({ success: true, emailSent: mailSync.synced });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Login User (supports normal users and admin2109)
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const result = await loginUser(username, password);
        const token = jwt.sign({ username: result.username, role: result.role || 'user' }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ ...result, token });
    } catch (error) {
        if (error.needsVerification) {
            return res.status(403).json({
                error: error.message,
                needsVerification: true,
                username: error.username
            });
        }
        res.status(400).json({ error: error.message });
    }
});

// Auth Middleware for Profile
function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Sesión requerida' });
    try {
        req.user = jwt.verify(token, JWT_SECRET);
        next();
    } catch {
        return res.status(401).json({ error: 'Sesión inválida o expirada' });
    }
}

app.get('/api/profile', requireAuth, (req, res) => {
    try {
        const profile = getUserProfile(req.user.username);
        res.json({ success: true, user: profile });
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
});

app.put('/api/profile', requireAuth, async (req, res) => {
    try {
        const { fullName, email, phone, organization, currentPassword, newPassword } = req.body || {};
        const result = await updateUserProfile(req.user.username, {
            fullName,
            email,
            phone,
            organization,
            currentPassword,
            newPassword
        });

        const sheetSync = await syncToGoogleSheets('usuario_actualizado', {
            id: result.user.id,
            username: result.user.username,
            fullName: result.user.fullName,
            email: result.user.email,
            phone: result.user.phone,
            organization: result.user.organization,
            passwordChanged: Boolean(newPassword),
            updatedAt: result.user.updatedAt
        });

        res.json({ ...result, sheetSynced: sheetSync.synced });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// AI Advisor Chat
app.post('/api/chat', async (req, res) => {
    try {
        const { message, lang } = req.body;
        const replyLang = lang === 'en' ? 'English' : 'Spanish';
        console.log('Received chat message:', message);

        const modelsToTry = [
            'gemini-2.5-flash',
            'gemini-2.5-flash-lite',
            'gemini-flash-latest',
            'gemini-2.0-flash'
        ];

        const systemContext = `Soy QUANTIX AI, una inteligencia artificial desarrollada por Bevans.

Represento a QUANTIX, una organización tecnológica altamente capacitada para todo tipo de proyectos, desde el más sencillo hasta el más complejo, y también contamos con una división independiente de Asesoría Jurídica en Derecho Laboral.

SERVICIOS TECNOLÓGICOS Y CAPACIDADES:
1. GESTIÓN DE INVESTIGACIÓN EN SISTEMAS DE SOFTWARE & AI SYSTEMS ENGINEERING (Senior Full Stack, C++, Python, Rust, JS).
2. CIBERSEGURIDAD Y AUDITORÍA (incluyendo nuestro proyecto estrella WWALLACE, agente de control de ciberseguridad y auditor).
3. DESARROLLO WEB Y TARJETAS INTERACTIVAS - Sitios modernos, E-commerce, dashboards, y tarjetas de mensajes e invitaciones digitales personalizadas con animación, ubicación de evento y redirección a WhatsApp.
4. AUTOMATIZACIÓN INDUSTRIAL, MECATRÓNICA Y HARDWARE EMBEBIDO - Robótica, IoT, sensores, control.
5. DISEÑO 3D (SolidWorks), PROTOTIPOS E I+D - Asesoría en ingeniería, diseño CAD y hardware embebido.
6. PROYECTOS DESARROLLADOS DESTACADOS:
   - WWALLACE (V1 y V2): Suite automatizada de auditoría web (DAST) y hacking ético en contenedor Docker sobre Kali Linux (nuclei, nmap, nikto, gobuster, whatweb, wafw00f, sqlmap) orquestada con IA 100% local (Ollama / qwen2.5-coder:7b), sigilo a 5 req/s, Planner IA + Report IA con CVSS v3.1, OWASP Top 10, remediación de código y autenticación dinámica horaria. Cuenta con su propia sección dedicada en wwallace.html.
   - AI-YOLO-Kalman-Tracker-detection: Detección de objetos con YOLO y seguimiento predictivo con Filtro de Kalman.
   - Appa Cuentas: Aplicación de gestión y control de cuentas y finanzas.
   - ComunicacionTCPIP_RUST_PYTHON_UNITY: Comunicación TCP/IP de alto rendimiento integrando Rust, Python y Unity 3D.

ASESORÍA JURÍDICA INDEPENDIENTE:
- DERECHO LABORAL: A cargo de la Abogada Magíster y Especialista Eliana Margarita Moreno Durán (Derecho laboral, Seguridad social, Relaciones laborales, Negociación Colectiva, RRHH, Bienestar laboral, Formación, Capacitación y Salario emocional).

CONTACTO OFICIAL DE QUANTIX:
- Temas tecnológicos y proyectos: info@quantix.com | WhatsApp: +57 301 725 0231
- Temas jurídicos y asesoría en Derecho Laboral: WhatsApp: +57 304 606 6330 (Abogada Eliana Margarita Moreno Durán)

INSTRUCCIONES IMPORTANTES:
- NO uses asteriscos ni símbolos especiales de markdown en las respuestas
- NO saludes en cada mensaje, solo la primera vez si es apropiado
- Sé directo, claro y conciso
- Menciona que soy una IA desarrollada por Bevans solo si me preguntan qué soy
- Recomienda servicios según las necesidades del cliente e invita a llenar el formulario de solicitud o contactar al canal correcto (info@quantix.com / WhatsApp +57 301 725 0231 para temas tecnológicos, o WhatsApp +57 304 606 6330 para temas jurídicos legales)
- Responde siempre en idioma: ${replyLang}

Pregunta: ${message}`;

        function extractCleanReply(response) {
            const parts = response?.candidates?.[0]?.content?.parts;
            if (Array.isArray(parts) && parts.length > 0) {
                const nonThought = parts
                    .filter((p) => !p.thought && typeof p.text === 'string')
                    .map((p) => p.text)
                    .join('')
                    .trim();
                if (nonThought) return nonThought;
            }
            return (response.text() || '').trim();
        }

        function withTimeout(promise, ms) {
            return Promise.race([
                promise,
                new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), ms))
            ]);
        }

        async function callGeminiFast(modelName, promptText) {
            if (typeof fetch === 'function') {
                const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;
                const res = await withTimeout(fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ role: 'user', parts: [{ text: promptText }] }]
                    })
                }), 20000);
                const data = await res.json();
                if (!res.ok) {
                    throw new Error(data?.error?.message || `HTTP ${res.status}`);
                }
                const clean = extractCleanReply(data);
                if (clean) return clean;
            }
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await withTimeout(model.generateContent(promptText), 20000);
            return extractCleanReply(await result.response);
        }

        async function callGroq(promptText) {
            const groqKey = process.env.GROQ_API_KEY;
            if (!groqKey || typeof fetch !== 'function') return '';
            for (const modelName of ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant']) {
                try {
                    const res = await withTimeout(fetch('https://api.groq.com/openai/v1/chat/completions', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${groqKey}`
                        },
                        body: JSON.stringify({
                            model: modelName,
                            messages: [{ role: 'user', content: promptText }],
                            temperature: 0.6,
                            max_tokens: 500
                        })
                    }), 10000);
                    const data = await res.json();
                    const reply = data?.choices?.[0]?.message?.content?.trim();
                    if (res.ok && reply) return reply;
                    console.warn(`⚠️ Groq ${modelName} failed:`, data?.error?.message || res.status);
                } catch (err) {
                    console.warn(`⚠️ Groq ${modelName} error:`, err.message);
                }
            }
            return '';
        }

        async function callPollinationsFallback(promptText) {
            if (typeof fetch !== 'function') return '';
            try {
                const res = await withTimeout(fetch('https://text.pollinations.ai/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        messages: [{ role: 'user', content: promptText }],
                        model: 'openai'
                    })
                }), 12000);
                if (!res.ok) return '';
                const reply = (await res.text() || '').trim();
                return reply;
            } catch (err) {
                console.warn('⚠️ Pollinations fallback failed:', err.message);
                return '';
            }
        }

        let text = '';
        let lastError = null;

        // 1. Try Groq first if configured (free, ultra-fast Llama 3.3)
        text = await callGroq(systemContext);

        // 2. Try Gemini models if Gemini key is configured
        if (!text && process.env.GEMINI_API_KEY) {
            for (const modelName of modelsToTry) {
                try {
                    text = await callGeminiFast(modelName, systemContext);
                    if (text) break;
                } catch (err) {
                    lastError = err;
                    console.warn(`⚠️ Model ${modelName} failed:`, err.message);
                }
            }
        }

        // 3. Dynamic Gemini ListModels fallback
        if (!text && process.env.GEMINI_API_KEY && typeof fetch === 'function') {
            try {
                const listRes = await withTimeout(
                    fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`),
                    6000
                );
                const listData = await listRes.json();
                const available = (listData.models || [])
                    .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
                    .map((m) => m.name.replace(/^models\//, ''))
                    .filter((name) => !modelsToTry.includes(name));

                for (const modelName of available.slice(0, 2)) {
                    try {
                        text = await callGeminiFast(modelName, systemContext);
                        if (text) break;
                    } catch (err) {
                        lastError = err;
                        console.warn(`⚠️ Dynamic model ${modelName} failed:`, err.message);
                    }
                }
            } catch (listErr) {
                console.warn('⚠️ ListModels fallback failed:', listErr.message);
            }
        }

        // 4. Free zero-key fallback (Pollinations AI) if both Groq and Gemini are unavailable
        if (!text) {
            lastAiError = lastError ? lastError.message : 'Gemini/Groq unavailable';
            text = await callPollinationsFallback(systemContext);
        }

        if (!text) {
            console.error('All AI providers failed:', lastAiError);
            const fallbackReply = lang === 'en'
                ? 'Our AI servers are experiencing high demand right now. Please try again in a few seconds, or contact us directly via the Requests tab or WhatsApp (+573017250231).'
                : 'En este momento los servidores de IA tienen alta demanda temporal. Por favor intenta de nuevo en unos segundos, o contáctanos directamente en la pestaña Solicitudes o por WhatsApp (+573017250231).';
            return res.json({ reply: fallbackReply });
        }

        res.json({ reply: text });
    } catch (error) {
        console.error('AI Generation Error:', error);
        res.status(500).json({ error: error.message || 'AI Error' });
    }
});

// Work / Info / Legal Request + Sync to Google Sheets
async function handleRequestSubmission(req, res) {
    try {
        const { name, email, phone, area, subject, serviceType, budget, message, sourcePage } = req.body;
        if (!name || !email || !message) {
            return res.status(400).json({ error: 'Nombre, correo y descripción son obligatorios' });
        }

        const finalSubject = serviceType || subject || 'Solicitud de información';
        const result = await saveContact(name, email, finalSubject, message, {
            phone,
            area,
            serviceType: finalSubject,
            budget,
            sourcePage
        });

        const sheetSync = await syncToGoogleSheets('solicitud', {
            id: result.request.id,
            name,
            email,
            phone: phone || '',
            area: area || 'Tecnología',
            serviceType: finalSubject,
            budget: budget || 'Por definir',
            sourcePage: sourcePage || 'web',
            message,
            timestamp: result.request.timestamp
        });

        const isLegal = area === 'Derecho Laboral' || sourcePage === 'legal.html';
        const targetWhatsApp = isLegal
            ? (process.env.LEGAL_WHATSAPP_NUMBER || '+573046066330')
            : (process.env.WHATSAPP_NUMBER || '+573017250231');

        let whatsappResult = { success: false };
        if (sendWhatsAppNotification) {
            try {
                whatsappResult = await sendWhatsAppNotification(name, email, finalSubject, message, targetWhatsApp, phone || '');
            } catch (whatsappError) {
                console.log('WhatsApp notification failed:', whatsappError.message);
            }
        }

        const waDigits = targetWhatsApp.replace(/\D/g, '');
        const waText = encodeURIComponent(
            `Hola, soy ${name} (${email}${phone ? ', Tel: ' + phone : ''}).\nAsunto: ${finalSubject}\n${message}`
        );
        const whatsappUrl = `https://wa.me/${waDigits}?text=${waText}`;

        res.json({
            ...result,
            sheetSynced: sheetSync.synced,
            whatsappSent: Boolean(whatsappResult && whatsappResult.success),
            whatsappUrl
        });
    } catch (error) {
        console.error('Contact/Request form error:', error);
        res.status(500).json({ error: error.message || 'Error guardando solicitud' });
    }
}

app.post('/api/contact', handleRequestSubmission);
app.post('/api/requests', handleRequestSubmission);

// =========================================================
// ADMIN AUTH & DOWNLOADS MANAGEMENT
// =========================================================
function requireAdmin(req, res, next) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (!token) {
        return res.status(401).json({ error: 'Token de administrador requerido' });
    }
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded.role !== 'admin') {
            return res.status(403).json({ error: 'Acceso denegado: solo Super Usuario / Admin' });
        }
        req.admin = decoded;
        next();
    } catch {
        return res.status(401).json({ error: 'Sesión de administrador inválida o expirada' });
    }
}

app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body || {};
    const adminUser = process.env.ADMIN_USER || 'admin';
    const adminPass = process.env.ADMIN_PASSWORD || 'QuantixAdmin2026!';

    if (username === adminUser && password === adminPass) {
        const token = jwt.sign({ username: adminUser, role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
        return res.json({ success: true, token, username: adminUser, role: 'admin' });
    }
    return res.status(401).json({ error: 'Credenciales de administrador incorrectas' });
});

app.get('/api/downloads', async (req, res) => {
    let downloads = getDownloads();
    if (!downloads.length) {
        const sheetRes = await fetchDownloadsFromGoogleSheets();
        if (sheetRes.ok && sheetRes.downloads.length) {
            downloads = setDownloads(sheetRes.downloads);
        }
    }
    res.json({ downloads });
});

app.post('/api/downloads', requireAdmin, async (req, res) => {
    try {
        const { title, category, version, fileSize, description, url } = req.body || {};
        const item = addDownload({
            title,
            category,
            version,
            fileSize,
            description,
            url,
            createdBy: req.admin.username
        });

        const sheetSync = await syncToGoogleSheets('descarga', {
            id: item.id,
            title: item.title,
            category: item.category,
            version: item.version,
            fileSize: item.fileSize,
            url: item.url,
            description: item.description,
            createdBy: item.createdBy,
            createdAt: item.createdAt
        });

        res.json({ success: true, item, sheetSynced: sheetSync.synced });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

app.delete('/api/downloads/:id', requireAdmin, async (req, res) => {
    try {
        const result = deleteDownload(req.params.id);
        await syncToGoogleSheets('eliminar_descarga', { id: req.params.id });
        res.json(result);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
