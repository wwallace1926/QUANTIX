// QUANTIX Frontend Core Logic
const API_URL = window.location.hostname === 'localhost'
    ? 'http://localhost:3000/api'
    : `${window.location.origin}/api`;

// Update Sidebar User & Auth UI
function updateSidebarUI() {
    const token = localStorage.getItem('token');
    const username = localStorage.getItem('username');
    const fullName = localStorage.getItem('fullName');

    const nameEl = document.getElementById('sidebar-user-name');
    const subEl = document.getElementById('sidebar-user-sub');
    const avatarEl = document.getElementById('sidebar-user-avatar');
    const authNavLink = document.getElementById('auth-nav-link');
    const logoutNavLink = document.getElementById('logout-nav-link');

    if (token && username) {
        if (nameEl) nameEl.textContent = fullName || username;
        if (subEl) subEl.textContent = `@${username}`;
        if (avatarEl) avatarEl.textContent = (fullName || username).charAt(0).toUpperCase();
        if (authNavLink) {
            authNavLink.style.display = 'flex';
            const isProfilePage = window.location.pathname.endsWith('profile.html');
            authNavLink.innerHTML = `<a href="profile.html"${isProfilePage ? ' class="active"' : ''}><span class="nav-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg></span>Perfil</a>`;
        }
        if (logoutNavLink) logoutNavLink.style.display = 'flex';
    } else {
        if (nameEl) nameEl.textContent = 'Visitante';
        if (subEl) subEl.textContent = 'Explora QUANTIX';
        if (avatarEl) avatarEl.textContent = 'Q';
        if (authNavLink) authNavLink.style.display = 'flex';
        if (logoutNavLink) logoutNavLink.style.display = 'none';
    }
}

function toggleSidebar() {
    const sidebar = document.getElementById('glassSidebar');
    if (sidebar) sidebar.classList.toggle('open');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('fullName');
    localStorage.removeItem('userRole');
    window.location.href = 'home.html';
}

// =========================================================
// USER REGISTRATION & LOGIN (Synced with Google Sheets)
// =========================================================
let isLoginMode = true;
let pendingVerifyUsername = '';

function showVerificationBox(username, customMsg) {
    pendingVerifyUsername = username;
    const authForm = document.getElementById('auth-form');
    const verifyBox = document.getElementById('verify-box');
    const switchText = document.getElementById('auth-switch-text');
    const title = document.getElementById('auth-title');
    const subtitle = document.getElementById('auth-subtitle');
    if (authForm) authForm.style.display = 'none';
    if (switchText) switchText.style.display = 'none';
    if (verifyBox) verifyBox.style.display = 'block';
    if (title) title.textContent = 'Confirmar Correo';
    if (subtitle) subtitle.textContent = `Usuario: ${username}`;
    if (customMsg) {
        showStatus(document.getElementById('verify-status'), customMsg, true);
    }
}

