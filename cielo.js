/* Lo que se calcula con luz: el planeta de la portada y el agujero negro del final.
   Lo caro se calcula una sola vez y se guarda en una imagen; en cada cuadro solo se lee. */
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)');
/* Sin tarjeta de video cada cuadro tarda medio segundo o más y la página se traba.
   Ahí el cielo se dibuja una vez y queda quieto; solo se vuelve a dibujar cuando algo cambia. */
const CALMA = { si: false, todos: new Set() };
{ const g = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true }), quien = g?.getExtension('WEBGL_debug_renderer_info');
  CALMA.si = !g || /swiftshader|llvmpipe|softpipe|software|basic render/i.test(quien ? g.getParameter(quien.UNMASKED_RENDERER_WEBGL) : ''); g?.getExtension('WEBGL_lose_context')?.loseContext(); }
const fijo = () => QUIETO.matches || CALMA.si;

/* luz: lo dibuja la tarjeta de video. foto: el segundo que se muestra cuando está quieto. cambiando: hay algo a medio camino, como el amanecer, y hay que terminarlo */
function lienzo(cv, dibuja, { tope = 1.5, luz = false, foto = 7, cambiando = () => false } = {}) {
  const p = { t: 0, dt: 0, ancho: 1, alto: 1, dpr: 1 };
  const detenido = () => QUIETO.matches || (luz && CALMA.si && !cambiando());
  let dpr = Math.min(devicePixelRatio || 1, luz && CALMA.si ? 1 : tope), id = 0, previo = 0, lentos = 0, graves = 0, visto = false;
  const pinta = () => { if (detenido()) { if (QUIETO.matches || !p.t) p.t = foto; p.dt = 0; } dibuja(p); };
  const talla = () => { const r = cv.getBoundingClientRect(); Object.assign(p, { ancho: r.width, alto: r.height, dpr }); cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr)); pinta(); sigue(); };
  const ciclo = ahora => { id = 0; const ms = previo ? ahora - previo : 16; previo = ahora; p.dt = Math.min(ms, 50) / 1000; p.t += p.dt; dibuja(p);
    lentos = ms > 26 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 12 && dpr > .75) { dpr = Math.max(.75, dpr * .8); lentos = 0; talla(); }
    /* Un cuadro puede llegar tarde porque el navegador frena lo que no está a la vista. Lo que cuenta es cuánto tarda en dibujarse. */
    const costo = luz && ms > 120 ? espera() : 0;
    graves = costo > 120 ? graves + Math.floor(costo / 120) : 0; if (luz && !CALMA.si && graves > 7) { CALMA.si = true; CALMA.todos.forEach(f => f()); } sigue(); };
  /* leer un punto obliga a terminar el dibujo: ahí se sabe lo que costó */
  const espera = () => { const gl = cv.getContext('webgl2'), t = performance.now(); dibuja(p); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return performance.now() - t; };
  const sigue = () => { if (!id && visto && !document.hidden && !detenido()) id = requestAnimationFrame(ciclo); };
  document.addEventListener('visibilitychange', () => { previo = 0; sigue(); });
  QUIETO.addEventListener('change', () => { previo = 0; pinta(); sigue(); });
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; previo = 0; sigue(); }).observe(cv);
  new ResizeObserver(talla).observe(cv);
  cv.pinta = pinta; if (luz) CALMA.todos.add(pinta);
  return { p, pinta() { pinta(); sigue(); } };
}
function hueco(cv, el) { const a = cv.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2, w: b.width, h: b.height }; }

