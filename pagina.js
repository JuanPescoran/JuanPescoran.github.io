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
elPlaneta = tierra($('#planeta'), $('#mundo'), estado);
if (!elPlaneta) document.documentElement.classList.add('sinluz');

/* ---------- constelaciones: cada una con la forma de lo que hace ---------- */
const fila = (...p) => p.slice(1).map((x, i) => [p[i], x]);
const CIELOS = {
  /* la voz entra revuelta, pasa por la reja y sale en calma */
  pgso: [[[10, 100], [32, 62], [52, 142], [76, 28], [100, 164], [124, 58], [150, 96], [176, 22], [176, 168], [202, 96], [232, 84], [262, 104], [310, 95]], [...fila(0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12), [7, 8]], [3, 7, 8, 12]],
  /* la fragua en medio y los oficios que salieron de ella */
  skills: [[[160, 96], [64, 40], [254, 38], [106, 156], [28, 108], [212, 158], [294, 104], [158, 24]], [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [1, 4], [2, 6]], [0]],
  /* un pedido, cuatro formas de organizarse, una revisión y un solo cambio */
  kallpa: [[[14, 95], [112, 22], [94, 68], [134, 68], [92, 110], [130, 102], [116, 132], [84, 170], [114, 170], [144, 170], [232, 95], [306, 95]], [[0, 1], [1, 10], [0, 2], [2, 3], [3, 10], [0, 4], [4, 5], [5, 6], [6, 4], [5, 10], [0, 7], [7, 8], [8, 9], [9, 10], [10, 11]], [0, 10, 11]],
  cerebro: [[[62, 120], [48, 84], [70, 46], [112, 24], [160, 16], [210, 28], [250, 58], [266, 98], [240, 128], [198, 134], [184, 170], [158, 146], [106, 142], [124, 72], [98, 98], [172, 66], [214, 88]], [...fila(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 0), [3, 13], [13, 14], [4, 15], [15, 16], [13, 15]], [4, 13, 15, 7]],
  /* una pluma que escribe */
  taller: [[[92, 158], [58, 92], [82, 30], [140, 24], [152, 84], [98, 88], [132, 172], [168, 152], [204, 172], [240, 152], [276, 168], [308, 150]], [...fila(0, 1, 2, 3, 4, 0, 5), ...fila(0, 6, 7, 8, 9, 10, 11)], [0, 2, 11]],
  falta: [[[160, 14], [181, 71], [240, 71], [193, 107], [211, 166], [160, 130], [109, 166], [127, 107], [80, 71], [139, 71]], fila(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0), [0, 2, 4, 6, 8]],
};
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="halo"><stop offset="0" stop-color="#dfe8ff" stop-opacity=".85"/><stop offset=".25" stop-color="#9db2ff" stop-opacity=".32"/><stop offset="1" stop-color="#7d8cff" stop-opacity="0"/></radialGradient><radialGradient id="halo-coral"><stop offset="0" stop-color="#ffd0c4" stop-opacity=".85"/><stop offset=".25" stop-color="#ff9a88" stop-opacity=".32"/><stop offset="1" stop-color="#ff7c66" stop-opacity="0"/></radialGradient></defs></svg>');
const verSVG = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('espera', !e.isIntersecting && e.boundingClientRect.top > 0)), { threshold: .15 });
for (const s of $$('svg[data-c]')) {
  const [p, l, grandes] = CIELOS[s.dataset.c], a = azar(s.dataset.c.length * 97 + 13);
  const linea = (c, extra) => ([i, j], n) => `<line class="${c}" pathLength="1" style="--n:${n}" x1="${p[i][0]}" y1="${p[i][1]}" x2="${p[j][0]}" y2="${p[j][1]}"/>`;
  const estrella = ([x, y], i) => { const g = grandes.includes(i), r = g ? 3.1 : 1.5 + a() * .7, h = g ? 21 : 9 + a() * 4;
    return `<g class="estrella" style="--n:${i}"><circle class="halo" cx="${x}" cy="${y}" r="${h}"/>${g ? `<path class="rayo" d="M${x - 17} ${y}L${x} ${y - 1}L${x + 17} ${y}L${x} ${y + 1}ZM${x} ${y - 17}L${x + 1} ${y}L${x} ${y + 17}L${x - 1} ${y}Z"/>` : ''}<circle cx="${x}" cy="${y}" r="${r}"/></g>`; };
  s.innerHTML = l.map(linea('')).join('') + l.map(linea('pulso')).join('') + p.map(estrella).join('');
  if (!QUIETO.matches) { const li = s.closest('li'); li.classList.add('espera'); verSVG.observe(li); }
}