async function handleVerifyCode() {
    const code = (document.getElementById('verify-code-input').value || '').trim();
    const statusEl = document.getElementById('verify-status');
    if (!code || code.length < 6) {
        showStatus(statusEl, 'Ingresa el código de 6 dígitos.', false);
        return;
    }
    try {
        const res = await fetch(`${API_URL}/verify-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: pendingVerifyUsername, code })
        });
        const data = await res.json();
        if (res.ok) {
            showStatus(statusEl, '¡Cuenta confirmada! Ya puedes iniciar sesión.', true);
            setTimeout(() => { window.location.reload(); }, 1100);
        } else {
            showStatus(statusEl, data.error || 'Código inválido.', false);
        }
    } catch {
        showStatus(statusEl, 'Error conectando con el servidor.', false);
    }
}

async function handleResendCode() {
    const statusEl = document.getElementById('verify-status');
    try {
        const res = await fetch(`${API_URL}/resend-code`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: pendingVerifyUsername })
        });
        const data = await res.json();
        if (res.ok) {
            showStatus(statusEl, 'Se envió un nuevo código de confirmación a tu correo.', true);
        } else {
            showStatus(statusEl, data.error || 'No se pudo reenviar el código.', false);
        }
    } catch {
        showStatus(statusEl, 'Error conectando con el servidor.', false);
    }
}

function toggleAuthMode() {
    isLoginMode = !isLoginMode;
    const title = document.getElementById('auth-title');
    const subtitle = document.getElementById('auth-subtitle');
    const registerFields = document.getElementById('register-extra-fields');
    const submitBtn = document.getElementById('auth-submit-btn');
    const switchText = document.getElementById('auth-switch-text');

    if (!title) return;
    title.textContent = isLoginMode ? 'Iniciar Sesión' : 'Crear Cuenta QUANTIX';
    subtitle.textContent = isLoginMode
        ? 'Accede a tu panel y al Asesor IA personalizado'
        : 'Regístrate para guardar tu perfil y recibir asesoría prioritaria';
    registerFields.style.display = isLoginMode ? 'none' : 'grid';
    submitBtn.textContent = isLoginMode ? 'Acceder al Sistema' : 'Registrarme y Sincronizar';
    switchText.textContent = isLoginMode
        ? '¿No tienes cuenta? Regístrate aquí'
        : '¿Ya tienes cuenta? Inicia sesión';
}

async function handleAuthSubmit(event) {
    event.preventDefault();
    const statusEl = document.getElementById('auth-status');
    const username = document.getElementById('auth-username').value.trim();
    const password = document.getElementById('auth-password').value;

    if (!username || !password) {
        showStatus(statusEl, 'Por favor completa usuario y contraseña.', false);
        return;
    }

    if (isLoginMode) {
        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            if (res.ok) {
                localStorage.setItem('token', data.token || 'session-active');
                localStorage.setItem('username', data.username);
                localStorage.setItem('fullName', data.fullName || data.username);
                localStorage.setItem('userRole', data.role || 'user');
                showStatus(
                    statusEl,
                    data.role === 'admin'
                        ? '¡Bienvenido Administrador! Redirigiendo a Descargas...'
                        : '¡Bienvenido! Redirigiendo...',
                    true
                );
                setTimeout(() => {
                    window.location.href = data.role === 'admin' ? 'downloads.html' : 'profile.html';
                }, 700);
            } else if (data.needsVerification) {
                showVerificationBox(data.username || username, data.error);
            } else {
                showStatus(statusEl, data.error || 'Credenciales incorrectas.', false);
            }
        } catch {
            showStatus(statusEl, 'Error conectando con el servidor.', false);
        }
    } else {
        const fullName = document.getElementById('reg-fullname').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const phone = document.getElementById('reg-phone').value.trim();
        const organization = document.getElementById('reg-org').value.trim();

        if (!fullName || !email || !phone) {
            showStatus(statusEl, 'Nombre completo, correo y WhatsApp/teléfono son obligatorios.', false);
            return;
        }

        try {
            const res = await fetch(`${API_URL}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password, fullName, email, phone, organization })
            });
            const data = await res.json();
            if (res.ok) {
                showVerificationBox(
                    data.username || username,
                    data.emailSent
                        ? '¡Código enviado! Revisa tu bandeja de entrada (o spam) e ingrésalo arriba.'
                        : 'Registro creado. Configura GOOGLE_SHEETS_WEBHOOK_URL en el servidor para enviar el código al correo.'
                );
            } else {
                showStatus(statusEl, data.error || 'Error en el registro.', false);
            }
        } catch {
            showStatus(statusEl, 'Error conectando con el servidor.', false);
        }
    }
}