function motorGL(cv) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float; precision highp int;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const vs = sh(gl.VERTEX_SHADER, 'out vec2 v; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); v=p; gl_Position=vec4(p*2.-1.,0.,1.); }');
  const pon = (pr, u, o) => { let i = 0; for (const k in o) { const l = u[k] ??= gl.getUniformLocation(pr, k), x = o[k];
    if (x instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, i++); }
    else if (x.length === 2) gl.uniform2f(l, x[0], x[1]); else if (x.length === 3) gl.uniform3f(l, x[0], x[1], x[2]); else if (x.length === 9) gl.uniformMatrix3fv(l, true, x); else if (x.length) gl.uniform3fv(l, x); else gl.uniform1f(l, x); } };
  const une = (a, b) => { const pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr)); return pr; };
  const programa = frag => { const pr = une(vs, sh(gl.FRAGMENT_SHADER, 'in vec2 v; out vec4 sale;\n' + frag)), u = {}; return o => { gl.useProgram(pr); pon(pr, u, o); gl.drawArrays(gl.TRIANGLES, 0, 3); }; };
  const textura = (w, h, interno, formato, tipo, datos, repite) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, interno, w, h, 0, formato, tipo, datos);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, repite ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const fino = gl.getExtension('EXT_texture_filter_anisotropic');
  const imagen = async (ruta, color) => { const im = new Image(); im.src = ruta; await im.decode();
    const t = gl.createTexture(), [i, f] = color ? [gl.RGBA8, gl.RGBA] : [gl.R8, gl.RED]; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, i, f, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (fino) gl.texParameterf(gl.TEXTURE_2D, fino.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; };
  /* puntos de luz: x, y, tamaño, r, g, b, fuerza */
  let pr2 = null, buf = null, vao = null; const u2 = {};
  const puntos = (datos, n, tam, dpr) => {
    if (!pr2) { pr2 = une(sh(gl.VERTEX_SHADER, 'layout(location=0) in vec3 a; layout(location=1) in vec4 c; uniform vec2 uTam; uniform float uDpr; out vec4 k; void main(){ k=c; gl_PointSize=max(1.5,a.z*uDpr*3.); gl_Position=vec4(a.x/uTam.x*2.-1.,1.-a.y/uTam.y*2.,0.,1.); }'),
      sh(gl.FRAGMENT_SHADER, 'in vec4 k; out vec4 sale; void main(){ float d=length(gl_PointCoord*2.-1.); float f=(exp(-d*d*9.)+.22*exp(-d*d*2.5))*smoothstep(1.,.75,d); sale=vec4(k.rgb*k.a*f,0.); }'));
      buf = gl.createBuffer(); vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 28, 12); gl.bindVertexArray(null); }
    gl.useProgram(pr2); pon(pr2, u2, { uTam: tam, uDpr: dpr }); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, datos.subarray(0, n * 7), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, n); gl.bindVertexArray(null); };
  return { gl, programa, textura, imagen, puntos };
}

/* ---------- lo que comparten todos los planetas ---------- */
const ESFERA = `
const float PI=3.14159265;
vec2 uvDe(vec3 w){ return vec2(atan(w.x,w.z)/(2.*PI)+.5, .5-asin(clamp(w.y,-1.,1.))/PI); }
/* la costura del mapa salta de 1 a 0: se corrige la derivada para que no salga una raya */
vec4 lee(sampler2D s, vec2 uv){ vec2 a=dFdx(uv), b=dFdy(uv); a.x-=round(a.x); b.x-=round(b.x); return textureGrad(s,uv,a,b); }
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 revela(vec3 x){ return pow(aces(x),vec3(1./2.2)); }
vec3 este(vec3 w, mat3 M){ return normalize(vec3(w.z,0.,-w.x)+1e-5)*M; }
/* inclina la superficie según lo que sube o baja el mapa */
vec3 relieve(sampler2D s, vec2 uv, vec3 n, vec3 w, mat3 M, float k, float e){
  vec3 E=este(w,M), N=cross(n,E); float c=max(.25,sqrt(1.-w.y*w.y));
  float x=lee(s,uv+vec2(e,0.)).r-lee(s,uv-vec2(e,0.)).r, y=lee(s,uv-vec2(0.,e*2.)).r-lee(s,uv+vec2(0.,e*2.)).r;
  return normalize(n-k*(E*x/c+N*y)); }
/* el aire: por fuera del disco, más vivo donde pega el sol y rojizo donde se pone */
vec4 aire(vec2 q, float d, vec3 L, vec3 color, vec3 ocaso, float grueso){
  vec3 b=vec3(q/max(d,1e-4),0.); float s=dot(b,L), h=max(0.,d-1.)/grueso;
  float dens=(exp(-h*1.)*.75+exp(-h*.28)*.12)*smoothstep(.985,1.004,d)*smoothstep(-.42,.55,s)*smoothstep(1.46,1.08,d);
  vec3 c=mix(ocaso,color,smoothstep(-.05,.5,s+max(0.,L.z)*.5))*dens; return vec4(c,0.); }
`;

