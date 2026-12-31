/** @OnlyCurrentDoc  Solo puede tocar esta hoja, ninguna otra. */
// Va en una hoja de Google: Extensiones > Apps Script. Se publica como aplicación web, "Ejecutar como: yo", "Acceso: cualquier persona".
// Cada ruta es una fila, y mientras se contesta se actualiza la misma. Si alguien hace dos, comparten la hora en «empezo».
const CAMPOS = ['id', 'empezo', 'ultimo', 'paso', 'estoy', 'voy', 'dudaba', 'antes', 'domina', 'falta', 'semana', 'cambio', 'contacto', 'pantalla', 'freno', 'otro', 'ia', 'tiempo', 'jefe', 'revisa', 'intento', 'opinion', 'tambien', 'hace'];
const LARGO = { antes: 240, semana: 240, contacto: 80, otro: 160, intento: 400, opinion: 400, hace: 160 };

function doPost(e) {
  const candado = LockService.getScriptLock();
  try {
    candado.waitLock(10000);
    if (!e.postData || e.postData.contents.length > 6000) throw new Error('muy largo');
    const d = JSON.parse(e.postData.contents);
    if (!/^[0-9a-f-]{36}$/.test(d.id)) throw new Error('sin id');
    const hoja = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    // columnas nuevas: se agregan al final y las filas de antes no se mueven
    if (hoja.getLastColumn() < CAMPOS.length) hoja.getRange(1, 1, 1, CAMPOS.length).setValues([CAMPOS]);
    if (hoja.getLastRow() > 5000) throw new Error('hoja llena');
    // una celda que empieza con =, +, - o @ se leería como fórmula: va con apóstrofo
    const fila = CAMPOS.map(c => { const v = String(d[c] ?? '').slice(0, LARGO[c] || 120); return /^[=+\-@]/.test(v) ? "'" + v : v; });
    const donde = hoja.getRange(1, 1, hoja.getLastRow(), 1).createTextFinder(d.id).matchEntireCell(true).findNext();
    if (donde) hoja.getRange(donde.getRow(), 1, 1, CAMPOS.length).setValues([fila]); else hoja.appendRow(fila);
    return responde({ ok: true });
  } catch (error) { return responde({ ok: false }); } finally { candado.releaseLock(); }
}
const responde = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