// =========================================================
// SERVICE / WORK / LEGAL REQUEST FORMS (Synced with Google Sheets)
// =========================================================
async function submitRequestForm(event, formId, sourcePage) {
    event.preventDefault();
    const form = document.getElementById(formId);
    const statusEl = form.querySelector('.form-status');
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;

    const payload = {
        name: form.querySelector('[name="name"]').value.trim(),
        email: form.querySelector('[name="email"]').value.trim(),
        phone: form.querySelector('[name="phone"]').value.trim(),
        area: form.querySelector('[name="area"]')?.value || 'Tecnología',
        serviceType: form.querySelector('[name="serviceType"]')?.value || 'Información general',
        budget: form.querySelector('[name="budget"]')?.value || 'Por definir',
        message: form.querySelector('[name="message"]').value.trim(),
        sourcePage
    };

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando...';

    try {
        const res = await fetch(`${API_URL}/requests`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (res.ok) {
            showStatus(
                statusEl,
                '¡Solicitud registrada con éxito! Abriendo WhatsApp para completar el envío directo...',
                true
            );
            if (data.whatsappUrl) {
                const link = document.createElement('a');
                link.href = data.whatsappUrl;
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
                link.style.cssText = 'display:inline-block;margin-left:8px;color:#00e5ff;font-weight:700;text-decoration:underline;';
                link.textContent = 'Abrir WhatsApp →';
                statusEl.appendChild(link);
                window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer');
            }
            form.reset();
        } else {
            showStatus(statusEl, data.error || 'No se pudo enviar la solicitud.', false);
        }
    } catch {
        showStatus(statusEl, 'Error de conexión con el servidor.', false);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
}

function showStatus(el, msg, isSuccess) {
    if (!el) return;
    el.textContent = msg;
    el.className = `form-status ${isSuccess ? 'success' : 'error'}`;
}

// =========================================================
// AI ADVISOR CHAT
// =========================================================
async function sendChatMessage() {
    const input = document.getElementById('message-input');
    if (!input) return;
    const message = input.value.trim();
    if (!message) return;

    appendChatMessage(message, 'user-message');
    input.value = '';
    const loadingEl = appendChatMessage('Analizando tu consulta...', 'bot-message');

    try {
        const res = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
            },
            body: JSON.stringify({
                message,
                lang: localStorage.getItem('quantix_lang') || 'es'
            })
        });
        const data = await res.json();
        loadingEl.remove();

        if (res.ok && data.reply) {
            appendChatMessage(data.reply, 'bot-message');
        } else {
            appendChatMessage(data.error || 'No pude procesar tu mensaje en este momento.', 'bot-message');
        }
    } catch {
        loadingEl.remove();
        appendChatMessage('Error conectando con QUANTIX AI.', 'bot-message');
    }
}

function appendChatMessage(text, className) {
    const chatBox = document.getElementById('chat-box');
    const div = document.createElement('div');
    div.className = `message ${className}`;
    div.textContent = text;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
    return div;
}

function sendQuickPrompt(promptText) {
    const input = document.getElementById('message-input');
    if (!input) return;
    input.value = promptText;
    sendChatMessage();
}

document.addEventListener('DOMContentLoaded', () => {
    updateSidebarUI();
    initSectionVideoAudio();
    initHoverCardVideos();
});

// =========================================================
// HOVER VIDEO PLAYBACK FOR SERVICE CARDS (with optional sound)
// =========================================================
function initHoverCardVideos() {
    const cards = document.querySelectorAll('.visual-card, .starlink-split-media');
    cards.forEach((card) => {
        const video = card.querySelector('.card-hover-video');
        if (!video) return;

        const playCardVideo = () => {
            // Mute background hero video while previewing this service item
            document.querySelectorAll('.spacex-bg-video').forEach((bg) => { bg.muted = true; });
            video.classList.add('has-video');
            video.currentTime = 0;
            video.muted = userMuted;
            video.play().catch(() => {
                video.muted = true;
                video.play().catch(() => {});
            });
        };

        const stopCardVideo = () => {
            video.pause();
            video.muted = true;
            video.classList.remove('has-video');
        };

        card.addEventListener('mouseenter', playCardVideo);
        card.addEventListener('mouseleave', stopCardVideo);

        // Mobile tap support on service media
        card.addEventListener('click', () => {
            if (video.paused) {
                playCardVideo();
            } else {
                stopCardVideo();
            }
        });
    });
}

// =========================================================
// ACTIVE-SECTION VIDEO CONTROLLER (Auto sound ON by default unless user clicks/taps to mute)
// =========================================================
let userMuted = false;
let currentVisibleVideo = null;
let videoDelayTimer = null;
let justUnlockedAt = 0;