/* ---------- la Tierra ---------- */
function tierra(cv, sitio, estado) {
  const m = motorGL(cv); if (!m) return null; const { gl } = m;
  const dibuja = m.programa(ESFERA + `
  uniform sampler2D uDia,uNube,uLuz,uMar,uLuna; uniform vec2 uTam,uC; uniform vec3 uL; uniform float uR,uT,uLinea,uDpr,uVe; uniform mat3 uM;
  vec4 mitad(vec2 uv, float k){ return lee(uMar,vec2(uv.x,clamp(uv.y,.003,.997)*.5+k)); }
  void main(){
   vec2 px=vec2(gl_FragCoord.x,uTam.y*uDpr-gl_FragCoord.y)/uDpr, q=(px-uC)/uR; q.y=-q.y;
   float d=length(q); vec3 n=d<1.?vec3(q,sqrt(1.-d*d)):vec3(q/d,0.), w=uM*n; vec2 uv=uvDe(w);
   vec3 E=este(w,uM), N=cross(n,E); float co=max(.25,sqrt(1.-w.y*w.y));
   vec2 un=uv+vec2(uT*.0011,0.), so=vec2(dot(uL,E)/co,-dot(uL,N)*2.)*.0035;
   float mar=mitad(uv,0.).r, h1=mitad(uv+vec2(.0014,0.),.5).r-mitad(uv-vec2(.0014,0.),.5).r, h2=mitad(uv-vec2(0.,.0028),.5).r-mitad(uv+vec2(0.,.0028),.5).r;
   vec3 nn=normalize(n-2.2*(E*h1/co+N*h2));
   float nube=lee(uNube,un).r, sombra=lee(uNube,un+so).r, ng=dot(n,uL), nl=max(0.,mix(ng,dot(nn,uL),smoothstep(-.02,.2,ng)));
   vec3 sol=mix(vec3(1.,.40,.18),vec3(1.,.96,.90),smoothstep(-.02,.22,ng))*2.7;
   vec3 suelo=pow(lee(uDia,uv).rgb,vec3(2.2)); suelo=mix(suelo*1.25,suelo*vec3(.75,1.05,1.25)+vec3(.0,.004,.012),mar);
   vec3 c=suelo*sol*nl*(1.-.6*sombra);
   vec3 H=normalize(uL+vec3(0.,0.,1.)); float nh=max(0.,dot(n,H)), fr=pow(1.-n.z,4.);
   /* el brillo del mar: ancho, tenue y roto por las olas; nunca una mancha blanca */
   float ola=.55+.9*lee(uNube,uv*vec2(7.,5.)+uT*.002).r;
   c+=sol*vec3(.75,.9,1.)*mar*(1.-nube)*smoothstep(0.,.2,ng)*(pow(nh,60.)*.030*ola+pow(nh,9.)*.012+fr*.05);
   float bulto=lee(uNube,un-so*1.4).r-nube;
   c=mix(c,sol*(max(0.,ng*.62+.02-bulto*.22)),clamp(nube*1.25,0.,.96));
   float noche=smoothstep(.06,-.14,ng), l=max(0.,lee(uLuz,uv).r-.10)*1.1, halo=max(0.,textureLod(uLuz,uv,4.).r-.05);
   c+=noche*(vec3(1.,.60,.26)*(l*l*2.6+l*.5)+vec3(1.,.42,.16)*halo*.55)*(1.-nube*.8);
   c+=noche*(suelo*vec3(.05,.07,.13)+vec3(.0022,.0034,.0085)*(1.+nube*5.));
   float borde=pow(1.-n.z,2.6); c+=mix(vec3(.9,.28,.08),vec3(.10,.30,.95),smoothstep(-.02,.30,ng))*borde*smoothstep(-.18,.35,ng)*.95+vec3(.02,.05,.14)*borde*.5;
   float k=smoothstep(1.+.7/uR,1.-.7/uR,d);
   vec4 a=aire(q,d,uL,vec3(.16,.42,1.1),vec3(1.1,.34,.12),.028); a.rgb+=vec3(.012,.03,.09)*exp(-max(0.,d-1.)*14.)*smoothstep(.985,1.004,d);
   vec3 col=a.rgb*(1.-k)+c*k; float alfa=k;
   /* la Luna: gira sobre sí misma, crece al acercarse y recibe el azul de la Tierra por el lado oscuro */
   float la=uT*.11+2.5, rl=.14*(1.+.24*sin(la)); vec3 lp=vec3(cos(la)*1.30,sin(la)*.42+.20,sin(la)*1.2); vec2 o=(q-lp.xy)/rl; float dm=length(o);
   if(dm<1.6&&(lp.z>0.||d>1.)){
     vec3 nm=dm<1.?vec3(o,sqrt(1.-dm*dm)):vec3(o/dm,0.); float g=uT*.22, gc=cos(g), gs=sin(g); mat3 I=mat3(gc,0.,-gs, 0.,1.,0., gs,0.,gc); vec3 wm=I*nm;
     vec2 ul=uvDe(wm); float hm=lee(uLuna,ul).r, mares=smoothstep(.44,.58,textureLod(uNube,vec2(ul.x*2.+.37,ul.y*.6+.2),3.5).r);
     vec3 r=relieve(uLuna,ul,nm,wm,I,2.6,.004); vec3 Ll=normalize(vec3(-.75,.40,.52)+uL*.3); float ng2=dot(nm,Ll), s=max(0.,dot(r,Ll))*smoothstep(-.04,.14,ng2);
     vec3 piel=mix(vec3(.74,.66,.55),vec3(.30,.31,.40),mares)*(.30+.95*hm);
     vec3 g2=piel*vec3(1.,.93,.83)*s*1.75*(.5+.5*nm.z) + piel*vec3(.05,.11,.30)*max(0.,1.-s*1.6)*.8 + vec3(.10,.26,.75)*pow(1.-nm.z,2.5)*.26 + vec3(1.,.55,.30)*smoothstep(.22,0.,abs(ng2))*s*.6;
     float km=smoothstep(1.+.7/(uR*rl),1.-.7/(uR*rl),dm); col=mix(col,g2,km); alfa=max(alfa*(1.-km)+km,km); }
   /* la raya de luz que cambia el idioma */
   float x=abs(px.x-uLinea); col+=vec3(1.,.36,.26)*(exp(-x/2.)*.5+exp(-x/26.)*.07)*step(-8.,uLinea)*step(uLinea,uTam.x+8.)*smoothstep(0.,uTam.y*.12,px.y)*smoothstep(uTam.y,uTam.y*.88,px.y);
   col=revela(col*uVe); alfa*=uVe; sale=vec4(col,clamp(max(alfa,max(col.r,max(col.g,col.b))),0.,1.));
  }`);
  let T = null, ve = 0;
  const l = lienzo(cv, p => {
    estado.paso(p); if (!T) return;
    ve = fijo() ? 1 : Math.min(1, ve + p.dt * 1.4);
    const h = hueco(cv, sitio), R = Math.min(h.w * .37, h.h * .45), linea = p.ancho * (1 - estado.luz * 1.16 + .08);
    const x = Math.max(-.60, Math.min(.90, (linea - h.x) / R)), sf = Math.sqrt(1 - x * x), giro = -1.15 - p.t * .02;
    gl.viewport(0, 0, cv.width, cv.height);
    dibuja({ ...T, uTam: [p.ancho, p.alto], uC: [h.x, h.y], uR: R, uT: p.t, uLinea: -99, uDpr: p.dpr, uVe: ve, uL: [sf * .94, sf * .34, -x], uM: mira(giro, .28, .30) });
  }, { tope: 2, luz: true, foto: 1, cambiando: () => estado.cambiando });
  const listo = () => cv.parentElement.classList.add('vivo');
  Promise.all([m.imagen('img/tierra-dia.webp', true), ...['tierra-nubes', 'tierra-luces', 'tierra-mar', 'crateres'].map(n => m.imagen(`img/${n}.webp`))])
    .then(([uDia, uNube, uLuz, uMar, uLuna]) => { T = { uDia, uNube, uLuz, uMar, uLuna }; listo(); l.pinta(); }).catch(() => document.documentElement.classList.add('sinluz'));
  return l;
}
/* de cómo lo ves a cómo gira: giro sobre su eje, eje hacia ti, eje de lado */
function mira(giro, hacia, lado) {
  const [c, s, C, S, k, z] = [Math.cos(giro), Math.sin(giro), Math.cos(hacia), Math.sin(hacia), Math.cos(lado), Math.sin(lado)];
  return new Float32Array([c * k - s * S * z, -c * z - s * S * k, s * C, C * z, C * k, S, -s * k - c * S * z, s * z - c * S * k, c * C]);
}

