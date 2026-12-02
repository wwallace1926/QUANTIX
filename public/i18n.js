// QUANTIX Global ES <-> EN Language Switcher
(function () {
    const ES_TO_EN = {
        // Navbar & Common
        "Inicio": "Home",
        "Servicios": "Services",
        "Proyectos Destacados": "Featured Projects",
        "Descargas": "Downloads",
        "Asesor IA": "AI Advisor",
        "Nosotros": "About Us",
        "Solicitudes": "Requests",
        "Derecho Laboral": "Labor Law",
        "Registro / Login": "Sign In / Register",
        "Perfil": "Profile",
        "Cerrar Sesión": "Log Out",
        "Navegación": "Navigation",
        "Visitante": "Visitor",
        "Explora QUANTIX": "Explore QUANTIX",
        "Sonido Activo": "Sound On",
        "Sonido Silenciado": "Sound Muted",
        "Activar Sonido": "Enable Sound",
        "Todos": "All",
        "Ciberseguridad": "Cybersecurity",
        "Software & IA": "Software & AI",
        "Desarrollo Web": "Web Development",
        "Mecatrónica & IoT": "Mechatronics & IoT",
        "Documentos": "Documents",
        "Hardware / IoT": "Hardware / IoT",
        "GitHub": "GitHub",
        "© 2026 QUANTIX. Todos los derechos reservados.": "© 2026 QUANTIX. All rights reserved.",
        "Tecnología, IA, Ciberseguridad & Asesoría Jurídica Laboral": "Technology, AI, Cybersecurity & Labor Law Advisory",

        // Home (SpaceX sections)
        "Ingeniería, Software e Inteligencia Artificial": "Engineering, Software & Artificial Intelligence",
        "Transformamos ideas en plataformas digitales, sistemas autónomos y soluciones tecnológicas de alto impacto.": "We transform ideas into digital platforms, autonomous systems, and high-impact technological solutions.",
        "Ver Proyectos": "View Projects",
        "Desliza para explorar ↓": "Scroll to explore ↓",
        "EMPRESARIAL · INDUSTRIAL · ACADÉMICO": "ENTERPRISE · INDUSTRIAL · ACADEMIC",
        "Servicios de Software a Medida": "Custom Software Services",
        "Sistemas avanzados, automatización digital, integración de APIs y plataformas personalizadas.": "Advanced systems, digital automation, API integration, and custom platforms.",
        "Cotizar Software": "Quote Software",
        "Ver Servicios": "View Services",
        "INVITACIONES DIGITALES · EVENTOS & MENSAJES": "DIGITAL INVITATIONS · EVENTS & MESSAGES",
        "Tarjetas e Invitaciones Interactivas": "Interactive Cards & Invitations",
        "Tarjetas personalizadas con animación interactiva, imágenes y decoración en movimiento, ubicación exacta del evento y redirección directa a WhatsApp.": "Personalized cards with interactive animation, moving visuals and decor, exact event GPS location, and direct WhatsApp redirection.",
        "Invitación Interactiva": "Interactive Invitation",
        "Ubicación GPS del evento + confirmación directa a WhatsApp": "Event GPS location + direct WhatsApp confirmation",
        "Decoración & Movimiento": "Decor & Motion",
        "Imágenes animadas, música y diseño 100% personalizado": "Animated visuals, music, and 100% custom design",
        "Pedir por WhatsApp": "Order on WhatsApp",
        "Cotizar Tarjeta": "Quote Card",
        "E-COMMERCE · DASHBOARDS · LANDING PAGES": "E-COMMERCE · DASHBOARDS · LANDING PAGES",
        "Desarrollo Web & Plataformas": "Web Development & Platforms",
        "Sitios modernos, tiendas online, portales corporativos y aplicaciones web responsivas.": "Modern websites, online stores, corporate portals, and responsive web apps.",
        "Cotizar Web": "Quote Web",
        "ROBÓTICA · IOT · SENSORES": "ROBOTICS · IOT · SENSORS",
        "Mecatrónica & Automatización": "Mechatronics & Automation",
        "Control industrial, robótica aplicada, telemetría inalámbrica y sistemas embebidos.": "Industrial control, applied robotics, wireless telemetry, and embedded systems.",
        "Cotizar Automatización": "Quote Automation",
        "SOLIDWORKS 3D · EMBEDDED HARDWARE · I+D": "SOLIDWORKS 3D · EMBEDDED HARDWARE · R&D",
        "Diseño 3D, Hardware Embebido & I+D": "3D Design, Embedded Hardware & R&D",
        "Modelado CAD en SolidWorks, diseño electrónico embebido, prototipado funcional y consultoría técnica avanzada.": "SolidWorks CAD modeling, embedded electronics design, functional prototyping, and advanced technical consulting.",
        "Agendar Asesoría": "Book Consultation",
        "Nuestro Equipo": "Our Team",
        "PENTESTING WWALLACE · CYBER SECURITY · AUDITORÍA": "WWALLACE PENTESTING · CYBER SECURITY · AUDIT",
        "Ciberseguridad, Pentesting & Auditoría": "Cybersecurity, Pentesting & Auditing",
        "Evaluación ofensiva con nuestra reconocida herramienta WWALLACE, endurecimiento de infraestructura y auditoría continua de seguridad.": "Offensive assessment with our renowned WWALLACE tool, infrastructure hardening, and continuous security auditing.",
        "Explorar WWALLACE": "Explore WWALLACE",
        "Solicitar Auditoría": "Request Audit",
        "AI SYSTEMS · FULL STACK · INVESTIGACIÓN": "AI SYSTEMS · FULL STACK · RESEARCH",
        "Gestión de Investigación & Sistemas IA": "Research Management & AI Systems",
        "Arquitecturas de IA, agentes autónomos, motores de análisis y software científico-empresarial de alto rendimiento.": "AI architectures, autonomous agents, analytics engines, and high-performance scientific & enterprise software.",
        "Cotizar Sistema IA": "Quote AI System",
        "Probar Asesor IA": "Try AI Advisor",
        "DIVISIÓN JURÍDICA INDEPENDIENTE": "INDEPENDENT LEGAL DIVISION",
        "Asesoría en Derecho Laboral": "Labor Law Advisory",
        "Acompañamiento legal estratégico a cargo de la Abogada Eliana Margarita Moreno Durán.": "Strategic legal counsel led by Attorney Eliana Margarita Moreno Durán.",
        "Ir al Despacho Jurídico": "Go to Legal Practice",

        // Services (products.html)
        "GESTOR DE INVESTIGACIÓN SISTEMAS DE SOFTWARE · FULL STACK & AI": "SOFTWARE SYSTEMS RESEARCH MANAGER · FULL STACK & AI",
        "Servicios y Capacidades": "Services & Capabilities",
        "C++, Python, Rust y JS aplicados a software crítico, ciberseguridad, automatización industrial, hardware embebido y diseño 3D.": "C++, Python, Rust, and JS applied to mission-critical software, cybersecurity, industrial automation, embedded hardware, and 3D design.",
        "Solicitar Cotización": "Request Quote",
        "Explorar Áreas ↓": "Explore Areas ↓",
        "01 · SOFTWARE A MEDIDA": "01 · CUSTOM SOFTWARE",
        "Sistemas Empresariales e Industriales": "Enterprise & Industrial Systems",
        "Arquitecturas robustas, automatización de procesos, integración de APIs y plataformas científicas o corporativas diseñadas desde cero.": "Robust architectures, process automation, API integrations, and scientific or corporate platforms engineered from scratch.",
        "Cotizar Software →": "Quote Software →",
        "02 · INVITACIONES DIGITALES": "02 · DIGITAL INVITATIONS",
        "Pedir por WhatsApp →": "Order on WhatsApp →",
        "Cotizar": "Quote",
        "03 · DESARROLLO WEB & PLATAFORMAS": "03 · WEB DEVELOPMENT & PLATFORMS",
        "Portales, E-Commerce & Dashboards": "Portals, E-Commerce & Dashboards",
        "Sitios web modernos de alto impacto visual, tiendas online, paneles administrativos y experiencias responsivas de baja latencia.": "High-impact modern websites, online stores, admin dashboards, and low-latency responsive experiences.",
        "Cotizar Web →": "Quote Web →",
        "04 · AUTOMATIZACIÓN": "04 · AUTOMATION",
        "Mecatrónica & Robótica": "Mechatronics & Robotics",
        "Control industrial, telemetría inalámbrica IoT, sensores de precisión y sistemas embebidos en campo.": "Industrial control, wireless IoT telemetry, precision sensors, and field embedded systems.",
        "Cotizar →": "Quote →",
        "05 · HARDWARE & CAD": "05 · HARDWARE & CAD",
        "Diseño 3D (SolidWorks) & Hardware": "3D Design (SolidWorks) & Hardware",
        "Modelado mecánico 3D en SolidWorks, diseño electrónico embebido y prototipado funcional de ingeniería.": "SolidWorks 3D mechanical modeling, embedded electronics design, and functional engineering prototyping.",
        "Agendar →": "Schedule →",
        "06 · INVESTIGACIÓN & IA": "06 · RESEARCH & AI",
        "Sistemas IA & Agentes": "AI Systems & Agents",
        "Motores cognitivos, visión artificial, análisis predictivo y asistentes IA conectados a tus flujos.": "Cognitive engines, computer vision, predictive analytics, and AI assistants connected to your workflows.",
        "07 · SEGURIDAD OFENSIVA & AUDITORÍA": "07 · OFFENSIVE SECURITY & AUDIT",
        "Ciberseguridad & Pentesting WWALLACE": "Cybersecurity & WWALLACE Pentesting",
        "Evaluación ética con nuestra reconocida suite WWALLACE sobre contenedores Kali Linux e IA local privada (Ollama), endurecimiento y auditoría continua.": "Ethical assessment with our renowned WWALLACE suite on Kali Linux containers and private local AI (Ollama), hardening, and continuous auditing.",
        "Conocer WWALLACE →": "Explore WWALLACE →",

        // Projects (projects.html)
        "PORTAFOLIO DE INGENIERÍA · QUANTIX": "ENGINEERING PORTFOLIO · QUANTIX",
        "Soluciones reales en Ciberseguridad, Visión Artificial, Comunicaciones TCP/IP, Aplicaciones Web y Mecatrónica.": "Real-world solutions in Cybersecurity, Computer Vision, TCP/IP Communications, Web Apps, and Mechatronics.",
        "Ver Portafolio ↓": "View Portfolio ↓",
        "PROYECTO ESTRELLA · PENTESTING & IA LOCAL": "FLAGSHIP PROJECT · PENTESTING & LOCAL AI",
        "Suite automatizada de auditoría web y hacking ético en contenedor Kali Linux orquestada por IA local (Ollama), con control de tasa, detección OWASP Top 10 y reportes ejecutivos.": "Automated web auditing and ethical hacking suite in a Kali Linux container orchestrated by local AI (Ollama), with rate control, OWASP Top 10 detection, and executive reports.",
        "Explorar WWALLACE →": "Explore WWALLACE →",
        "REPOSITORIOS & DESARROLLOS": "REPOSITORIES & BUILDS",
        "Arquitecturas en Producción": "Production Architectures",
        "Detección de objetos en tiempo real con YOLO combinada con Filtro de Kalman para seguimiento predictivo.": "Real-time object detection with YOLO combined with a Kalman Filter for predictive tracking.",
        "Ver en GitHub →": "View on GitHub →",
        "Gestión clara de cuentas, control de movimientos, saldos y organización financiera personal o empresarial.": "Clear account management, transaction tracking, balances, and personal or business financial organization.",
        "Comunicación en red TCP/IP de baja latencia conectando motores en Rust y Python con simulación 3D en Unity.": "Low-latency TCP/IP network communication bridging Rust and Python engines with 3D simulation in Unity.",
        "WWALLACE · Suite Auditoría Web": "WWALLACE · Web Audit Suite",
        "Contenedor Docker sobre Kali Linux con Planner IA, Nuclei, Nmap, SQLMap y generación automática de informes.": "Docker container on Kali Linux with AI Planner, Nuclei, Nmap, SQLMap, and automated report generation.",
        "Ver Detalles Técnicos →": "View Technical Details →",
        "Nodo IoT & Telemetría Inalámbrica": "IoT Node & Wireless Telemetry",
        "Hardware a medida con sensores de precisión, diseño 3D en SolidWorks y transmisión de datos a la nube.": "Custom hardware with precision sensors, SolidWorks 3D design, and cloud data transmission.",
        "Solicitar similar →": "Request similar →",
        "Asistentes IA & Automatización": "AI Assistants & Automation",
        "Chatbots asesores entrenados para atención al cliente, calificación de leads y soporte 24/7.": "Advisor chatbots trained for customer service, lead qualification, and 24/7 support.",
        "Probar Asesor IA →": "Try AI Advisor →",

        // WWALLACE (wwallace.html)
        "🛡️ PRODUCTO ESTRELLA DE PENTESTING · QUANTIX": "🛡️ FLAGSHIP PENTESTING PRODUCT · QUANTIX",
        "Ataca como un Adversario. Defiende con IA Local.": "Attack like an Adversary. Defend with Local AI.",
        "Solicitar Auditoría / Demo →": "Request Audit / Demo →",
        "Ver Arquitectura V1 & V2": "View V1 & V2 Architecture",
        "¿Por qué WWALLACE?": "Why WWALLACE?",
        "Cero fugas a la nube, cero falsos positivos sin contexto: precisión táctica de principio a fin": "Zero cloud leaks, zero contextless false positives: tactical precision from start to finish",
        "Arsenal Portable & Sigiloso": "Portable & Stealthy Arsenal",
        "IA 100% Offline y Privada": "100% Offline & Private AI",
        "Reportes Listos para Gerencia y Dev": "Reports Ready for Management & Dev",
        "Evolución V1 & V2": "V1 & V2 Evolution",
        "Dos motores independientes: flujo directo de 7 fases en V1 y orquestación cognitiva adaptativa en V2": "Two independent engines: 7-phase direct pipeline in V1 and adaptive cognitive orchestration in V2",
        "Autenticación Dinámica Horaria (V2)": "Dynamic Hourly Authentication (V2)",
        "Puesta en Marcha en Kali Linux": "Deployment on Kali Linux",
        "Estructura del Contenedor": "Container Structure",
        "Variables de Entorno": "Environment Variables",
        "Consultar con Asesor IA": "Ask AI Advisor",

        // About (about.html)
        "EQUIPO DE INGENIERÍA & INVESTIGACIÓN · QUANTIX": "ENGINEERING & RESEARCH TEAM · QUANTIX",
        "Equipo Multidisciplinario de Alto Impacto": "High-Impact Multidisciplinary Team",
        "Ingenieros y desarrolladores especializados en Software, IA, Ciberseguridad, Automatización Industrial, Hardware Embebido y Diseño 3D (SolidWorks).": "Engineers and developers specialized in Software, AI, Cybersecurity, Industrial Automation, Embedded Hardware, and 3D Design (SolidWorks).",
        "Trabaja con Nosotros": "Work with Us",
        "AUTORÍA QUANTIX · CIBERTESTING & AUDITORÍA": "QUANTIX AUTHORSHIP · CYBERTESTING & AUDIT",
        "Desarrolladores de WWALLACE": "Developers of WWALLACE",
        "En QUANTIX somos los autores de WWALLACE, una poderosa herramienta reconocida y ampliamente utilizada en la comunidad de cibertesting (pentesting) y en procesos de auditorías internas de seguridad, diseñada para fortalecer infraestructuras críticas.": "At QUANTIX we are the authors of WWALLACE, a powerful tool widely used across the cybertesting (pentesting) community and internal security audit processes, built to harden critical infrastructure.",
        "Inteligencia Artificial": "Artificial Intelligence",
        "Asistentes inteligentes, modelos predictivos, visión artificial y automatización cognitiva.": "Intelligent assistants, predictive models, computer vision, and cognitive automation.",
        "Web, Apps & Cloud": "Web, Apps & Cloud",
        "Interfaces de vidrio minimalista rápidas, seguras y adaptadas a cualquier dispositivo.": "Fast, secure minimalist glass interfaces adapted to any device.",
        "Mecatrónica & Hardware": "Mechatronics & Hardware",
        "Sistemas embebidos, robótica aplicada, diseño 3D y telemetría en tiempo real.": "Embedded systems, applied robotics, 3D design, and real-time telemetry.",
        "✦ DIRECCIÓN & EQUIPO DE TRABAJO": "✦ LEADERSHIP & TEAM",
        "Junto a nuestro equipo de especialistas en desarrollo Full Stack, Inteligencia Artificial, Ciberseguridad, Mecatrónica y Diseño CAD 3D, coordinamos cada proyecto desde la investigación inicial hasta su despliegue en producción.": "Together with our team of specialists in Full Stack development, Artificial Intelligence, Cybersecurity, Mechatronics, and 3D CAD Design, we coordinate every project from initial research to production deployment.",

        // Downloads (downloads.html)
        "✦ REPOSITORIOS & ARCHIVOS OFICIALES · QUANTIX": "✦ OFFICIAL REPOSITORIES & FILES · QUANTIX",
        "Centro de Descargas": "Download Center",
        "Repositorios GitHub, herramientas, paquetes y documentación listos para descargar": "GitHub repositories, tools, packages, and documentation ready to download",
        "✓ PRIVILEGIO DE ADMINISTRADOR": "✓ ADMIN PRIVILEGE",
        "Publicar Enlace de Repositorio GitHub / Archivo": "Publish GitHub Repository / File Link",
        "Publicar Descarga →": "Publish Download →",
        "Descargar": "Download",
        "Eliminar": "Delete",
        "Aún no hay archivos en esta categoría": "No files in this category yet",
        "Los enlaces publicados aparecerán aquí disponibles para descarga directa.": "Published links will appear here for direct download.",

        // Contact (contact.html)
        "✦ REGISTRO DE SOLICITUDES · GOOGLE SHEETS SYNC": "✦ REQUEST REGISTRATION · GOOGLE SHEETS SYNC",
        "Solicita tu Proyecto o Información": "Request Your Project or Information",
        "Déjanos tus datos y nos comunicaremos contigo de inmediato": "Leave your details and we will contact you right away",
        "Formulario de Solicitud": "Request Form",
        "Cada solicitud queda registrada automáticamente en nuestra hoja de control.": "Every request is automatically logged in our tracking sheet.",
        "Nombre completo *": "Full name *",
        "Correo electrónico *": "Email address *",
        "WhatsApp / Teléfono *": "WhatsApp / Phone *",
        "Área de interés": "Area of interest",
        "Servicio específico": "Specific service",
        "Presupuesto / Urgencia": "Budget / Urgency",
        "Cuéntanos sobre tu proyecto o consulta *": "Tell us about your project or inquiry *",
        "Enviar Solicitud": "Submit Request",
        "¿Prefieres hablar por WhatsApp?": "Prefer to chat on WhatsApp?",
        "Abrir WhatsApp →": "Open WhatsApp →",
        "Canales Oficiales": "Official Channels",
        "Chatear por WhatsApp →": "Chat on WhatsApp →",

        // Legal (legal.html)
        "Acompañamiento legal estratégico, riguroso y humano para trabajadores y empresas en la protección de sus derechos y relaciones laborales.": "Strategic, rigorous, and human legal counsel for employees and companies in protecting labor rights and workplace relations.",
        "Solicitar Consulta": "Request Consultation",
        "Áreas de Práctica ↓": "Practice Areas ↓",
        "ABOGADA · MAGÍSTER Y ESPECIALISTA": "ATTORNEY · MASTER & SPECIALIST",
        "Derecho Laboral & Seguridad Social": "Labor Law & Social Security",
        "Relaciones Laborales & Negociación Colectiva": "Labor Relations & Collective Bargaining",
        "RRHH, Bienestar, Formación & Salario Emocional": "HR, Workplace Wellness, Training & Emotional Salary",
        "ATENCIÓN CONFIDENCIAL": "CONFIDENTIAL COUNSEL",
        "Solicitar Asesoría Jurídica Laboral": "Request Labor Law Consultation",
        "Tipo de consulta laboral": "Type of labor inquiry",
        "Resumen de tu caso o consulta *": "Summary of your case or inquiry *",
        "Enviar Consulta Jurídica": "Send Legal Inquiry",

        // Auth & Profile
        "✦ ACCESO & REGISTRO DE USUARIOS": "✦ USER ACCESS & REGISTRATION",
        "Iniciar Sesión": "Sign In",
        "Crear Cuenta QUANTIX": "Create QUANTIX Account",
        "Accede a tu panel y al Asesor IA personalizado": "Access your dashboard and personalized AI Advisor",
        "Regístrate para guardar tu perfil y recibir asesoría prioritaria": "Register to save your profile and receive priority advisory",
        "Acceder al Sistema": "Sign In to System",
        "Registrarme y Sincronizar": "Register & Sync",
        "¿No tienes cuenta? Regístrate aquí": "Don't have an account? Register here",
        "¿Ya tienes cuenta? Inicia sesión": "Already have an account? Sign in",
        "Confirmar Correo": "Confirm Email",
        "Confirmar Cuenta": "Confirm Account",
        "Reenviar código al correo": "Resend code to email",
        "Mi Perfil": "My Profile",
        "Actualiza tus datos registrados o cambia tu contraseña de forma segura (sincronizado con Google Sheets)": "Update your registered details or change your password securely (synced with Google Sheets)",
        "Guardar Cambios →": "Save Changes →",
        "Gestionar Descargas →": "Manage Downloads →",

        // Chat
        "Asesoría inteligente en Software, Web, Mecatrónica y Servicios": "Smart advisory in Software, Web, Mechatronics, and Services",
        "Enviar": "Send",
        "Hola, soy QUANTIX AI. Cuéntame qué proyecto tecnológico necesitas desarrollar o en qué podemos asesorarte hoy.": "Hello, I am QUANTIX AI. Tell me what tech project you need to build or how we can advise you today."
    };

    const PLACEHOLDER_ES_TO_EN = {
        "Buscar archivo...": "Search file...",
        "Tu nombre y apellido": "Your full name",
        "Tu nombre completo": "Your full name",
        "correo@ejemplo.com": "email@example.com",
        "Ej. Plataforma Web, App, Prototipo": "e.g. Web Platform, App, Prototype",
        "Describe brevemente lo que necesitas...": "Briefly describe what you need...",
        "Describe brevemente tu situación laboral...": "Briefly describe your labor situation...",
        "Tu nombre de usuario": "Your username",
        "Escribe tu consulta para el Asesor IA...": "Write your question for the AI Advisor...",
        "Ej. Ana María Pérez": "e.g. Jane Doe",
        "Nombre de tu empresa o proyecto": "Your company or project name",
        "Empresa o proyecto": "Company or project",
        "Ingresa tu contraseña actual": "Enter your current password",
        "Nueva contraseña segura": "New secure password",
        "Ej. WWALLACE V2 Suite": "e.g. WWALLACE V2 Suite",
        "Qué contiene el repositorio o archivo...": "What the repository or file contains..."
    };

    const originalTextMap = new WeakMap();
    const originalPlaceholderMap = new WeakMap();

    function getCurrentLang() {
        return localStorage.getItem('quantix_lang') || 'es';
    }

    function normalizeText(s) {
        return s.replace(/\s+/g, ' ').trim();
    }

    function translateTextNodes(root, lang) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                const parent = node.parentElement;
                if (!parent) return NodeFilter.FILTER_REJECT;
                const tag = parent.tagName;
                if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'CODE' || tag === 'PRE') {
                    return NodeFilter.FILTER_REJECT;
                }
                if (parent.classList && parent.classList.contains('ascii-banner')) {
                    return NodeFilter.FILTER_REJECT;
                }
                if (!node.nodeValue || !node.nodeValue.trim()) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        });

        let node;
        while ((node = walker.nextNode())) {
            if (!originalTextMap.has(node)) {
                originalTextMap.set(node, node.nodeValue);
            }
            const orig = originalTextMap.get(node);
            if (lang === 'es') {
                node.nodeValue = orig;
            } else {
                const trimmed = normalizeText(orig);
                if (ES_TO_EN[trimmed]) {
                    const leading = orig.match(/^\s*/)[0];
                    const trailing = orig.match(/\s*$/)[0];
                    node.nodeValue = leading + ES_TO_EN[trimmed] + trailing;
                }
            }
        }
    }

    function translatePlaceholders(root, lang) {
        root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
            if (!originalPlaceholderMap.has(el)) {
                originalPlaceholderMap.set(el, el.getAttribute('placeholder'));
            }
            const orig = originalPlaceholderMap.get(el);
            if (lang === 'es') {
                el.setAttribute('placeholder', orig);
            } else if (PLACEHOLDER_ES_TO_EN[orig]) {
                el.setAttribute('placeholder', PLACEHOLDER_ES_TO_EN[orig]);
            }
        });
    }

    function updateLangButtonUI(lang) {
        document.querySelectorAll('.lang-btn-label').forEach((el) => {
            el.textContent = lang === 'en' ? 'EN' : 'ES';
        });
    }

    function applyLanguage(lang) {
        document.documentElement.lang = lang;
        translateTextNodes(document.body, lang);
        translatePlaceholders(document.body, lang);
        updateLangButtonUI(lang);
    }

    window.toggleLanguage = function () {
        const next = getCurrentLang() === 'es' ? 'en' : 'es';
        localStorage.setItem('quantix_lang', next);
        applyLanguage(next);
    };

    window.applyCurrentLanguage = function () {
        applyLanguage(getCurrentLang());
    };

    document.addEventListener('DOMContentLoaded', () => {
        const lang = getCurrentLang();
        applyLanguage(lang);
    });
})();
