{
const $ = id => document.getElementById(id);
const crea = (tag, clase, texto) => { const x = document.createElement(tag); if (clase) x.className = clase; if (texto) x.textContent = texto; return x; };
const ancho = matchMedia('(min-aspect-ratio:115/100)');
// el texto del mapa va debajo del muro, en vez de a un lado
const debajo = matchMedia('(max-aspect-ratio:115/100), (max-width:1269px) and (min-height:600px)');
// celular echado: el camino va en fila, como en vertical
const bajito = matchMedia('(max-height:480px)');
const quieto = matchMedia('(prefers-reduced-motion:reduce)');

const NUEVO = () => ({ id: crypto.randomUUID(), empezo: new Date().toISOString(), estoy: '', voy: '', dudaba: false, tambien: [], hace: '', antes: null, tengo: [], quito: [], semana: '', propia: '', cual: '', freno: '', otro: '', cambio: '', ia: '', contacto: '', enviado: false, tiempo: '', jefe: '', revisa: '', intento: '', opinion: '' });
let e = NUEVO();
try { const g = JSON.parse(localStorage.getItem('escalando')); if (g?.id) e = { ...e, ...g, estoy: PUESTOS[g.estoy] ? g.estoy : '', voy: PUESTOS[g.voy] ? g.voy : '' }; } catch {}
const guarda = () => { try { localStorage.setItem('escalando', JSON.stringify(e)); } catch {} };
const manda = paso => recoge({ id: e.id, empezo: e.empezo, ultimo: new Date().toISOString(), paso, estoy: e.estoy, voy: e.voy, dudaba: e.dudaba ? 'si' : 'no', antes: e.antes ?? '', domina: Object.keys(lista()).filter(tiene).join(' '), falta: faltan().map(f => f[0]).join(' '), semana: e.semana, cambio: e.cambio, contacto: e.contacto, pantalla: innerWidth + 'x' + innerHeight, freno: e.freno, otro: e.freno === 'otro' ? e.otro : '', ia: e.ia, tiempo: e.tiempo, jefe: e.jefe, revisa: e.revisa, intento: e.intento, opinion: e.opinion, tambien: e.tambien.join(' '), hace: e.hace.trim() });

// ---- palabras
const min = t => t.replace(/^(?!(?:SRE|QA|DevOps|Product)\b)./, c => c.toLowerCase());
const nom = k => min(PUESTOS[k].nombre);
const comun = t => /^(SQL|RAG|Figma|APIs|Git|Python|CI|Java|LLM|Docker|Scrum|Jira|Terraform|ETL|Power|Data|Excel|SIEM|Machine)/.test(t) ? t : t.toLowerCase();
const junta = (a, y = ' y ') => a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + (y === ' y ' && /^h?i/i.test(a.at(-1)) ? ' e ' : y) + a.at(-1);
const avisos = n => `${n} aviso${n > 1 ? 's' : ''}`;
const NUM = ['', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];

// ---- el árbol
const alcanza = k => { const v = new Set(), q = [k]; while (q.length) for (const s of PUESTOS[q.pop()].sigue) if (!v.has(s)) { v.add(s); q.push(s); } return v; };
// desde ahí se llega a donde está hoy: ya pasó por ese puesto y no puede ser su meta
const pasado = k => !!k && !!e.estoy && alcanza(k).has(e.estoy);
const altura = k => Math.round(PUESTOS[k].en[1]);
// en su misma ruta tampoco se baja, aunque por ahí no haya pasado: de jefe de seguridad a hacker ético
const menor = k => !!k && !!e.estoy && PUESTOS[k].ruta === PUESTOS[e.estoy].ruta && altura(k) < altura(e.estoy);
const cerrado = k => pasado(k) || menor(k);
if (cerrado(e.voy)) e.voy = '';
const finales = k => [...alcanza(k)].filter(s => !PUESTOS[s].sigue.length);
function camino(de, a) {
  const q = [[de]], v = new Set([de]);
  while (q.length) { const c = q.shift(), u = c.at(-1); if (u === a) return c.slice(1, -1); for (const s of PUESTOS[u].sigue) if (!v.has(s)) { v.add(s); q.push([...c, s]); } }
  return null;
}
// ---- pasar a otra ruta es especializarse, no empezar otra carrera
const TEMA = { tronco: 'desarrollo', tecnica: 'desarrollo', arquitectura: 'arquitectura', gente: 'llevar gente', infra: 'infraestructura', seguridad: 'seguridad', datos: 'datos', ia: 'IA', calidad: 'calidad', proyectos: 'proyectos', producto: 'producto', diseno: 'diseño', cuenta: 'trabajar por tu cuenta' };
const FAMILIA = { tronco: 'dev', tecnica: 'dev', arquitectura: 'dev', gente: 'dev', ia: 'datos', producto: 'proyectos' };
// lo que hay en medio de la otra ruta, sin mandarlo más abajo de donde ya está
const desvio = (de, a) => (camino('junior', a) || []).filter(k => k !== de && altura(k) >= altura(de) && !pasado(k));
function especialidad(de, a) {
  const x = PUESTOS[de].ruta, y = PUESTOS[a].ruta, antes = desvio(de, a), fx = FAMILIA[x] || x, fy = FAMILIA[y] || y;
  return (e.tambien.includes(area(a)) ? `No empiezas de cero: ya haces algo de ${AREAS[area(a)][1]}. Ahora sería lo principal.`
    : fx === fy
    ? 'Queda cerca de lo tuyo: casi todo lo que sabes te sirve.' + (TEMA[x] === TEMA[y] || TEMA[y] === 'desarrollo' ? '' : ` Te falta lo de ${TEMA[y]}.`)
    : `Te toca especializarte. Lo que ya sabes te sirve de base; lo de ${fy === 'dev' ? 'desarrollo' : TEMA[y]} lo aprendes desde cero.`)
    + (antes.length ? ` Lo normal es pasar antes por ${junta(antes.map(nom))}.` : '');
}
// de dónde se toma lo que piden: del puesto, o del más cercano que sí tenga avisos
function fuente(k) { const v = new Set(); while (!PUESTOS[k].pide && !v.has(k)) { v.add(k); k = PUESTOS[k].mira; } return PUESTOS[k].pide ? k : 'junior'; }
// los avisos de ese puesto, en su sección de Get on Board
const SECCION = { proyectos: 'innovation-agile', producto: 'innovation-agile', datos: 'data-science-analytics', seguridad: 'cybersecurity', ia: 'machine-learning-ai', diseno: 'design-ux', calidad: 'sysadmin-devops-qa', infra: 'sysadmin-devops-qa' };
const enGetOnBoard = k => 'https://www.getonbrd.com/jobs/' + (SECCION[PUESTOS[k].ruta] || 'programming');
const lista = () => e.voy ? PUESTOS[fuente(e.voy)].pide : {};
// lo que trae por las otras áreas que hace, salvo lo que él mismo desmarcó.
// Tocar seguridad no te hace ingeniero de seguridad: si la meta es esa misma área, no se le marca nada y lo dice él
const trae = k => e.tambien.some(r => r !== area(e.voy) && AREAS[r][2].includes(k));
const tiene = k => e.tengo.includes(k) || (trae(k) && !e.quito.includes(k));
const faltan = () => Object.entries(lista()).filter(([k]) => !tiene(k));

// ---- el muro
const NS = 'http://www.w3.org/2000/svg';
let azar = 7; const giro = () => ((azar = azar * 16807 % 2147483647) % 100 / 100 - .5) * 5;
const GIRO = {}; let n = 0; for (const k in PUESTOS) GIRO[k] = [giro(), n++ % 3];

// ancho y alto del muro, en posits
const COLS = 15.05, FILAS = 9.15;

function pintaMapa(centra) {
  const caja = $('lienzo'), W = caja.clientWidth, H = caja.clientHeight;
  const cabe = (W - 20) / COLS, cw = cabe < 82 ? (innerWidth > 700 ? 98 : 104) : Math.min(150, cabe), rh = Math.max(63, Math.min(118, (H - 16) / FILAS));
  const nw = Math.min(Math.max(cw * .84, 86), cw * .92, 122), nh = Math.min(rh * .74, nw * .72), mw = Math.max(W, cw * COLS + 20), mh = Math.max(H, rh * FILAS + 16);
  const x0 = (mw - cw * 14) / 2, X = c => x0 + c * cw, Y = f => mh - 12 - nh / 2 - f * rh;
  const m = $('mundo'), svg = $('cintas');
  m.style.cssText = `width:${mw}px;height:${mh}px;--nw:${nw}px;--nh:${nh}px;--fn:${Math.max(13, Math.min(18, nw * .158))}px`;
  svg.setAttribute('viewBox', `0 0 ${mw} ${mh}`); svg.textContent = '';
  // el muro se vuelve a dibujar: quien va con teclado sigue en el mismo posit
  const enfocado = m.contains(document.activeElement) ? document.activeElement.dataset.k : '';
  m.querySelectorAll('.posit,.rotulo').forEach(x => x.remove()); m.classList.toggle('calma', !e.estoy); m.classList.toggle('pocos', !!e.estoy && PUESTOS[e.estoy].sigue.length < 4);
  // a cuántos pasos queda cada puesto: lo que sigue va fuerte y lo lejano se aclara
  const pasosA = new Map(e.estoy ? [[e.estoy, 0]] : []); for (const [k, n] of pasosA) for (const s of PUESTOS[k].sigue) if (!pasosA.has(s)) pasosA.set(s, n + 1);
  const llega = e.estoy ? alcanza(e.estoy) : null, vivo = k => !llega || k === e.estoy || llega.has(k) || cerrado(k);

  for (const [k, p] of Object.entries(PUESTOS)) for (const s of p.sigue) {
    const q = PUESTOS[s], a = [X(p.en[0]), Y(p.en[1])], b = [X(q.en[0]), Y(q.en[1])], on = vivo(k) && vivo(s);
    // de junior salen nueve rutas: comparten un solo riel y cada una sube por su lado
    const riel = k === 'junior' && Math.abs(a[0] - b[0]) > cw / 2, g = 16;
    // la cinta va de borde a borde: nunca pasa por detrás de un nombre, así el papel puede aclararse
    const ex = b[0] - a[0], ey = b[1] - a[1], t = Math.min(nw / 2 / (Math.abs(ex) || 1e-6), nh / 2 / (Math.abs(ey) || 1e-6));
    for (const [clase, dx] of [['som', -2.5], ['', 0]]) {
      const l = document.createElementNS(NS, 'path'), y = dx ? 3.5 : 0;
      l.setAttribute('d', riel ? `M${a[0] + dx + (a[0] > b[0] ? -nw : nw) / 2} ${a[1] + y}H${b[0] + dx + (a[0] > b[0] ? g : -g)}Q${b[0] + dx} ${a[1] + y} ${b[0] + dx} ${a[1] + y - g}V${b[1] + nh / 2 + y}` : `M${a[0] + ex * t + dx} ${a[1] + ey * t + y}L${b[0] - ex * t + dx} ${b[1] - ey * t + y}`);
      l.setAttribute('class', `${clase} ${on ? '' : 'lejos'}`); if (!clase) l.style.stroke = riel ? '#8d8577' : RUTAS[q.ruta].tinta;
      svg.append(l);
    }
  }
  for (const [k, p] of Object.entries(PUESTOS)) {
    const b = crea('button', 'posit'); b.type = 'button'; b.dataset.k = k;
    b.style.cssText = `left:${X(p.en[0])}px;top:${Y(p.en[1])}px;--g:${GIRO[k][0]}deg;--im:url(img/n-${p.ruta}-${GIRO[k][1]}.webp)`;
    b.append(crea('span', '', p.nombre)); b.title = p.hace; b.onclick = () => toca(k);
    if (k === e.estoy) { b.classList.add('aqui'); b.setAttribute('aria-current', 'true'); }
    else if (cerrado(k)) { b.classList.add('pasado'); b.setAttribute('aria-disabled', 'true'); b.title = pasado(k) ? 'Ya pasaste por aquí' : 'Queda por debajo de tu puesto'; }
    else if (llega) b.classList.add(PUESTOS[e.estoy].sigue.includes(k) ? 'sigue' : llega.has(k) ? 'puede' : 'lejos');
    if (!e.estoy && p.ruta === 'tronco') b.classList.add('base');
    const lejania = e.estoy ? (pasosA.get(k) || 1) - 1 : p.en[1] - 1.6;
    b.style.setProperty('--papel', Math.max(.36, .98 - .17 * lejania).toFixed(2));
    m.append(b);
  }
  if (enfocado) enfoca(enfocado);
  for (const [r, k] of [['tecnica', 'distinguido'], ['arquitectura', 'arqemp'], ['gente', 'cto'], ['infra', 'gerinfra'], ['seguridad', 'ciso'], ['datos', 'cdo'], ['ia', 'caio'], ['calidad', 'jefeqa'], ['proyectos', 'dirpmo'], ['producto', 'cpo'], ['diseno', 'liderux'], ['cuenta', 'fundador']]) {
    const t = crea('span', 'rotulo', RUTAS[r].nombre), p = PUESTOS[k];
    t.style.left = X(p.en[0]) + 'px'; t.style.top = Y(p.en[1]) - nh / 2 * (k === e.estoy ? 1.14 : 1) - 10 + 'px'; if (!vivo(k)) t.classList.add('lejos'); m.append(t);
  }
  const p = PUESTOS[e.estoy];
  $('mt').textContent = p ? '¿A dónde quieres llegar?' : '¿Y ahora por dónde subes?';
  const f = p && finales(e.estoy);
  $('ms').textContent = !p ? `Toca el puesto donde estás hoy.${mw > W + 20 ? ` Arrastra el muro: hay ${Object.keys(RUTAS).length - 1} rutas.` : ''}${HAY_HOJA ? ' Guardamos lo que respondas, sin tu nombre.' : ''}`
    : (f.length > 1 ? `Desde ${nom(e.estoy)} puedes terminar en ${f.length} sitios distintos. Toca uno, o cualquiera del camino.`
    : f.length ? `Desde ${nom(e.estoy)} el camino va a ${nom(f[0])}.`
    : `Ya estás en lo más alto de tu ruta.`) + (Object.keys(PUESTOS).every(vivo) ? '' : ' Lo gris es otra especialidad.');
  const otras = e.tambien.length + !!e.hace.trim();
  $('mashago').textContent = !otras ? 'Hago más cosas' : otras > 1 ? `Hago ${NUM[otras]} cosas más` : 'Hago una cosa más';
  $('mb').hidden = !p; $('nose').hidden = !p?.sigue.length;
  if (debajo.matches) { const h = document.querySelector('#mapa .pie').offsetHeight + 4, b = p ? $('mb').offsetHeight + 26 : 0; if (pintaMapa.mide !== h + '-' + b) { pintaMapa.mide = h + '-' + b; $('mapa').style.setProperty('--pie', h + 'px'); $('mapa').style.setProperty('--mb', b + 'px'); return pintaMapa(centra); } }
  if (centra) { const c = PUESTOS[e.estoy || 'junior'].en; caja.scrollTo({ left: X(c[0]) - W / 2, top: Y(c[1]) - H * .62, behavior: centra === 'suave' && !quieto.matches ? 'smooth' : 'instant' }); }
}
// con el ratón el muro también se arrastra. Si se movió, el clic no cuenta
{ const c = $('lienzo'); let desde = null, movio = false;
  c.addEventListener('pointerdown', v => { movio = false; if (v.pointerType === 'mouse' && v.button === 0) desde = [v.clientX, v.clientY, c.scrollLeft, c.scrollTop]; });
  addEventListener('pointermove', v => { if (!desde) return; const x = v.clientX - desde[0], y = v.clientY - desde[1]; if (Math.abs(x) + Math.abs(y) > 6) movio = true; if (movio) c.scrollTo({ left: desde[2] - x, top: desde[3] - y, behavior: 'instant' }); });
  addEventListener('pointerup', () => { desde = null; });
  c.addEventListener('click', v => { if (movio) { v.stopPropagation(); v.preventDefault(); movio = false; } }, true); }
const enfoca = k => document.querySelector(`#mundo [data-k=${k}]`)?.focus({ preventScroll: true });
function toca(k) {
  if (!e.estoy) { e.estoy = k; e.voy = ''; e.tambien = e.tambien.filter(r => r !== area(k)); guarda(); manda('estoy'); return pintaMapa('suave'); }
  if (k === e.estoy) return cambia();
  if (cerrado(k)) { $('ms').textContent = `${pasado(k) ? `Por ${nom(k)} ya pasaste` : `${PUESTOS[k].nombre} queda por debajo de tu puesto`}. Toca algo más arriba o, si te equivocaste de puesto, cámbialo.`; return; }
  e.dudaba = false; elige(k);
}
// quien ya terminó y hace otra ruta va en otra fila, para no pisar la primera. Comparten la hora de inicio: así se sabe que es la misma persona.
// Lo que es suyo y no de la ruta no se pregunta dos veces
const otraVuelta = () => { const { empezo, estoy, dudaba, tambien, hace, tengo, quito, contacto, tiempo, jefe, revisa } = e; e = { ...NUEVO(), empezo, estoy, dudaba, tambien, hace, tengo, quito, contacto, tiempo, jefe, revisa }; };
function elige(k) { if (k !== e.voy && e.enviado) otraVuelta(); if (k !== e.voy) Object.assign(e, { semana: '', cual: '', cambio: '', ia: '', enviado: false }); e.voy = k; guarda(); manda('voy'); ve('plan'); }
function cambia() { const era = e.estoy, { id, empezo, contacto, tambien, hace, enviado } = e; e = { ...NUEVO(), empezo, contacto, tambien, hace, ...(enviado ? {} : { id }) }; guarda(); pintaMapa('suave'); enfoca(era); }
$('otro').onclick = cambia;
$('mashago').onclick = () => { suma = true; ve('tambien'); };
const mandaHace = () => manda(e.enviado ? 'mas' : e.voy ? 'voy' : 'estoy');
$('hok').onclick = vuelve;
$('nose').onclick = () => { e.dudaba = true; guarda(); ve('duda'); };

// ---- los tramos
function tarjeta(ruta, i) { const t = crea('div', 'tarjeta'); t.style.cssText = `--im:url(img/g-${ruta}.webp);--g:${[-1.1, .8, -.6, 1.2, -.9, .7, 1][i % 7]}deg`; return t; }
const VISTO = '<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M6 24 C12 28 17 35 21 40 C28 24 40 11 55 4"/></svg>';
// va aparte porque también se rehace al girar o estirar la pantalla
function pintaCamino() {
  const sube = camino(e.estoy, e.voy), otra = sube === null, medio = otra ? desvio(e.estoy, e.voy) : sube, c = $('pc');
  c.textContent = ''; c.setAttribute('aria-label', otra ? 'Otra especialidad' : 'Tu camino');
  let ruta = [e.estoy, ...medio, e.voy];
  if ((!ancho.matches || bajito.matches) && ruta.length > 3) ruta = [ruta[0], `${ruta.length - 2}\u00a0más`, ruta.at(-1)];
  else if (ruta.length > 6) ruta = [...ruta.slice(0, 2), `${ruta.length - 4}\u00a0más`, ...ruta.slice(-2)];
  c.style.setProperty('--n', ruta.length);
  ruta.forEach((k, i) => {
    const p = PUESTOS[k] || PUESTOS[medio[0]], sig = PUESTOS[ruta[i + 1]] || PUESTOS[medio[0]] || p, x = crea('span', otra && !i ? 'posit salta' : 'posit');
    x.style.cssText = `--g:${[-1.6, 1.3, -1, 1.8, -1.2, .9, -1.5][i]}deg;--im:url(img/n-${p.ruta}-${i % 3}.webp);--t:${RUTAS[sig.ruta].tinta}`;
    x.append(crea('span', '', PUESTOS[k]?.nombre || k)); c.append(x);
  });
}
const PINTA = {
  mapa: () => pintaMapa(true),
  tambien() {
    $('ht').textContent = `Tu puesto sigue siendo ${nom(e.estoy)}. Marca todo lo demás que haces, sin límite.`;
    $('hl').textContent = '';
    Object.keys(AREAS).filter(r => r !== area(e.estoy)).forEach((r, i) => {
      const b = crea('button', 'posit'); b.type = 'button'; b.style.cssText = `--g:${[-1.6, 1.2, -.8, 1.7, -1.3, .9, -1.8, 1.1][i % 8]}deg;--im:url(img/n-${r}-${i % 3}.webp)`;
      b.append(crea('span', '', AREAS[r][0])); b.insertAdjacentHTML('beforeend', VISTO); b.setAttribute('aria-pressed', e.tambien.includes(r));
      b.onclick = () => { const s = !e.tambien.includes(r); e.tambien = s ? [...e.tambien, r] : e.tambien.filter(x => x !== r); b.setAttribute('aria-pressed', s); guarda(); mandaHace(); };
      $('hl').append(b);
    });
    // lo que no está en la lista se escribe, y el posit crece con el texto
    const t = crea('label', 'posit propio'), x = crea('textarea'), crece = () => { x.style.height = 'auto'; x.style.height = x.scrollHeight + 'px'; }; t.style.cssText = '--g:.8deg;--im:url(img/g-tecnica.webp)';
    x.rows = 1; x.maxLength = 160; x.placeholder = '¿Otra? Escríbela'; x.setAttribute('aria-label', 'Otra cosa que haces'); x.value = e.hace; x.oninput = () => { e.hace = x.value; guarda(); crece(); }; x.onchange = mandaHace;
    t.append(x); $('hl').append(t); crece();
  },
  duda() {
    // si lo que sigue es uno solo, no hay nada que elegir ahí: se avanza hasta donde la ruta se abre
    const via = []; let s = PUESTOS[e.estoy].sigue;
    while (s.length === 1) { via.push(s[0]); s = PUESTOS[s[0]].sigue; }
    const n = NUM[s.length] || s.length, paso = junta(via.map(nom), ' y ');
    if (s.length) { $('dh').textContent = '¿Cuál te llama más?'; $('dt').textContent = via.length ? `Primero pasas por ${paso}. De ahí puedes irte por una de estas ${n}.` : `No tienes que saber dónde vas a terminar. Desde ${nom(e.estoy)} lo que sigue es una de estas ${n}.`; }
    else if (via.length > 1) { s = via; $('dh').textContent = '¿Hasta dónde quieres subir?'; $('dt').textContent = `Desde ${nom(e.estoy)} la ruta va derecho: ${junta(via.map(nom), ' y después ')}.`; }
    else { s = via; $('dh').textContent = 'Te queda un solo paso.'; $('dt').textContent = `Desde ${nom(e.estoy)} lo que sigue es ${paso}, y ahí termina esa ruta.`; }
    // lo que ya hace un poco va primero. Si solo hay un camino, el orden es el de subir
    const hace = k => e.tambien.includes(area(k)) && area(k) !== area(e.estoy);
    if (s !== via) s = [...s].sort((x, y) => hace(y) - hace(x));
    $('dl').textContent = '';
    s.forEach((k, i) => { const p = PUESTOS[k], t = tarjeta(p.ruta, i), b = crea('button', 'cinta negra', 'Voy por esta'); b.setAttribute('aria-label', 'Elegir ' + p.nombre); b.onclick = () => { e.dudaba = true; elige(k); };
      t.append(crea('h3', '', p.nombre), crea('p', '', p.hace), hace(k) ? crea('p', 'luego', 'De esto ya haces algo.') : '', crea('p', 'luego', p.sigue.length ? `Después: ${junta(p.sigue.map(nom), ' o ')}.` : 'Es el final de esa ruta.'), b); $('dl').append(t); });
  },
  plan() {
    $('antes').value = e.antes && e.antes !== 'Nada' ? e.antes : ''; $('pok').disabled = !$('antes').value.trim();
    const otra = camino(e.estoy, e.voy) === null;
    $('pt').textContent = `¿Qué ibas a hacer esta semana para ${otra ? 'pasarte' : 'llegar'} a ${nom(e.voy)}?`;
    $('pi').hidden = !otra; $('pi').textContent = otra ? especialidad(e.estoy, e.voy) : '';
    pintaCamino();
  },
  freno() {
    // cada persona las ve en otro orden: si no, gana siempre la primera
    const peso = k => { let n = 7; for (const c of e.id + k) n = (n * 31 + c.charCodeAt(0)) % 99991; return n; };
    $('fr').textContent = '';
    Object.keys(FRENOS).sort((x, y) => peso(x) - peso(y)).forEach((k, i) => {
      const b = crea('button', 'posit'); b.type = 'button'; b.style.cssText = `--g:${[-1.6, 1.2, -.8, 1.7, -1.3, .9, -1.8, 1.1][i % 8]}deg;--im:url(img/n-${FRENOS[k][1]}-${i % 3}.webp)`;
      b.append(crea('span', '', FRENOS[k][0])); b.setAttribute('aria-pressed', e.freno === k); b.onclick = () => frena(k); $('fr').append(b);
    });
    const t = crea('div', 'posit propio'), x = crea('textarea'), b = crea('button', 'cinta negra', 'Es esto'); t.style.cssText = '--g:.8deg;--im:url(img/g-ia.webp)';
    x.maxLength = 160; x.placeholder = 'Otra cosa: escríbela'; x.setAttribute('aria-label', 'Otra cosa que te frena'); x.value = e.otro; b.type = 'button'; b.disabled = !x.value.trim();
    x.oninput = () => { e.otro = x.value; b.disabled = !x.value.trim(); guarda(); }; b.onclick = () => frena('otro');
    t.append(x, b); $('fr').append(t);
  },
  pide() {
    const p = PUESTOS[e.voy], f = fuente(e.voy), q = PUESTOS[f], medio = camino(e.estoy, e.voy);
    const fuenteEs = document.createElement('a'); Object.assign(fuenteEs, { href: enGetOnBoard(f), target: '_blank', rel: 'noopener', textContent: 'Get on Board' });
    const antes = medio?.length ? `Antes pasas por ${junta(medio.map(nom))}. ` : '';
    $('qt').replaceChildren(...q.propio ? [`${antes}Ahí no te contrata una empresa, te contratan clientes. Esto es lo que te va a hacer falta. Marca lo que ya tienes.`]
      : f !== e.voy ? [`${antes}${p.n ? `Hoy ${p.n > 1 ? 'solo hay' : 'hay solo'} ${avisos(p.n)}` : 'Hoy no hay avisos'} de ${nom(e.voy)} en `, fuenteEs, `, así que esto es lo que piden para ${nom(f)}. Marca lo que ya tienes.`]
      : [`${antes}Es lo que más piden ${q.n > 1 ? `los ${avisos(q.n)}` : 'el único aviso'} de ${nom(f)} en `, fuenteEs, '. Marca lo que ya tienes.']);
    const puse = Object.keys(q.pide).filter(k => trae(k) && !e.quito.includes(k)).length;
    if (puse) $('qt').lastChild.data = $('qt').lastChild.data.replace('Marca lo que ya tienes.', `Por lo que haces, ya marqué ${puse > 1 ? `${NUM[puse]}. Quita las que no` : 'una. Quítala si no'} y marca las demás que tengas.`);
    $('ql').textContent = '';
    Object.entries(q.pide).forEach(([k, c], i) => {
      const b = crea('button', 'posit'); b.type = 'button'; b.style.cssText = `--g:${[-2, 1.4, -1, 2, -1.6, 1.1, -.6][i]}deg;--im:url(img/n-${p.ruta}-${i % 3}.webp)`;
      b.append(crea('span', '', PEDIDOS[k][0]), q.propio ? '' : crea('small', '', `${c} de ${q.n}`)); b.insertAdjacentHTML('beforeend', VISTO);
      b.setAttribute('aria-pressed', tiene(k));
      b.onclick = () => { const s = !tiene(k); e.tengo = e.tengo.filter(x => x !== k); e.quito = e.quito.filter(x => x !== k); (s ? e.tengo : e.quito).push(k); b.setAttribute('aria-pressed', s); guarda(); manda(e.enviado ? 'mas' : 'marca'); boton(); };
      $('ql').append(b);
    });
    boton();
  },
  falta() {
    const p = PUESTOS[e.voy], hoy = PUESTOS[e.estoy], q = PUESTOS[fuente(e.voy)], f = faltan(), top = f.slice(0, 4), resto = f.slice(4);
    $('ft').textContent = f.length ? `Te ${f.length > 1 ? 'faltan' : 'falta'} ${NUM[f.length]}.\nElige una para esta semana.` : q.propio ? 'No te falta nada de la lista.\nBusca un cliente esta semana.' : 'No te falta nada de lo que más piden.\nPostula esta semana.';
    $('fp').textContent = [hoy.dia && p.dia && `A un aviso de ${nom(e.estoy)} le ${hoy.dia > 1 ? `llegan unas ${hoy.dia} postulaciones` : 'llega una postulación'} por día; a uno de ${nom(e.voy)}, ${p.dia > 1 ? p.dia : 'una'}.`, p.peru && p.n > 2 && `De los ${avisos(p.n)}, ${p.peru} ${p.peru > 1 ? 'aceptan' : 'acepta'} gente desde Perú.`, resto.length && `${q.propio ? 'También te va a hacer falta' : 'También piden'} ${junta(resto.map(x => comun(PEDIDOS[x[0]][0])))}.`].filter(Boolean).join(' ');
    $('fl').textContent = '';
    const pon = (k, texto) => { e.cual = k; e.semana = texto; e.enviado = false; guarda(); manda('semana'); ve('cierre'); };
    top.forEach(([k, c], i) => {
      const t = tarjeta(p.ruta, i), h = crea('h3', '', PEDIDOS[k][0] + ' '), b = crea('button', 'cinta negra', 'Hago esta'); if (!q.propio) h.append(crea('small', '', `${c} de ${q.n}`)); b.setAttribute('aria-label', 'Hago esta: ' + PEDIDOS[k][0]); b.onclick = () => pon(k, `${PEDIDOS[k][0]}: ${PEDIDOS[k][2][0].toLowerCase()}${PEDIDOS[k][2].slice(1)}`);
      const a = crea('p'), s = crea('p'); a.append(crea('b', '', 'Con esto te creen: '), PEDIDOS[k][1]); s.append(crea('b', '', 'Esta semana: '), PEDIDOS[k][2]);
      t.append(h, a, s, b); $('fl').append(t);
    });
    const t = tarjeta('tronco', top.length), a = crea('textarea'), b = crea('button', 'cinta negra', 'Hago esto'); t.classList.add('propia');
    a.maxLength = 240; a.placeholder = 'Escribe aquí'; a.setAttribute('aria-label', 'Tu propio plan para esta semana'); a.value = e.propia; b.disabled = !a.value.trim();
    a.oninput = () => { e.propia = a.value; b.disabled = !a.value.trim(); guarda(); }; b.onclick = () => pon('propia', a.value.trim());
    t.append(crea('h3', '', f.length ? 'O pon la tuya' : 'Pon la tuya'), a, b); $('fl').append(t);
  },
  cierre() {
    const p = PUESTOS[e.voy];
    $('c1').textContent = e.antes || 'Nada'; $('c2').textContent = e.semana; $('c2n').style.setProperty('--im', `url(img/g-${p.ruta === 'tronco' ? 'infra' : p.ruta}.webp)`);
    $('contacto').value = e.contacto; $('avisos').href = enGetOnBoard(e.voy);
    $('avisos').hidden = !!p.propio;
    for (const c of ['intento', 'opinion']) $(c).value = e[c];
    cierra();
  },
};
const frena = k => { e.freno = k; guarda(); manda('freno'); ve('pide'); };
const boton = () => { $('qok').textContent = faltan().length ? 'Ver qué me falta' : 'Las tengo todas'; };
$('antes').oninput = () => { e.antes = $('antes').value; $('pok').disabled = !e.antes.trim(); guarda(); };
const planListo = t => { e.antes = t; guarda(); manda('plan'); ve('freno'); };
$('pok').onclick = () => planListo($('antes').value.trim());
$('pno').onclick = () => planListo('Nada');
$('qok').onclick = () => { manda('pide'); ve('falta'); };

function cierra() {
  document.querySelectorAll('[data-campo]').forEach(g => g.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-checked', b.dataset.v === e[g.dataset.campo])));
  for (const c of ['intento', 'opinion']) if (document.activeElement !== $(c)) $(c).value = e[c];
  $('pega').disabled = !e.cambio || !e.ia; $('pega').textContent = 'Pegar mi posit'; $('aviso').textContent = '';
  $('fin').hidden = $('c1n').hidden = e.enviado; $('listo').hidden = $('mas').hidden = !e.enviado; $('c2n').classList.toggle('pegado', e.enviado);
  $('ct').textContent = e.enviado ? 'Pegado. Ahora hazlo.' : '¿Te cambió el plan?';
  $('lt').textContent = e.contacto ? 'En una semana te escribo para ver cómo te fue.' : 'Vuelve en una semana y mira si lo hiciste: tu posit sigue aquí.';
  $('masok').textContent = MAS.every(c => e[c].trim()) ? 'Eso era todo. Gracias, en serio.' : '';
}
const MAS = ['tiempo', 'jefe', 'revisa', 'intento', 'opinion'];
// cada toque se guarda solo: si alguien se va a la mitad, lo que ya dijo no se pierde
document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const c = b.closest('[data-campo]').dataset.campo; e[c] = b.dataset.v; guarda(); manda(MAS.includes(c) ? 'mas' : 'cierre'); cierra(); });
for (const c of ['intento', 'opinion']) { $(c).oninput = () => { e[c] = $(c).value; guarda(); }; $(c).onchange = () => { manda('mas'); cierra(); }; }
$('contacto').value = e.contacto; $('contacto').oninput = () => { e.contacto = $('contacto').value.trim(); guarda(); };
$('contacto').onchange = () => { if (!e.contacto || SIRVE.test(e.contacto)) manda('cierre'); };
// «sí» no sirve para escribirle: hace falta un número o un correo
const SIRVE = /@|(\d\D?){6}/;
$('fin').onsubmit = async ev => {
  ev.preventDefault(); if (!e.cambio || !e.ia) return;
  if (e.contacto && !SIRVE.test(e.contacto)) { $('aviso').textContent = 'Ahí va tu número o tu correo. Si prefieres no dejarlo, bórralo y sigue.'; $('contacto').focus(); return; }
  $('pega').disabled = true; $('pega').textContent = 'Pegando…';
  const ok = await manda('final');
  if (ok) { e.enviado = true; guarda(); cierra(); alTitulo('cierre'); }
  else { $('pega').disabled = false; $('pega').textContent = 'Intentar otra vez'; $('aviso').textContent = 'No se guardó. Tu ruta sigue aquí, no pierdes nada.'; }
};
$('nuevo').onclick = () => { otraVuelta(); e.dudaba = false; guarda(); ve('mapa'); };
$('copia').onclick = async () => {
  const t = `Estoy de ${nom(e.estoy)} y voy por ${nom(e.voy)}.\nEsta semana: ${e.semana}` + (faltan().length ? `\nMe falta: ${junta(faltan().map(f => comun(PEDIDOS[f[0]][0])))}.` : '') + (/github\.io$/.test(location.host) ? `\n${location.origin}${location.pathname}` : '');
  try { await navigator.clipboard.writeText(t); } catch { const a = crea('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
  $('copia').textContent = 'Copiado'; setTimeout(() => $('copia').textContent = 'Copiar mi ruta', 1800);
};

// ---- subir y bajar. Cada tramo tiene su dirección para que sirva el botón de volver del navegador.
// Va con barra, #/plan: si fuera #plan, el navegador buscaría ese id y bajaría la página por su cuenta
// «qué más haces» es una vuelta corta desde el muro: solo está en la fila mientras se usa
let suma = false;
const pasos = () => ['mapa', ...(suma || /^#\/?tambien$/.test(location.hash) ? ['tambien'] : []), ...(e.dudaba ? ['duda'] : []), 'plan', 'freno', 'pide', 'falta', 'cierre'];
const puede = t => t === 'mapa' || (t === 'tambien' ? !!e.estoy : t === 'duda' ? !!e.estoy && e.dudaba : !!e.estoy && !!e.voy) && (t !== 'cierre' || !!e.semana);
const aqui = () => { const t = location.hash.replace(/^#\/?/, '') || 'mapa'; return pasos().includes(t) && puede(t) ? t : 'mapa'; };
function ve(t) { const antes = aqui(); if (t !== 'mapa' && t !== 'tambien') suma = false; if (antes !== t) history.pushState({ antes }, '', '#/' + t); muestra(); }
// si el paso anterior es justo el que está antes en el historial, se regresa por ahí: así el botón del navegador no da vueltas
function vuelve() {
  const t = pasos()[Math.max(0, pasos().indexOf(aqui()) - 1)];
  if (history.state?.antes === t) return history.back();
  history.replaceState(null, '', '#/' + t); muestra();
}
document.querySelectorAll('[data-atras]').forEach(b => b.onclick = vuelve);
let donde = -1, anda;
// lo que se tocó queda en el paso anterior: el foco va al título nuevo, o al puesto si se volvió al muro
const alTitulo = t => { if (t === 'mapa' && e.estoy) return enfoca(e.estoy); const h = $(t).querySelector('h1,h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); };
function muestra() {
  const t = aqui(), ps = pasos(), i = ps.indexOf(t), s = $('subida');
  if (location.hash && location.hash !== '#/' + t) history.replaceState(history.state, '', '#/' + t);
  document.querySelectorAll('.tramo').forEach(s => { const j = ps.indexOf(s.id); s.style.top = `${-Math.max(j, 0) * 100}dvh`; s.hidden = j < 0; s.inert = s.id !== t; });
  PINTA[t](); const r = $(t).querySelector('.rollo'); if (r) r.scrollTop = 0;
  // solo se desliza al cambiar de paso: girar el celular no tiene que mover nada
  if (donde >= 0 && donde !== i) { s.classList.add('anda'); clearTimeout(anda); anda = setTimeout(() => s.classList.remove('anda'), 1300); alTitulo(t); }
  donde = i; s.style.transform = `translateY(${i * 100}dvh)`; quieta();
}
// la página nunca baja: lo que se mueve es #subida
const quieta = () => { for (const x of [document.documentElement, document.body, $('subida').parentElement]) if (x.scrollTop) x.scrollTop = 0; };
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
addEventListener('popstate', muestra);
let reloj; addEventListener('resize', () => { clearTimeout(reloj); reloj = setTimeout(() => { const t = aqui(); if (t === 'mapa') pintaMapa(true); else if (t === 'plan') pintaCamino(); }, 120); });
muestra();
document.fonts?.ready.then(() => {
  if (aqui() !== 'mapa') return;
  pintaMapa(true); const c = $('lienzo');
  if (e.estoy || quieto.matches || c.scrollWidth < c.clientWidth + 80) return;
  // al entrar, el muro se recorre desde la punta para que se vea lo largo que es
  const fin = c.scrollLeft, t0 = performance.now(); let suelta = false;
  for (const x of ['pointerdown', 'wheel', 'touchstart']) c.addEventListener(x, () => suelta = true, { once: true, passive: true });
  const paso = t => { if (suelta) return; const p = Math.min(1, (t - t0) / 1900), q = 1 - (1 - p) ** 3; c.scrollLeft = fin * q; if (p < 1) requestAnimationFrame(paso); };
  c.scrollLeft = 0; requestAnimationFrame(paso);
});
}
