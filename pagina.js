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
function traduce(el, l) { el.dataset.es ??= el.innerHTML; el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.es; }
function aplica(l) {
  lengua = l; document.documentElement.lang = l;
  $$('[data-en]').forEach(e => traduce(e, l));
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l));
}
let barrido = null;
const portada = $('#portada');
const estado = {
  luz: 0,
  paso() {
    if (!barrido) return;
    const k = Math.min(1, (performance.now() - barrido.desde) / 1300), s = k * k * (3 - 2 * k);
    this.luz = barrido.a + (barrido.b - barrido.a) * s;
    recorta();
    if (k >= 1) termina();
  },
};
/* la línea del día corta los dos textos: de un lado el idioma viejo y del otro el nuevo */
function recorta() {
  const x = portada.getBoundingClientRect().left + portada.clientWidth * (1 - estado.luz * 1.16 + .08);
  const aDia = barrido.b > barrido.a; /* lo que queda a la derecha de la línea es de día */
  const corte = (el, izquierda) => { const r = el.getBoundingClientRect(), c = Math.max(0, Math.min(r.width, x - r.left)); el.style.clipPath = izquierda ? `inset(-8px ${r.width - c}px -8px -8px)` : `inset(-8px -8px -8px ${c}px)`; };
  for (const [viejo, nuevo] of barrido.pares) { corte(viejo, aDia); corte(nuevo, !aDia); }
}
function termina() {
  if (!barrido) return;
  const { l, pares, b } = barrido; barrido = null; estado.luz = b;
  aplica(l); pares.forEach(([v, n]) => { v.style.clipPath = ''; n.remove(); });
}
let elPlaneta = null;
function cambia(l) {
  termina();
  if (l === lengua) return;
  const enVista = portada.getBoundingClientRect().bottom > innerHeight * .4;
  const b = l === 'en' ? 1 : 0;
  if (!elPlaneta || !enVista || QUIETO.matches) { aplica(l); estado.luz = b; elPlaneta?.pinta(); return; }
  const base = portada.getBoundingClientRect(), originales = $$('#portada .amanece');
  /* dónde va a quedar cada texto en el idioma nuevo: se mide y se vuelve, sin llegar a pintarse */
  const antes = lengua; aplica(l);
  const sitios = originales.map(v => v.getBoundingClientRect()); aplica(antes);
  const pares = originales.map((v, i) => {
    const n = v.cloneNode(true), r = sitios[i], cs = getComputedStyle(v);
    n.classList.add('copia'); n.classList.remove('amanece'); n.setAttribute('aria-hidden', 'true'); n.inert = true; n.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    Object.assign(n.style, { gridArea: 'auto', left: r.left - base.left + 'px', top: r.top - base.top + 'px', width: r.width + 'px', height: r.height + 'px', padding: cs.padding });
    n.querySelectorAll('[data-en]').forEach(e => traduce(e, l));
    portada.appendChild(n); return [v, n];
  });
  barrido = { l, b, a: estado.luz, desde: performance.now(), pares };
  recorta(); elPlaneta.pinta();
  setTimeout(() => barrido?.pares === pares && (termina(), elPlaneta.pinta()), 1800);
}
$$('[data-lang]').forEach(b => b.onclick = () => cambia(b.dataset.lang));
$('#alba').onclick = $('#mundo').onclick = () => cambia(lengua === 'es' ? 'en' : 'es');
const pedido = new URLSearchParams(location.search).get('lang');
aplica(['es', 'en'].includes(pedido) ? pedido : (navigator.language || 'es').startsWith('es') ? 'es' : 'en');
estado.luz = lengua === 'en' ? 1 : 0;
elPlaneta = planeta($('#planeta'), $('#mundo'), estado);

