// A dónde van las respuestas: el Apps Script que está en recoger.gs, que las escribe en una hoja de Google privada.
// Con DESTINO vacío, solo se guardan dentro de claude.ai.
const DESTINO = 'https://script.google.com/macros/s/AKfycbzewGRL51QIEZ5jpxPFAwNrAc_tHcmHpb5zJlOW5-OKIfC3DwvGQ5BeKsF4YljpXNWivQ/exec';
const HAY_HOJA = !!DESTINO || !!window.claude?.use;
const recoge = (() => {
  let base, espera = null, activa = false;
  const nube = () => (base ??= window.claude?.use ? Promise.race([window.claude.use('db'), new Promise(r => setTimeout(r, 8000, null))]).catch(() => null) : Promise.resolve(null));
  const envia = async fila => {
    try {
      if (DESTINO) { const r = await fetch(DESTINO, { method: 'POST', body: JSON.stringify(fila), keepalive: true }); return (await r.json()).ok === true; }
      const db = await nube();
      if (!db) return false;
      await db.doc('respuestas/' + fila.id).set(fila);
      return true;
    } catch { return false; }
  };
  // cada vez va la fila entera, así que de las que esperan solo hace falta la última
  const corre = async () => { activa = true; while (espera) { const x = espera; espera = null; const ok = await envia(x.fila); for (const f of x.avisa) f(ok); } activa = false; };
  // si cierra la página con algo sin mandar, sale igual
  addEventListener('pagehide', () => { if (espera && DESTINO) navigator.sendBeacon?.(DESTINO, JSON.stringify(espera.fila)); });
  return fila => new Promise(f => { if (espera) { espera.fila = fila; espera.avisa.push(f); } else espera = { fila, avisa: [f] }; if (!activa) corre(); });
})();