/* ---------- el agujero negro ---------- */
/* La gravedad dobla cada rayo. Se calcula una vez por dónde cruza el disco, hasta dos veces, y se guarda. */
function doblar(N, listo) {
  const a = new Float32Array(N * N * 4), b = new Float32Array(N * N * 4), inc = .16;
  const ro = [0, Math.sin(inc) * 14, -Math.cos(inc) * 14], f = [0, -Math.sin(inc), Math.cos(inc)], up = [0, Math.cos(inc), Math.sin(inc)];
  const rayo = (qx, qy) => {
    const dx = qx * 5.2, dy = f[1] * 14 + up[1] * qy * 5.2, dz = f[2] * 14 + up[2] * qy * 5.2, L = Math.hypot(dx, dy, dz);
    let vx = dx / L, vy = dy / L, vz = dz / L, px = ro[0], py = ro[1], pz = ro[2], golpes = 0, cae = 0;
    const cx = py * vz - pz * vy, cy = pz * vx - px * vz, cz = px * vy - py * vx, h2 = cx * cx + cy * cy + cz * cz;
    const h = [0, 0, 0, 0];
    for (let s = 0; s < 170; s++) {
      const d2 = px * px + py * py + pz * pz, d = Math.sqrt(d2);
      if (d < 1) { cae = 1; break; }
      if (d > 18 && px * vx + py * vy + pz * vz > 0) break;
      const dt = Math.min(.9, Math.max(.04, d * .08)), g = -1.5 * h2 / (d2 * d2 * d) * dt;
      vx += px * g; vy += py * g; vz += pz * g;
      const nx = px + vx * dt, ny = py + vy * dt, nz = pz + vz * dt;
      if (py * ny < 0 && golpes < 2) { const k = py / (py - ny), x = px + (nx - px) * k, z = pz + (nz - pz) * k, r = Math.hypot(x, z); if (r > 1.9 && r < 7.5) { h[golpes * 2] = x; h[golpes * 2 + 1] = z; golpes++; } }
      px = nx; py = ny; pz = nz;
    }
    return { h, golpes, cae };
  };
  let j = 0;
  const tanda = () => {
    const hasta = performance.now() + 9;
    for (; j < N && performance.now() < hasta; j++) for (let i = 0; i < N / 2; i++) {
      /* cuatro rayos por punto: así los bordes finos del anillo no salen en puntitos */
      const s1 = [0, 0, 0, 0], s2 = [0, 0, 0, 0]; let cae = 0;
      /* solo se promedian los que cayeron en el mismo sitio del disco; mezclar dos sitios lejanos inventaría un tercero */
      const suma = (s, x, z) => { s[2] += .25; if (!s[3] || Math.hypot(x - s[0] / s[3], z - s[1] / s[3]) < 1) { s[0] += x; s[1] += z; s[3]++; } };
      for (const [ax, ay] of [[.25, .25], [.75, .25], [.25, .75], [.75, .75]]) {
        const r = rayo(((i + ax) / N - .5) * 3.6, ((j + ay) / N - .5) * 3.6);
        cae += r.cae / 4;
        if (r.golpes > 0) suma(s1, r.h[0], r.h[1]);
        if (r.golpes > 1) suma(s2, r.h[2], r.h[3]);
      }
      for (const s of [s1, s2]) if (s[3]) { s[0] *= s[2] / s[3]; s[1] *= s[2] / s[3]; }
      for (const [col, sg] of [[i, 1], [N - 1 - i, -1]]) { const o = (j * N + col) * 4;
        a.set([s1[0] * sg, s1[1], s1[2], cae], o); b.set([s2[0] * sg, s2[1], s2[2], 0], o); }
    }
    if (j < N) setTimeout(tanda); else listo(a, b);
  };
  tanda();
}
function grano(N) { /* ruido que se repite sin costura, para el disco */
  const d = new Uint8Array(N * N * 4); let s = 97; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const capas = [[4, 12, .45], [8, 32, .3], [16, 96, .25]].map(([cx, cy, peso]) => ({ cx, cy, peso, v: Array.from({ length: cx * cy }, az) }));
  const suave = u => u * u * (3 - 2 * u);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let n = 0;
    for (const c of capas) { const u = x / N * c.cx, w = y / N * c.cy, i = u | 0, j = w | 0, fu = suave(u - i), fw = suave(w - j), v = (p, q) => c.v[(q % c.cy) * c.cx + p % c.cx];
      n += c.peso * ((v(i, j) * (1 - fu) + v(i + 1, j) * fu) * (1 - fw) + (v(i, j + 1) * (1 - fu) + v(i + 1, j + 1) * fu) * fw); }
    d.set([n * 255, n * 255, n * 255, 255], (y * N + x) * 4); }
  return d;
}
function agujero(cv, sitio, estado) {
  const m = motorGL(cv); if (!m) return null; const { gl } = m;
  const dibuja = m.programa(`
  uniform sampler2D uA,uB,uN; uniform vec2 uTam,uC; uniform float uR,uT,uBlanco,uDpr;
  vec4 disco(vec4 h){
    if(h.z<.02) return vec4(0.);
    vec2 x=h.xy/h.z; float rr=length(x), ang=atan(x.y,x.x)/6.2831853, gira=.42/pow(rr,1.3);
    float f1=fract(uT/9.), f2=fract(uT/9.+.5), w=abs(f1-.5)*2.;
    float g1=texture(uN,vec2(ang*2.+f1*9.*gira,rr*.19)).r, g2=texture(uN,vec2(ang*2.+f2*9.*gira+.37,rr*.19+.21)).r;
    float g=clamp((mix(g1,g2,w)-.5)*2.4+.7,0.,1.5);
    float cae=smoothstep(7.5,3.6,rr)*smoothstep(1.9,2.5,rr), dens=cae*g*h.z*smoothstep(.1,.8,h.z), dop=1.+.55*x.x/rr, calor=smoothstep(6.5,2.1,rr);
    vec3 rojo=mix(vec3(.20,.015,.10),vec3(1.,.22,.20),smoothstep(0.,.6,calor)); rojo=mix(rojo,vec3(1.,.86,.80),smoothstep(.6,1.,calor));
    vec3 azul=mix(vec3(.03,.06,.28),vec3(.20,.55,1.),smoothstep(0.,.6,calor)); azul=mix(azul,vec3(.93,.98,1.),smoothstep(.6,1.,calor));
    return vec4(mix(rojo,azul,uBlanco)*dens*dop*dop*1.25, clamp(dens*.85,0.,1.));
  }
  /* Entre puntos vecinos que caen en sitios lejanos del disco se mezclan los colores, no los sitios. */
  vec4 capa(sampler2D s, vec2 uv){
    vec2 t=uv*384.-.5; ivec2 i=ivec2(floor(t)); vec2 f=fract(t);
    vec4 a=texelFetch(s,i,0), b=texelFetch(s,i+ivec2(1,0),0), c=texelFetch(s,i+ivec2(0,1),0), d=texelFetch(s,i+ivec2(1,1),0);
    vec2 pa=a.xy/max(a.z,.001), pb=b.xy/max(b.z,.001), pc=c.xy/max(c.z,.001), pd=d.xy/max(d.z,.001);
    float salto=max(max(distance(pa,pb)*step(.001,a.z*b.z),distance(pc,pd)*step(.001,c.z*d.z)),max(distance(pa,pc)*step(.001,a.z*c.z),distance(pb,pd)*step(.001,b.z*d.z)));
    if(salto<.45) return disco(texture(s,uv));
    return mix(mix(disco(a),disco(b),f.x),mix(disco(c),disco(d),f.x),f.y);
  }
  void main(){
   vec2 px=vec2(gl_FragCoord.x,uTam.y*uDpr-gl_FragCoord.y)/uDpr;
   vec2 q=(px-uC)/uR; q.y=-q.y; float ca=cos(-.22), sa=sin(-.22); q=mat2(ca,-sa,sa,ca)*q;
   vec3 halo=mix(vec3(.55,.08,.18),vec3(.12,.30,.75),uBlanco); float d=length(q);
   vec3 col=vec3(0.); float alfa=0.;
   vec2 uv=q/3.6+.5;
   if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
     vec4 A=texture(uA,uv); vec4 p=capa(uA,uv), s=capa(uB,uv);
     col=p.rgb+(1.-p.a)*s.rgb; alfa=p.a+(1.-p.a)*s.a;
     col+=(1.-alfa)*A.a*vec3(.95,.98,1.)*uBlanco*1.1; alfa=max(alfa,A.a);
   }
   vec3 brilla=halo*exp(-abs(d-.9)*3.2)*.12*smoothstep(1.8,1.1,d)+vec3(.8,.9,1.)*uBlanco*exp(-d*d*2.2)*.3*smoothstep(1.8,1.1,d);
   col+=brilla*(1.-alfa*.5);
   col=pow(col/(1.+col*.35),vec3(.85));
   alfa=clamp(max(alfa,max(col.r,max(col.g,col.b))),0.,1.);
   float tramo=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/160.*step(.004,alfa);
   sale=vec4(clamp(col+tramo,0.,1.),alfa);
  }`);
  let motor = null;
  const arranca = () => {
    const N = m.textura(256, 256, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, grano(256), true); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    doblar(384, (a, b) => {
      const A = m.textura(384, 384, gl.RGBA16F, gl.RGBA, gl.FLOAT, a), B = m.textura(384, 384, gl.RGBA16F, gl.RGBA, gl.FLOAT, b);
      cv.parentElement.classList.add('vivo');
      motor = lienzo(cv, p => { estado.paso(p); const h = hueco(cv, sitio), R = Math.min(h.w * .34, h.h * .50); gl.viewport(0, 0, cv.width, cv.height); dibuja({ uA: A, uB: B, uN: N, uTam: [p.ancho, p.alto], uC: [h.x, h.y], uR: R, uT: p.t + 20, uBlanco: estado.blanco, uDpr: p.dpr }); }, { luz: true, cambiando: () => estado.cambiando });
    });
  };
  let pedido = false;
  const ya = () => { if (pedido) return; pedido = true; ojo.disconnect(); arranca(); };
  const ojo = new IntersectionObserver(([e]) => { if (e.isIntersecting) ya(); }, { rootMargin: '1200px' }); ojo.observe(cv);
  if (!CALMA.si) addEventListener('load', () => setTimeout(ya, 1200), { once: true });
  return { pinta() { motor?.pinta(); } };
}
