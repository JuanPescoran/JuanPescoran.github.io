const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const azar = semilla => () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

/* ---------- estrellas del fondo: se pintan una vez ---------- */
{
  const e = document.createElement('canvas'), a = azar(311); e.width = e.height = 640; const g = e.getContext('2d');
  g.fillStyle = '#03030a'; g.fillRect(0, 0, 640, 640);
  for (let i = 0; i < 520; i++) { const t = a() ** 5 * 1.5 + .35; g.globalAlpha = .18 + a() * .5; g.fillStyle = a() < .15 ? '#ffd2c6' : a() < .4 ? '#a9c4ff' : '#fff'; g.beginPath(); g.arc(a() * 640, a() * 640, t * .7, 0, 7); g.fill(); }
  document.documentElement.style.background = `#03030a url(${e.toDataURL()})`;
}

/* ---------- idioma, con amanecer ---------- */
let lengua = 'es';
const alTraducir = [];
function traduce(el, l) { el.dataset.es ??= el.innerHTML; el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.es; }
function aplica(l) {
  lengua = l; document.documentElement.lang = l;
  $$('[data-en]').forEach(e => traduce(e, l));
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
  alTraducir.forEach(f => f());
}
let barrido = null;
const portada = $('#portada');
const suave = k => k * k * (3 - 2 * k);
const estado = {
  luz: 0,
  get cambiando() { return !!barrido; },
  paso() {
    if (!barrido) return;
    const k = Math.min(1, (performance.now() - barrido.desde) / 1300);
    this.luz = barrido.a + (barrido.b - barrido.a) * suave(k);
  },
};
let elPlaneta = null, termina = null;
/* Las piezas que se mueven al bajar: la copia las sigue para que ambos lados vayan juntos */
const CON_PESO = '.titulo, .astro, #lunas .carrusel, #notas li, .paradas img, .paradas li > div, #bitacora article';
/* La página de antes, copiada tal cual encima de la nueva. Va en el documento, así que baja y sube con ella. */
function copiaAntes() {
  const capa = document.createElement('div'); capa.className = 'clon'; capa.inert = true; capa.setAttribute('aria-hidden', 'true');
  capa.style.background = document.documentElement.style.background;
  for (const el of $$('body > header, body > main, body > footer')) {
    const c = el.cloneNode(true), de = [...el.querySelectorAll('canvas')], a = [...c.querySelectorAll('canvas')];
    de.forEach((cv, i) => { cv.pinta?.(); a[i].width = cv.width; a[i].height = cv.height; if (cv.width && cv.height) a[i].getContext('2d').drawImage(cv, 0, 0); });
    capa.appendChild(c);
  }
  return capa;
}
/* la línea del día cruza toda la pantalla: a un lado queda la página de antes y al otro la nueva */
function cambia(l) {
  termina?.();
  if (l === lengua) return;
  const b = l === 'en' ? 1 : 0;
  if (QUIETO.matches) { aplica(l); estado.luz = b; elPlaneta?.pinta(); return; }
  const raiz = document.documentElement, y0 = scrollY;
  /* un texto a media pantalla sirve de ancla: queda a la misma altura en los dos idiomas */
  const ancla = $$('main [data-en]').map(e => [e, e.getBoundingClientRect().top]).sort((p, q) => Math.abs(p[1] - innerHeight * .4) - Math.abs(q[1] - innerHeight * .4))[0];
  const capa = copiaAntes(), vivas = $$(CON_PESO), copias = [...capa.querySelectorAll(CON_PESO)], carril = $('#carril'), corrido = carril.scrollLeft;
  raiz.style.overflowAnchor = 'none';
  aplica(l);
  if (y0 > 0 && ancla) scrollTo({ top: scrollY + ancla[0].getBoundingClientRect().top - ancla[1], behavior: 'instant' });
  const raya = document.createElement('div'); raya.className = 'raya'; raya.setAttribute('aria-hidden', 'true');
  capa.style.top = scrollY - y0 + 'px'; capa.style.height = raiz.scrollHeight - (scrollY - y0) + 'px';
  document.body.append(capa, raya);
  capa.querySelector('#carril').scrollLeft = corrido;
  barrido = { a: estado.luz, b, desde: performance.now() }; elPlaneta?.pinta();
  let id = 0;
  const cuadro = () => {
    const k = Math.min(1, (performance.now() - barrido.desde) / 1300), W = raiz.clientWidth;
    const desde = b ? 1.08 * W : -.08 * W, hasta = b ? -.08 * W : 1.08 * W, x = desde + (hasta - desde) * suave(k);
    capa.style.clipPath = b ? `inset(0 ${W - x}px 0 0)` : `inset(0 0 0 ${x}px)`;
    raya.style.transform = `translateX(${x - 60}px)`;
    vivas.forEach((v, i) => { const c = copias[i]; if (c) { c.style.translate = v.style.translate; c.style.scale = v.style.scale; c.style.opacity = v.style.opacity; } });
    if (k < 1) id = requestAnimationFrame(cuadro); else termina();
  };
  const reloj = setTimeout(() => termina?.(), 1800);
  termina = () => { termina = null; cancelAnimationFrame(id); clearTimeout(reloj); capa.remove(); raya.remove(); raiz.style.overflowAnchor = ''; barrido = null; estado.luz = b; elPlaneta?.pinta(); };
  cuadro();
}
$$('[data-lang]').forEach(b => b.onclick = () => cambia(b.dataset.lang));
$('#alba').onclick = $('#mundo').onclick = () => cambia(lengua === 'es' ? 'en' : 'es');
const pedido = new URLSearchParams(location.search).get('lang');
aplica(['es', 'en'].includes(pedido) ? pedido : (navigator.language || 'es').startsWith('es') ? 'es' : 'en');
estado.luz = lengua === 'en' ? 1 : 0;
elPlaneta = tierra($('#planeta'), $('#mundo'), estado);
if (!elPlaneta) document.documentElement.classList.add('sinluz');

