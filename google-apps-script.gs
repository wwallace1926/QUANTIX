/**
 * Google Apps Script para sincronizar QUANTIX con Google Sheets.
 * 
 * Pestañas automáticas:
 * - Usuarios (registros y actualizaciones de perfil)
 * - Solicitudes (formularios de trabajo, información y asesoría jurídica)
 * - Descargas (enlaces y repositorios publicados por el admin)
 */

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var type = data.sheetType || 'solicitud';

    if (type === 'verificacion_correo') {
      if (data.email && data.code) {
        var subject = 'QUANTIX - Código de confirmación de registro';
        var htmlBody =
          '<div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;padding:24px;background:#0a0f18;color:#ffffff;border-radius:12px;border:1px solid #328ba8;">' +
          '<h2 style="color:#00e5ff;margin-top:0;">QUANTIX</h2>' +
          '<p>Hola <strong>' + (data.fullName || data.username || '') + '</strong>,</p>' +
          '<p>Usa este código de confirmación para activar tu cuenta (válido por 15 minutos):</p>' +
          '<div style="font-size:28px;font-weight:bold;letter-spacing:6px;padding:14px 20px;background:#111c2d;border-radius:8px;text-align:center;color:#00e5ff;margin:18px 0;">' +
          data.code +
          '</div>' +
          '<p style="font-size:12px;color:#94a3b8;">Si no solicitaste este registro, puedes ignorar este mensaje.</p>' +
          '</div>';
        MailApp.sendEmail({
          to: data.email,
          subject: subject,
          htmlBody: htmlBody
        });
      }
    } else if (type === 'usuario') {
      var userSheet = ss.getSheetByName('Usuarios') || ss.insertSheet('Usuarios');
      if (userSheet.getLastRow() === 0) {
        userSheet.appendRow([
          'ID', 'Fecha Registro', 'Nombre Completo', 'Usuario', 'Email', 'Teléfono / WhatsApp', 'Organización', 'Última Actualización'
        ]);
        userSheet.getRange(1, 1, 1, 8).setFontWeight('bold');
      }
      userSheet.appendRow([
        data.id || '',
        data.createdAt || data.timestamp || new Date().toISOString(),
        data.fullName || '',
        data.username || '',
        data.email || '',
        data.phone || '',
        data.organization || '',
        ''
      ]);
    } else if (type === 'usuario_actualizado') {
      var uSheet = ss.getSheetByName('Usuarios') || ss.insertSheet('Usuarios');
      if (uSheet.getLastRow() === 0) {
        uSheet.appendRow([
          'ID', 'Fecha Registro', 'Nombre Completo', 'Usuario', 'Email', 'Teléfono / WhatsApp', 'Organización', 'Última Actualización'
        ]);
        uSheet.getRange(1, 1, 1, 8).setFontWeight('bold');
      }
      var rows = uSheet.getDataRange().getValues();
      var updated = false;
      for (var i = 1; i < rows.length; i++) {
        if (String(rows[i][3]) === String(data.username)) {
          uSheet.getRange(i + 1, 3).setValue(data.fullName || '');
          uSheet.getRange(i + 1, 5).setValue(data.email || '');
          uSheet.getRange(i + 1, 6).setValue(data.phone || '');
          uSheet.getRange(i + 1, 7).setValue(data.organization || '');
          uSheet.getRange(i + 1, 8).setValue(data.updatedAt || new Date().toISOString());
          updated = true;
          break;
        }
      }
      if (!updated) {
        uSheet.appendRow([
          data.id || '',
          data.updatedAt || new Date().toISOString(),
          data.fullName || '',
          data.username || '',
          data.email || '',
          data.phone || '',
          data.organization || '',
          data.updatedAt || new Date().toISOString()
        ]);
      }
    } else if (type === 'descarga') {
      var dlSheet = ss.getSheetByName('Descargas') || ss.insertSheet('Descargas');
      if (dlSheet.getLastRow() === 0) {
        dlSheet.appendRow([
          'ID', 'Fecha', 'Título', 'Categoría', 'Versión', 'Tamaño', 'URL', 'Descripción', 'Publicado Por'
        ]);
        dlSheet.getRange(1, 1, 1, 9).setFontWeight('bold');
      }
      dlSheet.appendRow([
        data.id || '',
        data.createdAt || new Date().toISOString(),
        data.title || '',
        data.category || '',
        data.version || '',
        data.fileSize || '',
        data.url || '',
        data.description || '',
        data.createdBy || 'admin2109'
      ]);
    } else if (type === 'eliminar_descarga') {
      var delSheet = ss.getSheetByName('Descargas');
      if (delSheet && delSheet.getLastRow() > 1) {
        var dlRows = delSheet.getDataRange().getValues();
        for (var j = dlRows.length - 1; j >= 1; j--) {
          if (String(dlRows[j][0]) === String(data.id)) {
            delSheet.deleteRow(j + 1);
          }
        }
      }
    } else {
      var reqSheet = ss.getSheetByName('Solicitudes') || ss.insertSheet('Solicitudes');
      if (reqSheet.getLastRow() === 0) {
        reqSheet.appendRow([
          'ID', 'Fecha', 'Nombre', 'Email', 'Teléfono / WhatsApp', 'Área', 'Servicio / Asunto', 'Presupuesto', 'Origen', 'Mensaje'
        ]);
        reqSheet.getRange(1, 1, 1, 10).setFontWeight('bold');
      }
      reqSheet.appendRow([
        data.id || '',
        data.timestamp || new Date().toISOString(),
        data.name || '',
        data.email || '',
        data.phone || '',
        data.area || 'Tecnología',
        data.serviceType || '',
        data.budget || 'Por definir',
        data.sourcePage || 'web',
        data.message || ''
      ]);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, sheetType: type }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    var sheetType = (e && e.parameter && e.parameter.sheetType) || 'descargas';
    var ss = SpreadsheetApp.getActiveSpreadsheet();

    if (sheetType === 'descargas') {
      var dlSheet = ss.getSheetByName('Descargas');
      if (!dlSheet || dlSheet.getLastRow() <= 1) {
        return ContentService
          .createTextOutput(JSON.stringify({ ok: true, downloads: [] }))
          .setMimeType(ContentService.MimeType.JSON);
      }

      var rows = dlSheet.getDataRange().getValues();
      var downloads = [];
      for (var i = rows.length - 1; i >= 1; i--) {
        var r = rows[i];
        if (!r[2] && !r[6]) continue;
        downloads.push({
          id: String(r[0] || ('DL-' + i)),
          createdAt: r[1] ? String(r[1]) : '',
          title: String(r[2] || ''),
          category: String(r[3] || 'Software'),
          version: String(r[4] || ''),
          fileSize: String(r[5] || ''),
          url: String(r[6] || ''),
          description: String(r[7] || ''),
          createdBy: String(r[8] || 'admin2109')
        });
      }

      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, downloads: downloads }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.toString(), downloads: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
