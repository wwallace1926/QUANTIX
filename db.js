const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

function hashOtp(code) {
    return crypto.createHash('sha256').update(String(code)).digest('hex');
}

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function ensureDbFile() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], requests: [], downloads: [] }, null, 2));
    }
}

function readDb() {
    ensureDbFile();
    try {
        const raw = fs.readFileSync(DB_FILE, 'utf8');
        const parsed = JSON.parse(raw);
        return {
            users: Array.isArray(parsed.users) ? parsed.users : [],
            requests: Array.isArray(parsed.requests) ? parsed.requests : [],
            downloads: Array.isArray(parsed.downloads) ? parsed.downloads : []
        };
    } catch {
        return { users: [], requests: [], downloads: [] };
    }
}

function writeDb(data) {
    ensureDbFile();
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

function ensureDefaultAdmin() {
    const db = readDb();
    const adminUsername = process.env.ADMIN_USER || 'admin2109';
    const adminPass = process.env.ADMIN_PASSWORD || 'admin2109';
    const existing = db.users.find((u) => u.username === adminUsername);
    if (!existing) {
        const hashedPassword = bcrypt.hashSync(adminPass, 10);
        db.users.push({
            id: 'USR-ADMIN-2109',
            username: adminUsername,
            fullName: 'Administrador QUANTIX',
            email: '',
            phone: '',
            organization: 'QUANTIX',
            role: 'admin',
            verified: true,
            password: hashedPassword,
            createdAt: new Date().toISOString()
        });
        writeDb(db);
        console.log(`✅ Usuario administrador inicial creado: ${adminUsername}`);
    } else if (existing.role !== 'admin' || existing.verified !== true) {
        existing.role = 'admin';
        existing.verified = true;
        writeDb(db);
    }
}

ensureDefaultAdmin();

function findUser(username, email) {
    const db = readDb();
    return db.users.find(
        (u) => u.username === username || (email && u.email && u.email.toLowerCase() === email.toLowerCase())
    );
}

async function registerUser({ username, password, fullName = '', email = '', phone = '', organization = '' }) {
    if (!username || !password || !email) {
        throw new Error('Usuario, correo y contraseña requeridos');
    }

    const db = readDb();
    const existing = db.users.find(
        (u) => u.username === username || (email && u.email && u.email.toLowerCase() === email.toLowerCase())
    );
    if (existing) {
        throw new Error('El usuario o correo ya está registrado');
    }

    const verificationCode = String(crypto.randomInt(100000, 1000000));
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
        id: `USR-${Date.now()}`,
        username,
        fullName,
        email,
        phone,
        organization,
        role: 'user',
        verified: false,
        verificationHash: hashOtp(verificationCode),
        verificationExpires: Date.now() + 15 * 60 * 1000,
        verificationAttempts: 0,
        password: hashedPassword,
        createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    writeDb(db);
    console.log(`✅ Usuario pendiente de verificación: ${username} (${email})`);

    return {
        success: true,
        requiresVerification: true,
        verificationCode,
        user: {
            id: newUser.id,
            username: newUser.username,
            fullName: newUser.fullName,
            email: newUser.email,
            phone: newUser.phone,
            organization: newUser.organization,
            createdAt: newUser.createdAt
        }
    };
}

function verifyUserCode(usernameOrEmail, code) {
    const db = readDb();
    const user = db.users.find(
        (u) => u.username === usernameOrEmail || (u.email && u.email.toLowerCase() === String(usernameOrEmail).toLowerCase())
    );
    if (!user) throw new Error('Usuario no encontrado');
    if (user.verified) return { success: true, alreadyVerified: true, user };

    if ((user.verificationAttempts || 0) >= 5) {
        throw new Error('Demasiados intentos fallidos. Solicita un nuevo código.');
    }
    if (!user.verificationExpires || Date.now() > user.verificationExpires) {
        throw new Error('El código ha expirado. Solicita un nuevo código.');
    }

    const candidateHash = Buffer.from(hashOtp(String(code).trim()), 'hex');
    const storedHash = Buffer.from(user.verificationHash || '', 'hex');
    const isMatch = candidateHash.length === storedHash.length && crypto.timingSafeEqual(candidateHash, storedHash);

    if (!isMatch) {
        user.verificationAttempts = (user.verificationAttempts || 0) + 1;
        writeDb(db);
        throw new Error('Código de verificación incorrecto');
    }

    user.verified = true;
    delete user.verificationHash;
    delete user.verificationExpires;
    delete user.verificationAttempts;
    user.verifiedAt = new Date().toISOString();
    writeDb(db);

    return {
        success: true,
        user: {
            id: user.id,
            username: user.username,
            fullName: user.fullName,
            email: user.email,
            phone: user.phone,
            organization: user.organization,
            createdAt: user.createdAt
        }
    };
}

function resendVerificationCode(usernameOrEmail) {
    const db = readDb();
    const user = db.users.find(
        (u) => u.username === usernameOrEmail || (u.email && u.email.toLowerCase() === String(usernameOrEmail).toLowerCase())
    );
    if (!user) throw new Error('Usuario no encontrado');
    if (user.verified) throw new Error('Esta cuenta ya está verificada');
    if (!user.email) throw new Error('El usuario no tiene correo registrado');

    const verificationCode = String(crypto.randomInt(100000, 1000000));
    user.verificationHash = hashOtp(verificationCode);
    user.verificationExpires = Date.now() + 15 * 60 * 1000;
    user.verificationAttempts = 0;
    writeDb(db);

    return {
        success: true,
        verificationCode,
        email: user.email,
        fullName: user.fullName || user.username,
        username: user.username
    };
}

async function loginUser(username, password) {
    ensureDefaultAdmin();
    const cleanUser = String(username || '').trim();
    const db = readDb();
    const user = db.users.find(
        (u) => u.username.toLowerCase() === cleanUser.toLowerCase() || (u.email && u.email.toLowerCase() === cleanUser.toLowerCase())
    );

    if (!user) {
        throw new Error('Usuario no encontrado');
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
        throw new Error('Contraseña incorrecta');
    }

    if (user.verified === false) {
        const err = new Error('Cuenta pendiente de confirmación. Ingresa el código enviado a tu correo.');
        err.needsVerification = true;
        err.username = user.username;
        throw err;
    }

    return {
        success: true,
        id: user.id,
        username: user.username,
        fullName: user.fullName || user.username,
        email: user.email || '',
        phone: user.phone || '',
        organization: user.organization || '',
        role: user.role || (user.username === (process.env.ADMIN_USER || 'admin2109') ? 'admin' : 'user')
    };
}

function getUserProfile(username) {
    ensureDefaultAdmin();
    const db = readDb();
    const user = db.users.find((u) => u.username === username);
    if (!user) throw new Error('Usuario no encontrado');
    return {
        id: user.id,
        username: user.username,
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        organization: user.organization || '',
        role: user.role || 'user',
        createdAt: user.createdAt
    };
}

async function updateUserProfile(username, { fullName, email, phone, organization, currentPassword, newPassword }) {
    const db = readDb();
    const user = db.users.find((u) => u.username === username);
    if (!user) throw new Error('Usuario no encontrado');

    if (newPassword) {
        if (!currentPassword) {
            throw new Error('Debes ingresar tu contraseña actual para cambiarla');
        }
        const valid = await bcrypt.compare(currentPassword, user.password);
        if (!valid) {
            throw new Error('La contraseña actual es incorrecta');
        }
        user.password = await bcrypt.hash(newPassword, 10);
    }

    if (typeof fullName === 'string') user.fullName = fullName;
    if (typeof email === 'string') user.email = email;
    if (typeof phone === 'string') user.phone = phone;
    if (typeof organization === 'string') user.organization = organization;
    user.updatedAt = new Date().toISOString();

    writeDb(db);
    return {
        success: true,
        user: {
            id: user.id,
            username: user.username,
            fullName: user.fullName || '',
            email: user.email || '',
            phone: user.phone || '',
            organization: user.organization || '',
            role: user.role || 'user',
            updatedAt: user.updatedAt
        }
    };
}

async function saveContact(name, email, subject, message, extra = {}) {
    const db = readDb();
    const newRequest = {
        id: `SOL-${Date.now()}`,
        name,
        email,
        phone: extra.phone || '',
        area: extra.area || 'Tecnología',
        serviceType: subject || extra.serviceType || 'Información general',
        budget: extra.budget || '',
        sourcePage: extra.sourcePage || 'web',
        message,
        timestamp: new Date().toISOString()
    };

    db.requests.push(newRequest);
    writeDb(db);
    console.log(`✅ Solicitud guardada: ${name} - ${email} (${newRequest.serviceType})`);
    return { success: true, request: newRequest };
}

function getUsers() {
    return readDb().users;
}

function getContacts() {
    return readDb().requests;
}

function getDownloads() {
    return readDb().downloads;
}

function setDownloads(items) {
    if (!Array.isArray(items)) return [];
    const db = readDb();
    db.downloads = items;
    writeDb(db);
    return db.downloads;
}

function addDownload({ title, category = 'Software', version = '', fileSize = '', description = '', url, createdBy = 'admin' }) {
    if (!title || !url) {
        throw new Error('Título y URL de descarga son obligatorios');
    }
    const db = readDb();
    const item = {
        id: `DL-${Date.now()}`,
        title,
        category,
        version,
        fileSize,
        description,
        url,
        createdBy,
        createdAt: new Date().toISOString()
    };
    db.downloads.unshift(item);
    writeDb(db);
    console.log(`✅ Descarga publicada: ${title}`);
    return item;
}

function deleteDownload(id) {
    const db = readDb();
    const initialLen = db.downloads.length;
    db.downloads = db.downloads.filter((d) => d.id !== id);
    if (db.downloads.length === initialLen) {
        throw new Error('Archivo no encontrado');
    }
    writeDb(db);
    return { success: true };
}

module.exports = {
    registerUser,
    verifyUserCode,
    resendVerificationCode,
    loginUser,
    getUserProfile,
    updateUserProfile,
    saveContact,
    getUsers,
    getContacts,
    getDownloads,
    setDownloads,
    addDownload,
    deleteDownload,
    findUser
};