/* ---------- constelaciones: cada una con la forma de lo que hace ---------- */
const fila = (...p) => p.slice(1).map((x, i) => [p[i], x]);
const CIELOS = {
  /* la voz entra revuelta, pasa por la reja y sale en calma */
  pgso: [[[10, 100], [32, 62], [52, 142], [76, 28], [100, 164], [124, 58], [150, 96], [176, 22], [176, 168], [202, 96], [232, 84], [262, 104], [310, 95]], [...fila(0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12), [7, 8]], [3, 7, 8, 12]],
  /* la fragua en medio y los oficios que salieron de ella */
  skills: [[[160, 96], [64, 40], [254, 38], [106, 156], [28, 108], [212, 158], [294, 104]], [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 4], [2, 6]], [0]],
  /* va en bicicleta con los brazos arriba; adelante, la estrella que lo hace esperar */
  manos: [[[52, 146], [150, 146], [98, 148], [82, 98], [138, 94], [98, 56], [106, 30], [62, 20], [142, 14], [120, 116], [272, 62], [272, 172], [75, 160], [52, 173], [29, 160], [29, 132], [52, 119], [75, 132], [173, 160], [150, 173], [127, 160], [127, 132], [150, 119], [173, 132]], [[0, 2], [0, 3], [3, 2], [2, 4], [4, 1], [3, 5], [5, 6], [5, 7], [5, 8], [3, 9], [9, 2], [10, 11], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 12], [18, 19], [19, 20], [20, 21], [21, 22], [22, 23], [23, 18]], [7, 8, 10], [10, 11]],
  /* un pedido, cuatro formas de organizarse, una revisión y un solo cambio */
  kallpa: [[[14, 95], [112, 22], [94, 68], [134, 68], [92, 110], [130, 102], [116, 132], [84, 170], [114, 170], [144, 170], [232, 95], [306, 95]], [[0, 1], [1, 10], [0, 2], [2, 3], [3, 10], [0, 4], [4, 5], [5, 6], [6, 4], [5, 10], [0, 7], [7, 8], [8, 9], [9, 10], [10, 11]], [0, 10, 11]],
  /* una pluma que escribe */
  taller: [[[92, 158], [58, 92], [82, 30], [140, 24], [152, 84], [98, 88], [132, 172], [168, 152], [204, 172], [240, 152], [276, 168], [308, 150]], [...fila(0, 1, 2, 3, 4, 0, 5), ...fila(0, 6, 7, 8, 9, 10, 11)], [0, 2, 11]],
  falta: [[[160, 14], [181, 71], [240, 71], [193, 107], [211, 166], [160, 130], [109, 166], [127, 107], [80, 71], [139, 71]], fila(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0), [0, 2, 4, 6, 8]],
};
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="halo"><stop offset="0" stop-color="#dfe8ff" stop-opacity=".85"/><stop offset=".25" stop-color="#9db2ff" stop-opacity=".32"/><stop offset="1" stop-color="#7d8cff" stop-opacity="0"/></radialGradient><radialGradient id="halo-coral"><stop offset="0" stop-color="#ffd0c4" stop-opacity=".85"/><stop offset=".25" stop-color="#ff9a88" stop-opacity=".32"/><stop offset="1" stop-color="#ff7c66" stop-opacity="0"/></radialGradient></defs></svg>');
const verSVG = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('espera', !e.isIntersecting && e.boundingClientRect.top > 0)), { threshold: .15 });
for (const s of $$('svg[data-c]')) {
  const [p, l, grandes, brasa = []] = CIELOS[s.dataset.c], a = azar(s.dataset.c.length * 97 + 13);
  const linea = (c, extra) => ([i, j], n) => `<line class="${c}${brasa.includes(i) ? ' brasa' : ''}" pathLength="1" style="--n:${n}" x1="${p[i][0]}" y1="${p[i][1]}" x2="${p[j][0]}" y2="${p[j][1]}"/>`;
  const estrella = ([x, y], i) => { const g = grandes.includes(i), r = g ? 3.1 : 1.5 + a() * .7, h = g ? 21 : 9 + a() * 4;
    return `<g class="estrella${brasa.includes(i) ? ' brasa' : ''}" style="--n:${i}"><circle class="halo" cx="${x}" cy="${y}" r="${h}"/>${g ? `<path class="rayo" d="M${x - 17} ${y}L${x} ${y - 1}L${x + 17} ${y}L${x} ${y + 1}ZM${x} ${y - 17}L${x + 1} ${y}L${x} ${y + 17}L${x - 1} ${y}Z"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}"/></g>`; };
  s.innerHTML = l.map(linea('')).join('') + l.map(linea('pulso')).join('') + p.map(estrella).join('');
  if (!QUIETO.matches) { const li = s.closest('li'); li.classList.add('espera'); verSVG.observe(li); }
}