function updateSoundButtonUI() {
    const btn = document.getElementById('videoSoundBtn');
    if (!btn) return;
    const isActuallyPlayingSound = !userMuted && (!currentVisibleVideo || !currentVisibleVideo.muted);
    btn.innerHTML = isActuallyPlayingSound
        ? `<svg class="inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 010 7.07"/><path d="M19.07 4.93a10 10 0 010 14.14"/></svg><span>Sonido Activo</span>`
        : `<svg class="inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg><span>Sonido Silenciado</span>`;
}

function applyAudioToVisibleVideo() {
    const videos = document.querySelectorAll('.spacex-bg-video');
    videos.forEach((v) => {
        if (!userMuted && v === currentVisibleVideo && v.classList.contains('is-playing') && v.style.display !== 'none') {
            v.muted = false;
            v.play().catch(() => {
                v.muted = true;
                updateSoundButtonUI();
            });
        } else {
            v.muted = true;
        }
    });
    updateSoundButtonUI();
}

function toggleVideoSound() {
    userMuted = !userMuted;
    applyAudioToVisibleVideo();
}

function activateSectionVideo(section) {
    if (videoDelayTimer) {
        clearTimeout(videoDelayTimer);
        videoDelayTimer = null;
    }

    document.querySelectorAll('.spacex-bg-video').forEach((v) => {
        if (!section || v !== section.querySelector('.spacex-bg-video')) {
            v.classList.remove('is-playing');
            v.muted = true;
            v.pause();
        }
    });

    if (!section) return;
    const vid = section.querySelector('.spacex-bg-video');
    if (!vid || vid.style.display === 'none') {
        currentVisibleVideo = null;
        return;
    }

    currentVisibleVideo = vid;

    // Wait 1 second showing the original HD image before fading in and playing
    videoDelayTimer = setTimeout(() => {
        if (currentVisibleVideo !== vid || vid.style.display === 'none') return;
        if (vid.readyState >= 1) {
            vid.currentTime = 0;
        }
        // Start muted first so browser never blocks video playback, then unmute if allowed
        vid.muted = true;
        vid.play().then(() => {
            vid.classList.add('is-playing');
            if (!userMuted) {
                vid.muted = false;
                vid.play().catch(() => {
                    vid.muted = true;
                    updateSoundButtonUI();
                });
            }
            updateSoundButtonUI();
        }).catch(() => {
            vid.classList.remove('is-playing');
            updateSoundButtonUI();
        });
    }, 1000);
}

function initSectionVideoAudio() {
    const sections = document.querySelectorAll('.spacex-section');
    if (!sections.length) return;

    // On mobile & desktop: unlock audio synchronously inside the very first user gesture (touch/click/key)
    const unlockOnFirstGesture = (e) => {
        if (e.target && e.target.closest && e.target.closest('#videoSoundBtn')) return;
        if (!userMuted && currentVisibleVideo && currentVisibleVideo.muted) {
            justUnlockedAt = Date.now();
            currentVisibleVideo.muted = false;
            currentVisibleVideo.play().then(() => {
                updateSoundButtonUI();
            }).catch(() => {});
        }
    };
    window.addEventListener('keydown', unlockOnFirstGesture, { once: true });
    window.addEventListener('touchend', unlockOnFirstGesture, { once: true, passive: true });

    // Touching/clicking the screen toggles sound (ignoring synthetic click right after touchend unlock)
    document.addEventListener('click', (e) => {
        if (Date.now() - justUnlockedAt < 450) return;
        if (e.target.closest('a, button, input, select, textarea, .glass-sidebar, .mobile-topbar')) return;
        if (e.target.closest('.spacex-section')) {
            if (!userMuted && currentVisibleVideo && currentVisibleVideo.muted) {
                applyAudioToVisibleVideo();
            } else {
                toggleVideoSound();
            }
        }
    });

    updateSoundButtonUI();

    if (window.scrollY < 100) {
        activateSectionVideo(sections[0]);
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    activateSectionVideo(entry.target);
                }
            });
        },
        {
            rootMargin: '-22% 0px -22% 0px',
            threshold: 0.25
        }
    );

    sections.forEach((sec) => observer.observe(sec));
}
