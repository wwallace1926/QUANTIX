const https = require('https');
const { URL } = require('url');

/**
 * Google Sheets Synchronization Service
 * Sends user registrations and service/work requests to a Google Apps Script Web App webhook.
 * Compatible with Node 16+ (uses global fetch if available, or built-in https with redirect support).
 */

function postJsonWithRedirects(targetUrl, bodyString, redirectsLeft = 5) {
    return new Promise((resolve, reject) => {
        const parsed = new URL(targetUrl);
        const options = {
            hostname: parsed.hostname,
            port: parsed.port || 443,
            path: parsed.pathname + parsed.search,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(bodyString)
            }
        };

        const req = https.request(options, (res) => {
            if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirectsLeft > 0) {
                res.resume();
                // Google Apps Script responds with a 302 redirect to a GET result URL
                if (res.statusCode === 302 || res.statusCode === 303) {
                    https.get(res.headers.location, (getRes) => {
                        let data = '';
                        getRes.on('data', (chunk) => { data += chunk; });
                        getRes.on('end', () => resolve({ status: getRes.statusCode, text: data }));
                    }).on('error', reject);
                    return;
                }
                return postJsonWithRedirects(res.headers.location, bodyString, redirectsLeft - 1)
                    .then(resolve)
                    .catch(reject);
            }

            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => resolve({ status: res.statusCode, text: data }));
        });

        req.on('error', reject);
        req.write(bodyString);
        req.end();
    });
}

async function syncToGoogleSheets(sheetType, payload) {
    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;

    if (!webhookUrl || webhookUrl.includes('your_google_apps_script')) {
        console.log(`ℹ️ Google Sheets webhook not configured. Saved ${sheetType} locally.`);
        return { synced: false, reason: 'GOOGLE_SHEETS_WEBHOOK_URL not configured' };
    }

    const bodyString = JSON.stringify({
        sheetType, // 'usuario' | 'solicitud'
        timestamp: new Date().toISOString(),
        ...payload
    });

    try {
        let statusCode = 200;
        let text = '';

        if (typeof fetch === 'function') {
            const response = await fetch(webhookUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: bodyString
            });
            statusCode = response.status;
            text = await response.text();
        } else {
            const res = await postJsonWithRedirects(webhookUrl, bodyString);
            statusCode = res.status;
            text = res.text;
        }

        if (statusCode < 200 || statusCode >= 400) {
            throw new Error(`HTTP ${statusCode}: ${text}`);
        }

        let data = {};
        try {
            data = JSON.parse(text);
        } catch {
            data = { raw: text };
        }

        console.log(`✅ Sincronizado con Google Sheets (${sheetType})`);
        return { synced: true, data };
    } catch (error) {
        console.error(`⚠️ Error sincronizando con Google Sheets (${sheetType}):`, error.message);
        return { synced: false, error: error.message };
    }
}

function getJsonWithRedirects(targetUrl, redirectsLeft = 5) {
    return new Promise((resolve, reject) => {
        https.get(targetUrl, (res) => {
            if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirectsLeft > 0) {
                res.resume();
                return getJsonWithRedirects(res.headers.location, redirectsLeft - 1)
                    .then(resolve)
                    .catch(reject);
            }
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => resolve({ status: res.statusCode, text: data }));
        }).on('error', reject);
    });
}

async function fetchDownloadsFromGoogleSheets() {
    const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
    if (!webhookUrl || webhookUrl.includes('your_google_apps_script')) {
        return { ok: false, downloads: [] };
    }

    const separator = webhookUrl.includes('?') ? '&' : '?';
    const url = `${webhookUrl}${separator}sheetType=descargas`;

    try {
        let statusCode = 200;
        let text = '';

        if (typeof fetch === 'function') {
            const response = await fetch(url, { method: 'GET', redirect: 'follow' });
            statusCode = response.status;
            text = await response.text();
        } else {
            const res = await getJsonWithRedirects(url);
            statusCode = res.status;
            text = res.text;
        }

        if (statusCode < 200 || statusCode >= 400) {
            throw new Error(`HTTP ${statusCode}`);
        }

        const data = JSON.parse(text);
        if (data && data.ok && Array.isArray(data.downloads)) {
            return { ok: true, downloads: data.downloads };
        }
        return { ok: false, downloads: [] };
    } catch (error) {
        console.error('⚠️ Error leyendo descargas desde Google Sheets:', error.message);
        return { ok: false, downloads: [] };
    }
}

module.exports = { syncToGoogleSheets, fetchDownloadsFromGoogleSheets };