/* ---------- las siete skills: cada estrella cuenta la suya ---------- */
{
  const OFICIOS = [
    ['skill-forge', 'Hace las demás: entrevista, contrato, pruebas y medida.', 'Makes the others: interview, contract, tests and measurement.'],
    ['investigar', 'Dice si algo va o no va, con lo que está a favor y lo que está en contra.', 'Says whether something is worth it, with the evidence for and against.'],
    ['exponer', 'Prepara la exposición: láminas, guion y las preguntas difíciles.', 'Prepares the talk: slides, script and the hard questions.'],
    ['developer', 'Cambia el código, lo prueba y explica cada archivo.', 'Changes the code, tests it and explains every file.'],
    ['po', 'Convierte un pedido vago en uno claro y lo parte en pasos.', 'Turns a vague request into a clear one and splits it into steps.'],
    ['frontend', 'Diseña páginas con una idea propia y las mira en movimiento. Esta la hice con ella.', 'Designs pages with an idea of their own and watches them move. I made this one with it.'],
    ['estudiar', 'Enseña con casos hasta que los resuelves sin ayuda.', 'Teaches with cases until you solve them on your own.'],
  ];
  const caja = $('#oficio'), figura = $('.figura'), puntos = CIELOS.skills[0];
  const botones = OFICIOS.map((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', o[0]); b.style.left = puntos[i][0] / 3.2 + '%'; b.style.top = puntos[i][1] / 1.9 + '%'; b.onclick = () => elige(i); figura.appendChild(b); return b; });
  let cual = 0;
  const pinta = () => {
    const o = OFICIOS[cual], en = lengua === 'en' ? 1 : 0;
    caja.innerHTML = `<h4>${o[0]}</h4><p>${o[1 + en]}</p>`;
  };
  const elige = i => { cual = i; botones.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); pinta(); };
  alTraducir.push(pinta); elige(1);
}

/* ---------- lunas: se pasan con el dedo ---------- */
{
  const carril = $('#carril'), lis = [...carril.children], huecos = $$('.luna'), fases = $('#fases');
  const TIPO = [['obra', .16, -.16, -.07], ['cupones', .30, .12, -.09], ['discos', .34, .32, -.09], ['rutas', .12, .10, 0]], F = nor([.05, .12, .99]);
  const b = azar(23), S = new Float32Array(Array.from({ length: 9 }, (_, i) => { const z = 1 - (i + .5) / 9 * 2, t = i * 2.4 + b() * .8, r = Math.sqrt(1 - z * z); return [Math.cos(t) * r, z, Math.sin(t) * r]; }).flat());
  lis.forEach(() => fases.append(document.createElement('i')));
  const centro = l => l.offsetLeft + l.offsetWidth / 2 - carril.clientWidth / 2;
  const actual = () => { const x = carril.scrollLeft; return lis.reduce((m, l, i) => Math.abs(centro(l) - x) < Math.abs(centro(lis[m]) - x) ? i : m, 0); };
  const marca = () => { const n = actual(); [...fases.children].forEach((f, i) => f.classList.toggle('llena', i === n)); lis.forEach((l, i) => l.classList.toggle('lejos', i !== n)); $('#antes').disabled = carril.scrollLeft < 8; $('#luego').disabled = carril.scrollLeft > carril.scrollWidth - carril.clientWidth - 8; };
  const motor = astros($('#satelites'), p => {
    const base = $('#satelites').getBoundingClientRect(), W = p.ancho;
    const cuerpos = huecos.map((h, i) => { const r = h.getBoundingClientRect(), x0 = r.left - base.left + r.width / 2, x = W / 2 + (x0 - W / 2) * (W < 860 ? .74 : .92), y = r.top - base.top + r.height / 2, k = Math.min(1, Math.abs(x - W / 2) / Math.max(320, W * .6)), [tipo, hacia, lado, vel] = TIPO[i];
      return { tipo, x, y, r: Math.min(r.width, r.height) * (tipo === 'discos' ? .32 : .40) * (1 - .22 * k), t: p.t + i * 3, alfa: 1 - .45 * k, sol: nor([-.58, .48, .66]), M: mira((vel ? p.t * vel : .3 * Math.sin(p.t * .12)) + (W / 2 - x) / 300, hacia, lado), ancho: 1.7, F, S }; });
    return { cuerpos };
  });
  carril.addEventListener('scroll', () => { marca(); if (fijo()) motor?.pinta(); }, { passive: true }); new ResizeObserver(marca).observe(carril);
  if (innerWidth >= 860) carril.scrollLeft = centro(lis[1]);
  marca();
  const ve = n => { const l = lis[Math.max(0, Math.min(lis.length - 1, actual() + n))]; carril.scrollTo({ left: centro(l), behavior: QUIETO.matches ? 'auto' : 'smooth' }); };
  $('#antes').onclick = () => ve(-1); $('#luego').onclick = () => ve(1);
}

/* ---------- la bitácora: una foto de larga exposición que se abre al leer ---------- */
{
  const cv = $('#noche'), sec = $('#bitacora'), g = cv.getContext('2d'), a = azar(907);
  const E = Array.from({ length: 560 }, () => ({ r: .02 + a() ** .62 * 1.5, a: a() * 6.283, l: .35 + a() * .65, g: .6 + a() ** 4 * 2, o: .26 + a() ** 2 * .74, c: a() < .16 ? '#ffb9a6' : a() < .5 ? '#a9c0ff' : '#eef2ff' }));
  let abre = 0;
  lienzo(cv, p => {
    const W = p.ancho, H = p.alto, r = sec.getBoundingClientRect(), meta = Math.max(0, Math.min(1, (innerHeight * .75 - r.top) / Math.max(1, r.height - innerHeight * .25)));
    abre += (meta - abre) * (QUIETO.matches ? 1 : 1 - Math.exp(-p.dt * 5));
    const x = W * (W >= 860 ? .76 : .72), y = H * .34, D = Math.max(W, H);
    g.setTransform(p.dpr, 0, 0, p.dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round';
    for (const e of E) { const R = e.r * D * .75, fin = e.a + p.t * .012 + abre * .5, largo = (.015 + abre * 1.15) * e.l; if (R - 4 > Math.hypot(Math.max(x, W - x), Math.max(y, H - y))) continue; g.strokeStyle = e.c; g.globalAlpha = e.o * (1 - abre * .28); g.lineWidth = e.g; g.beginPath(); g.arc(x, y, R, fin - largo, fin); g.stroke(); }
    g.globalAlpha = 1;
  }, { tope: 1.5 });
}

/* ---------- contacto: el dato se arma recién cuando alguien lo pide ---------- */
{
  const DATOS = { telefono: 'MTUwIDM1OSAzMTkgMTUr', correo: 'bW9jLmxpYW1nQG5hcm9jc2Vwb2l6enRpcmJhZg==' }, lee = k => atob(DATOS[k]).split('').reverse().join('');
  const caja = $('#escapa'); let abierto = null;
  const T = { copiar: ['Copiar', 'Copy'], listo: ['Copiado', 'Copied'], telefono: ['Llamar', 'Call'], correo: ['Escribir', 'Write'] }, en = () => lengua === 'en' ? 1 : 0;
  const pinta = nuevo => {
    if (!abierto) return; const v = lee(abierto), href = abierto === 'correo' ? 'mailto:' + v : 'tel:' + v.replace(/\s/g, '');
    caja.innerHTML = `<p class="dato" aria-label="${v}" style="font-size:min(2rem,${(156 / v.length).toFixed(2)}vw)">${[...v].map((c, i) => `<span aria-hidden="true" style="--n:${i};--x:${(v.length / 2 - i) * .55}ch">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</p><div><a class="accion" href="${href}">${T[abierto][en()]}</a><button type="button" class="copiar">${T.copiar[en()]}</button></div>`;
    caja.classList.toggle('sale', nuevo && !QUIETO.matches);
    caja.querySelector('.copiar').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(v); b.textContent = T.listo[en()]; } catch { getSelection().selectAllChildren(caja.querySelector('.dato')); } };
  };
  for (const b of $$('[data-dato]')) { if (!DATOS[b.dataset.dato]) { b.closest('li').remove(); continue; }
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'escapa');
    b.onclick = () => { abierto = b.dataset.dato; $$('[data-dato]').forEach(o => o.setAttribute('aria-expanded', o === b)); pinta(true); caja.scrollIntoView({ block: 'nearest', behavior: QUIETO.matches ? 'auto' : 'smooth' }); }; }
  alTraducir.push(() => pinta(false));
}

/* ---------- el final: agujero negro y salida por el blanco ---------- */
const fin = { blanco: 0, meta: 0, get cambiando() { return Math.abs(this.meta - this.blanco) > .01; }, paso(p) { this.blanco += (this.meta - this.blanco) * (1 - Math.exp(-p.dt * 4)); } };
const elHoyo = agujero($('#hoyo'), $('#horizonte'), fin);
$('#blanco').onclick = () => {
  if (QUIETO.matches) { scrollTo(0, 0); return; }
  fin.meta = 1; elHoyo?.pinta();
  setTimeout(() => { const d = $('#destello'); d.classList.remove('ya'); void d.offsetWidth; d.classList.add('ya'); }, 700);
  setTimeout(() => { scrollTo({ top: 0, behavior: 'instant' }); fin.meta = 0; fin.blanco = 0; $('.yo').focus({ preventScroll: true }); }, 1150);
};

/* ---------- inercia: cada pieza entra y sale con peso, sin mover la cámara ---------- */
if (!QUIETO.matches) {
  const limita = x => Math.max(0, Math.min(1, x));
  /* [quién, de lado (px), de abajo (px), resorte, freno]: lo grande pesa más y tarda más en asentarse */
  const piezas = [
    ['.titulo', 0, 46, 130, 18], ['.astro', 0, 70, 95, 15], ['#lunas .carrusel', 0, 90, 80, 14],
    ['#notas li', 0, 60, 120, 17], ['.paradas img', 90, 50, 60, 11], ['.paradas li > div', 0, 64, 120, 17], ['#bitacora article', 0, 50, 120, 17],
  ].flatMap(([s, dx, dy, k, c]) => $$(s).map(el => ({ el, dx, dy, k, c, x: 1, v: 0, lado: el.closest('li:nth-child(even)') ? 1 : -1 })));
  let andando = false, antes = 0;
  const meta = o => {
    const H = innerHeight, r = o.el.getBoundingClientRect(), corrido = (1 - o.x) * o.dy, arriba = r.top - corrido, abajo = r.bottom - corrido;
    const alFinal = scrollY + H >= document.documentElement.scrollHeight - 4;
    const entra = alFinal ? 1 : limita((H - arriba) / (H * .16));
    const sale = limita((H * .2 - abajo) / (H * .2));
    o.signo = sale > 0 ? -1 : 1;
    return sale > 0 ? 1 - sale : entra;
  };
  const pon = o => {
    const falta = 1 - o.x, quieto = Math.abs(falta) < .001 && Math.abs(o.v) < .01;
    o.el.style.translate = quieto ? '' : `${o.lado * o.dx * falta}px ${o.signo * o.dy * falta}px`;
    o.el.style.scale = quieto ? '' : String(1 - .07 * falta);
    o.el.style.opacity = quieto ? '' : String(limita(.62 + o.x * .6));
  };
  const paso = t => {
    const dt = Math.min(.032, (t - antes) / 1000 || .016); antes = t; let sigue = false;
    for (const o of piezas) {
      const m = meta(o);
      o.v += ((m - o.x) * o.k - o.v * o.c) * dt; o.x += o.v * dt;
      if (Math.abs(m - o.x) < .001 && Math.abs(o.v) < .01) { o.x = m; o.v = 0; } else sigue = true;
      pon(o);
    }
    andando = sigue; if (sigue) requestAnimationFrame(paso);
  };
  const despierta = () => { if (!andando) { andando = true; antes = performance.now(); requestAnimationFrame(paso); } };
  for (const o of piezas) { o.x = meta(o); pon(o); }
  addEventListener('scroll', despierta, { passive: true }); addEventListener('resize', despierta);
}

/* ---------- galaxias e imágenes: con órbita hasta que llegan ---------- */
$$('.eclipses li').forEach(li => {
  const el = li.firstElementChild, url = /url\("?([^")]+)"?\)/.exec(getComputedStyle(el, '::before').backgroundImage)?.[1];
  if (!url) return;
  const i = new Image(); el.classList.add('carga'); i.onload = i.onerror = () => el.classList.remove('carga'); i.src = url;
});
$$('.paradas img, #notas img').forEach(i => {
  if (i.complete && i.naturalWidth) return;
  i.classList.add('sin'); const listo = () => i.classList.remove('sin'); i.addEventListener('load', listo, { once: true }); i.addEventListener('error', listo, { once: true });
});

const marcaBajada = () => document.documentElement.style.setProperty('--baja', Math.min(Math.max(scrollY, 0) / 12, 1));
addEventListener('scroll', marcaBajada, { passive: true }); marcaBajada();