/* ---------- las ocho skills: cada estrella cuenta la suya ---------- */
{
  const T = { con: ['Con ella', 'With it'], sin: ['Sin ella', 'Without it'], hoy: ['Ahora', 'Now'], ayer: ['Antes', 'Before'] };
  const OFICIOS = [
    ['skill-forge', 'Hace las demás: entrevista, contrato, pruebas y medida.', 'Makes the others: interview, contract, tests and measurement.', [19, 9, 19, 'hoy', 'ayer'], '3 casos, con un juez que no sabía cuál era cuál.', '3 cases, with a judge who didn’t know which was which.'],
    ['investigar', 'Dice si algo va o no va, con lo que está a favor y lo que está en contra.', 'Says whether something is worth it, with the evidence for and against.', [21, 12, 21, 'con', 'sin'], '4 casos, con un juez que no sabía cuál era cuál.', '4 cases, with a judge who didn’t know which was which.'],
    ['exponer', 'Prepara la exposición: láminas, guion y las preguntas difíciles.', 'Prepares the talk: slides, script and the hard questions.', [22, 6, 22, 'con', 'sin'], '3 casos, con un juez que no sabía cuál era cuál.', '3 cases, with a judge who didn’t know which was which.'],
    ['developer', 'Cambia el código, lo prueba y explica cada archivo.', 'Changes the code, tests it and explains every file.', [9, 3, 9, 'hoy', 'ayer'], 'Corregir un informe de seguridad. Lo califica un programa.', 'Fixing a security report. Graded by a program.'],
    ['po', 'Convierte un pedido vago en uno claro y lo parte en pasos.', 'Turns a vague request into a clear one and splits it into steps.'],
    ['frontend', 'Diseña páginas con una idea propia y las mira en movimiento. Esta la hice con ella.', 'Designs pages with an idea of their own and watches them move. I made this one with it.'],
    ['estudiar', 'Enseña con casos hasta que los resuelves sin ayuda.', 'Teaches with cases until you solve them on your own.'],
    ['tribunal', 'Pone a prueba una idea: qué la tumba, qué la sostiene y qué nadie dijo.', 'Puts an idea on trial: what sinks it, what holds it and what nobody said.'],
  ];
  const caja = $('#oficio'), figura = $('.figura'), puntos = CIELOS.skills[0];
  const botones = OFICIOS.map((o, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', o[0]); b.style.left = puntos[i][0] / 3.2 + '%'; b.style.top = puntos[i][1] / 1.9 + '%'; b.onclick = () => elige(i); figura.appendChild(b); return b; });
  let cual = 0;
  const pinta = () => {
    const o = OFICIOS[cual], en = lengua === 'en' ? 1 : 0, luces = (n, de) => `<i class="luces" aria-hidden="true">${Array.from({ length: de }, (_, i) => `<u class="${i < n ? 'si' : ''}" style="--n:${i}"></u>`).join('')}</i>`;
    caja.innerHTML = `<h4>${o[0]}</h4><p>${o[1 + en]}</p>` + (o[3] ? `<dl>${[[o[3][0], o[3][3]], [o[3][1], o[3][4]]].map(([n, t]) => `<div><dt>${T[t][en]}</dt><dd>${luces(n, o[3][2])}<span>${n} ${en ? 'of' : 'de'} ${o[3][2]}</span></dd></div>`).join('')}</dl><p class="nota">${o[4 + en]}</p>` : '');
  };
  const elige = i => { cual = i; botones.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); pinta(); };
  alTraducir.push(pinta); elige(1);
}

/* ---------- mundos explorados: la cámara avanza con la página ---------- */
{
  const cv = $('#viaje'), sec = $('#mundos'), letrero = $('#mundos .titulo'), paradas = $$('.paradas li');
  const M = [
    { tipo: 'construir', sol: [-.52, .50, .69], hacia: .22, lado: .30, vel: .055, g: 1, ancho: 1.75 },
    { tipo: 'probar', sol: [-.60, .42, .68], hacia: .30, lado: -.28, vel: .07, g: 0, ancho: 1.5 },
    { tipo: 'desplegar', sol: [-.55, .46, .70], hacia: .30, lado: .38, vel: .10, g: 0, ancho: 2.35, menos: .74 },
    { tipo: 'dirigir', sol: [-.80, .50, .33], hacia: .20, lado: .20, vel: .06, g: 2, ancho: 1.6, menos: .90 },
    { tipo: 'destino', sol: [.80, .46, -.30], hacia: .10, lado: .15, vel: 0, g: 0, ancho: 1.9 },
  ];
  const a = azar(19), polvo = Array.from({ length: 260 }, () => [a() * 3.2 - 1.6, a() * 3.2 - 1.6, a(), a()]);
  const F = nor([-.12, -.05, 1]);
  let s = -1, sPrevio = -1;
  /* el octavo que se levanta: tres ejes alrededor de una dirección que mira hacia ti, y por dónde sale la tapa */
  const corte = t => { const D = nor([.40 + .05 * Math.sin(t * .23), .36 + .04 * Math.sin(t * .31), .84]), u = nor([-D[0] * D[1], 1 - D[1] * D[1], -D[2] * D[1]]), w = [D[1] * u[2] - D[2] * u[1], D[2] * u[0] - D[0] * u[2], D[0] * u[1] - D[1] * u[0]];
    const K = [0, 1, 2].flatMap(k => { const a = Math.PI / 2 - k * 2.0944, c = Math.cos(a) * .8165, z = Math.sin(a) * .8165; return [0, 1, 2].map(i => D[i] * .57735 + z * u[i] + c * w[i]); });
    const f = suaviza(.10, .90, .5 - .5 * Math.cos(t * .42)), x = suaviza(0, .45, f), y = suaviza(.12, 1, f); return { uK: new Float32Array(K), uX: f, uS: [D[0] * .3 * x + .50 * y, D[1] * .3 * x + .74 * y, D[2] * .3 * x] }; };
  const motor = astros(cv, p => {
    const W = p.ancho, H = p.alto, grande = W >= 860, tope = cv.getBoundingClientRect().top;
    const c = paradas.map(l => { const r = l.getBoundingClientRect(); return r.top - tope + r.height / 2 - H / 2; });
    let i = c.findLastIndex(x => x <= 0);
    s = i < 0 ? -suaviza(0, .62, c[0] / H) : i === c.length - 1 ? i : i + suaviza(.24, .76, -c[i] / (c[i + 1] - c[i]));
    letrero.style.opacity = 1 - suaviza(.03, .13, (tope - letrero.getBoundingClientRect().top) / H);
    if (QUIETO.matches) s = Math.round(Math.max(0, s));
    paradas.forEach((l, j) => { const x = c[j] / H; l.style.opacity = x < 0 ? 1 - (grande ? suaviza(.22, .50, -x) : suaviza(.10, .18, -x)) : 1 - suaviza(.45, .75, x); });
    const v = Math.min(1, Math.abs(s - sPrevio) / Math.max(p.dt, .008) * .35); sPrevio = s;
    const sx = grande ? W * .69 : W * .5, sy = grande ? H * .5 : H * .345, R = grande ? Math.min(W * .19, H * .33) : Math.min(W * .375, H * .235), fx = grande ? W * .93 : W * .86, fy = grande ? H * .14 : H * .10;
    const cuerpos = [];
    for (let j = M.length - 1; j >= 0; j--) { const o = M[j], d = j - s; if (d > 2.4 || d < -.98) continue;
      const k = d > 0 ? 1 / (1 + 4.2 * d) : 1 - d * .9, x = d > 0 ? fx + (sx - fx) * k : sx + d * d * -W * 1.35 + d * W * .15, y = d > 0 ? fy + (sy - fy) * k : sy + d * d * H * .22;
      const g = o.tipo === 'destino' ? .28 * Math.sin(p.t * .13) : o.g - p.t * o.vel;
      cuerpos.push({ tipo: o.tipo, x, y, r: R * k * (o.menos || 1), t: p.t, alfa: d > 0 ? 1 - suaviza(1.3, 2.3, d) : 1 - suaviza(.55, .96, -d), sol: nor(o.sol), M: mira(g, o.hacia, o.lado), ancho: o.ancho, F, K: o.tipo === 'construir' ? corte(p.t + 4) : null });
    }
    const lluvia = datos => { let n = 0; const cam = s * .85 + p.t * .006;
      for (const q of polvo) { let z = q[2] - cam; z -= Math.floor(z); const largo = v > .06 ? 5 : 1; for (let e = 0; e < largo; e++) { const zz = z + e * v * .02, k = .32 / (zz * 1.5 + .1), x = fx + q[0] * k * W * .7, y = fy + q[1] * k * H * .5; if (x < -9 || x > W + 9 || y < -9 || y > H + 9) continue; const f = Math.min(1, (1 - z) * 4) * Math.min(1, z * 9) * (1 - e / largo); datos.set([x, y, .55 + k * .5, .78, .86, 1, f * (.25 + q[3] * .55)], n++ * 7); } }
      return n; };
    return { cuerpos, polvo: lluvia };
  });
  if (motor) { sec.classList.add('vuela'); addEventListener('scroll', () => { if (QUIETO.matches) motor.pinta(); }, { passive: true }); }
}

/* ---------- lunas: se pasan con el dedo ---------- */
{
  const carril = $('#carril'), lis = [...carril.children], huecos = $$('.luna'), fases = $('#fases');
  const TIPO = [['riego', .10, .25], ['rutas', .22, .15], ['cupones', .30, .12], ['contextos', .15, .2]], F = nor([.05, .12, .99]);
  const b = azar(23), S = new Float32Array(Array.from({ length: 9 }, (_, i) => { const z = 1 - (i + .5) / 9 * 2, t = i * 2.4 + b() * .8, r = Math.sqrt(1 - z * z); return [Math.cos(t) * r, z, Math.sin(t) * r]; }).flat());
  lis.forEach(() => fases.append(document.createElement('i')));
  const centro = l => l.offsetLeft + l.offsetWidth / 2 - carril.clientWidth / 2;
  const actual = () => { const x = carril.scrollLeft; return lis.reduce((m, l, i) => Math.abs(centro(l) - x) < Math.abs(centro(lis[m]) - x) ? i : m, 0); };
  const marca = () => { const n = actual(); [...fases.children].forEach((f, i) => f.classList.toggle('llena', i === n)); lis.forEach((l, i) => l.classList.toggle('lejos', i !== n)); $('#antes').disabled = carril.scrollLeft < 8; $('#luego').disabled = carril.scrollLeft > carril.scrollWidth - carril.clientWidth - 8; };
  const motor = astros($('#satelites'), p => {
    const base = $('#satelites').getBoundingClientRect(), W = p.ancho;
    const cuerpos = huecos.map((h, i) => { const r = h.getBoundingClientRect(), x0 = r.left - base.left + r.width / 2, x = W / 2 + (x0 - W / 2) * (W < 860 ? .74 : .92), y = r.top - base.top + r.height / 2, k = Math.min(1, Math.abs(x - W / 2) / Math.max(320, W * .6)), [tipo, hacia, lado] = TIPO[i];
      return { tipo, x, y, r: Math.min(r.width, r.height) * .40 * (1 - .22 * k), t: p.t + i * 3, alfa: 1 - .45 * k, sol: nor([-.58, .48, .66]), M: mira((tipo === 'rutas' ? .3 * Math.sin(p.t * .12) : -p.t * .09) + (W / 2 - x) / 300, hacia, lado), ancho: 1.7, F, S }; });
    return { cuerpos };
  });
  carril.addEventListener('scroll', () => { marca(); if (QUIETO.matches) motor?.pinta(); }, { passive: true }); new ResizeObserver(marca).observe(carril);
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
const fin = { blanco: 0, meta: 0, paso(p) { this.blanco += (this.meta - this.blanco) * (1 - Math.exp(-p.dt * 4)); } };
const elHoyo = agujero($('#hoyo'), $('#horizonte'), fin);
$('#blanco').onclick = () => {
  if (QUIETO.matches) { scrollTo(0, 0); return; }
  fin.meta = 1; elHoyo?.pinta();
  setTimeout(() => { const d = $('#destello'); d.classList.remove('ya'); void d.offsetWidth; d.classList.add('ya'); }, 700);
  setTimeout(() => { scrollTo({ top: 0, behavior: 'instant' }); fin.meta = 0; fin.blanco = 0; $('.yo').focus({ preventScroll: true }); }, 1150);
};
