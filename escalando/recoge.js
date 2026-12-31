// A dónde van las respuestas: el Apps Script que está en recoger.gs, que las escribe en una hoja de Google privada.
// Con DESTINO vacío, solo se guardan dentro de claude.ai.
const DESTINO = 'https://script.google.com/macros/s/AKfycbzewGRL51QIEZ5jpxPFAwNrAc_tHcmHpb5zJlOW5-OKIfC3DwvGQ5BeKsF4YljpXNWivQ/exec';
const HAY_HOJA = !!DESTINO || !!window.claude?.use;
const recoge = (() => {
  let base;
  const nube = () => (base ??= window.claude?.use ? Promise.race([window.claude.use('db'), new Promise(r => setTimeout(r, 8000, null))]).catch(() => null) : Promise.resolve(null));
  let turno = Promise.resolve();
  // manda la fila entera cada vez: la misma persona siempre escribe en la misma fila
  return fila => (turno = turno.then(async () => {
    try {
      if (DESTINO) { const r = await fetch(DESTINO, { method: 'POST', body: JSON.stringify(fila) }); return (await r.json()).ok === true; }
      const db = await nube();
      if (!db) return false;
      await db.doc('respuestas/' + fila.id).set(fila);
      return true;
    } catch { return false; }
  }));
})();