/* ---------- constelaciones: cada una con la forma de lo que hace ---------- */
const CIELOS = {
  pgso: [[[8, 60], [28, 38], [45, 85], [62, 12], [78, 98], [94, 40], [112, 60]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]]],
  macetech: [[[28, 62], [92, 62], [80, 108], [40, 108], [60, 62], [60, 36], [28, 20], [94, 10]], [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [5, 7]]],
  mushroom: [[[6, 76], [114, 76], [92, 102], [26, 102], [58, 76], [58, 10], [96, 64]], [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 4]]],
  bondcalc: [[[14, 10], [14, 104], [112, 104], [34, 24], [56, 58], [80, 74], [110, 82]], [[0, 1], [1, 2], [3, 4], [4, 5], [5, 6]]],
  game4u: [[[14, 46], [40, 30], [80, 30], [106, 46], [110, 92], [88, 96], [72, 72], [48, 72], [32, 96], [10, 92]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]]],
  falta: [[[60, 8], [74, 44], [112, 44], [82, 68], [94, 106], [60, 83], [26, 106], [38, 68], [8, 44], [46, 44]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0]]],
};
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="halo"><stop offset="0" stop-color="#cfdcff" stop-opacity=".8"/><stop offset="1" stop-color="#7d8cff" stop-opacity="0"/></radialGradient><radialGradient id="halo-coral"><stop offset="0" stop-color="#ffb4a6" stop-opacity=".8"/><stop offset="1" stop-color="#ff7c66" stop-opacity="0"/></radialGradient></defs></svg>');
const verSVG = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.remove('espera'); verSVG.unobserve(e.target); } }), { threshold: .2 });
for (const s of $$('svg[data-c]')) {
  const [p, l] = CIELOS[s.dataset.c];
  s.innerHTML = l.map(([a, b]) => `<line pathLength="1" x1="${p[a][0]}" y1="${p[a][1]}" x2="${p[b][0]}" y2="${p[b][1]}"/>`).join('') +
    p.map(([x, y], i) => `<circle class="halo" cx="${x}" cy="${y}" r="${i % 3 ? 7 : 11}"/><circle cx="${x}" cy="${y}" r="${i % 3 ? 1.8 : 2.8}"/>`).join('');
  const li = s.closest('li'); if (!QUIETO.matches) { li.classList.add('espera'); verSVG.observe(li); }
}

/* ---------- la galaxia: hecha de estrellas sueltas. Se pinta una vez y gira con CSS ---------- */
{
  const c = $('#galaxia'), g = c.getContext('2d'), a = azar(77), N = 900; c.width = c.height = N;
  g.translate(N / 2, N / 2); g.globalCompositeOperation = 'lighter';
  const mancha = (x, y, r, color) => { const m = g.createRadialGradient(x, y, 0, x, y, r); m.addColorStop(0, color); m.addColorStop(1, color.slice(0, 7) + '00'); g.fillStyle = m; g.fillRect(x - r, y - r, r * 2, r * 2); };
  const gauss = () => (a() + a() + a() - 1.5);
  const punto = () => { const r = a() ** 1.2 * 420, th = ((a() * 2) | 0) * Math.PI + Math.log(1 + r / 45) * 2.7 + gauss() * (.34 + 22 / (r + 40)); return [r, Math.cos(th) * r, Math.sin(th) * r]; };
  for (let i = 0; i < 700; i++) { const [r, x, y] = punto(); mancha(x, y, 14 + a() * 30, r < 110 ? '#ffd8cc0b' : a() < .3 ? '#b070e010' : '#5a78e00d'); }
  mancha(0, 0, 130, '#ffe6dc66'); mancha(0, 0, 40, '#ffffffcc');
  for (let i = 0; i < 9000; i++) {
    const [r, x, y] = punto();
    g.globalAlpha = Math.max(0, (.2 + a() * .6) * (1 - r / 450)); g.fillStyle = r < 90 ? '#ffe4da' : a() < .2 ? '#e0b8ff' : '#b4c6ff';
    const t = a() ** 4 * 2.8 + .8; g.fillRect(x, y, t, t);
  }
}

/* ---------- planetas pequeños: cada uno se calcula una vez, con la misma luz ---------- */
function ruido2(semilla) {
  const a = azar(semilla), G = Array.from({ length: 4096 }, a), s = u => u * u * (3 - 2 * u);
  const ru = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = s(x - i), h = s(y - j), v = (p, q) => G[((q & 63) << 6) | (p & 63)]; return (v(i, j) * (1 - f) + v(i + 1, j) * f) * (1 - h) + (v(i, j + 1) * (1 - f) + v(i + 1, j + 1) * f) * h; };
  return (x, y) => ru(x, y) * .55 + ru(x * 2.1 + 5, y * 2.1) * .3 + ru(x * 4.7, y * 4.7 + 9) * .15;
}
const PINTAS = [ /* claro, oscuro, franjas, cráteres, anillo */
  { c: [110, 190, 200], o: [20, 60, 100] }, { c: [240, 170, 120], o: [110, 40, 50], f: 7 }, { c: [180, 150, 255], o: [50, 30, 110], f: 4, anillo: 1 }, { c: [255, 205, 190], o: [150, 60, 90] },
  { c: [200, 200, 210], o: [70, 70, 90], h: 1 }, { c: [215, 190, 255], o: [70, 50, 130], h: 1 }, { c: [180, 220, 255], o: [40, 70, 130], h: 1 }, { c: [255, 190, 170], o: [120, 50, 60], h: 1 },
];
function esfera(i, N = 224) {
  const P = PINTAS[i], e = document.createElement('canvas'); e.width = e.height = N; const g = e.getContext('2d'), im = g.createImageData(N, N), d = im.data, n = ruido2(131 + i * 17);
  const R = P.anillo ? N * .31 : N * .47, L = [-.6, .45, .66];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = (x - N / 2 + .5) / R, v = -(y - N / 2 + .5) / R, q = u * u + v * v; if (q > 1.05) continue;
    const z = Math.sqrt(Math.max(0, 1 - q)), lon = Math.atan2(u, z), lat = Math.asin(Math.max(-1, Math.min(1, v)));
    let m = n(lon * 3 + 9, lat * 3 + 9);
    m = P.f ? .5 + .5 * Math.sin(lat * P.f * 2 + m * 5) : Math.max(0, Math.min(1, (m - .5) * 2.4 + .5));
    let nx = u, ny = v;
    if (P.h) { const h0 = n(u * 5 + 3, v * 5 + 3); nx += (n(u * 5 + 3.12, v * 5 + 3) - h0) * 4; ny += (n(u * 5 + 3, v * 5 + 3.12) - h0) * 4; }
    const l = Math.hypot(nx, ny, z), luz = Math.max(0, (nx * L[0] + ny * L[1] + z * L[2]) / l), f = .08 + 1.1 * luz, borde = Math.pow(1 - z, 3) * .7, k = (y * N + x) * 4;
    for (let c = 0; c < 3; c++) d[k + c] = Math.min(255, (P.o[c] + (P.c[c] - P.o[c]) * m) * f + P.c[c] * borde * luz);
    d[k + 3] = 255 * Math.max(0, Math.min(1, (1 - Math.sqrt(q)) * R));
  }
  g.putImageData(im, 0, 0);
  if (P.anillo) {
    const aro = (desde, hasta) => { for (let j = 0; j < 9; j++) { g.strokeStyle = `rgba(215,200,255,${.55 - (j % 3) * .15})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(N / 2, N / 2, R * (1.3 + j * .033), R * (.34 + j * .009), -.3, desde, hasta); g.stroke(); } };
    g.globalCompositeOperation = 'destination-over'; aro(Math.PI, 2 * Math.PI); g.globalCompositeOperation = 'source-over'; aro(0, Math.PI);
  }
  return e;
}
const ESFERAS = PINTAS.map((_, i) => esfera(i));
for (const c of $$('canvas[data-esfera]')) { c.width = c.height = 224; c.getContext('2d').drawImage(ESFERAS[+c.dataset.esfera], 0, 0); }

/* ---------- el sistema solar ---------- */
{
  const cv = $('#solar'), g = cv.getContext('2d'), botones = $$('#orbitas button'), paradas = $$('.paradas li'), a = azar(5);
  const cinturon = Array.from({ length: 240 }, () => ({ a: a() * 6.283, r: .65 + a() * .07, t: a() * 1.6 + .5, o: .2 + a() * .5 }));
  const P = [{ r: .29, v: .11, a: 2.5, t: 32 }, { r: .50, v: .075, a: .5, t: 36 }, { r: .82, v: .05, a: 3.9, t: 56 }, { r: 1, v: .03, a: 5.6, t: 36 }];
  let elegido = 2, motor = null;
  const elige = i => { elegido = i; paradas.forEach((l, j) => l.classList.toggle('activa', i === j)); motor?.pinta(); };
  motor = lienzo(cv, p => {
    const W = p.ancho, H = p.alto, cx = W / 2, cy = H / 2, Rx = Math.max(1, Math.min(W / 2 - 28, H * .85)), Ry = Math.max(1, Math.min(H / 2 - 30, Rx * .72));
    g.setTransform(p.dpr, 0, 0, p.dpr, 0, 0); g.clearRect(0, 0, W, H);
    P.forEach((o, i) => { g.strokeStyle = i === elegido ? '#c3ceffaa' : '#8ea2ff40'; g.lineWidth = 1; g.setLineDash(i === 3 ? [3, 7] : []); g.beginPath(); g.ellipse(cx, cy, Rx * o.r, Ry * o.r, 0, 0, 6.283); g.stroke(); });
    g.setLineDash([]); g.fillStyle = '#cfc6e8';
    for (const c of cinturon) { const an = c.a + p.t * .02; g.globalAlpha = c.o; g.fillRect(cx + Math.cos(an) * Rx * c.r, cy + Math.sin(an) * Ry * c.r, c.t, c.t); }
    g.globalAlpha = 1;
    const S = Math.max(1, Math.min(W, H) * .2), sol = g.createRadialGradient(cx, cy, 0, cx, cy, S * 1.1);
    sol.addColorStop(0, '#fff'); sol.addColorStop(.16, '#fff1ea'); sol.addColorStop(.24, '#ff9a80'); sol.addColorStop(.4, '#c2406a66'); sol.addColorStop(1, '#4a105000');
    g.fillStyle = sol; g.beginPath(); g.arc(cx, cy, S * (1 + .03 * Math.sin(p.t * 2)), 0, 6.283); g.fill();
    P.forEach((o, i) => { const x = cx + Math.cos(o.a) * Rx * o.r, y = cy + Math.sin(o.a) * Ry * o.r, flota = Math.sin(p.t * o.v * 14 + i) * 2.5, t = o.t * (W < 500 ? .9 : 1.3) * (i === elegido ? 1.2 : 1);
      g.save(); g.translate(x, y + flota); g.rotate(Math.atan2(cy - y, cx - x) - Math.atan2(-.45, -.6)); g.drawImage(ESFERAS[i], -t / 2, -t / 2, t, t); g.restore();
      botones[i].style.transform = `translate(${x - 24}px,${y - 24}px)`; });
  }, { tope: 2 });
  botones.forEach((b, i) => b.onclick = () => elige(i));
  paradas.forEach((l, i) => l.addEventListener('pointerenter', () => elige(i)));
  elige(2);
}

/* ---------- la batería de lunas ---------- */
{
  let audio = null;
  const golpe = tipo => {
    audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    const t = audio.currentTime, sal = audio.createGain(); sal.connect(audio.destination);
    const apaga = (desde, dura) => { sal.gain.setValueAtTime(desde, t); sal.gain.exponentialRampToValueAtTime(.001, t + dura); };
    if (tipo === 'bombo' || tipo === 'tom') { const o = audio.createOscillator(); o.frequency.setValueAtTime(tipo === 'bombo' ? 150 : 240, t); o.frequency.exponentialRampToValueAtTime(tipo === 'bombo' ? 42 : 100, t + .25); apaga(.6, .4); o.connect(sal); o.start(t); o.stop(t + .4); return; }
    const d = .5, b = audio.createBuffer(1, audio.sampleRate * d, audio.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
    const s = audio.createBufferSource(), f = audio.createBiquadFilter(); s.buffer = b; f.type = 'highpass'; f.frequency.value = tipo === 'caja' ? 1200 : 6000; apaga(tipo === 'caja' ? .35 : .2, tipo === 'caja' ? .18 : .45); s.connect(f); f.connect(sal); s.start(t);
  };
  for (const b of $$('[data-golpe]')) b.addEventListener('click', () => { golpe(b.dataset.golpe); b.classList.add('golpeada'); setTimeout(() => b.classList.remove('golpeada'), 90); });
}

/* ---------- el final: agujero negro y salida por el blanco ---------- */
const fin = { blanco: 0, meta: 0, paso(p) { this.blanco += (this.meta - this.blanco) * (1 - Math.exp(-p.dt * 4)); } };
const elHoyo = agujero($('#hoyo'), $('#horizonte'), fin);
$('#blanco').onclick = () => {
  if (QUIETO.matches) { scrollTo(0, 0); return; }
  fin.meta = 1; elHoyo?.pinta();
  setTimeout(() => { const d = $('#destello'); d.classList.remove('ya'); void d.offsetWidth; d.classList.add('ya'); }, 700);
  setTimeout(() => { scrollTo({ top: 0, behavior: 'instant' }); fin.meta = 0; fin.blanco = 0; $('.yo').focus({ preventScroll: true }); }, 1150);
};
