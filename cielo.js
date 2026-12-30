/* Lo que se calcula con luz: el planeta de la portada y el agujero negro del final.
   Lo caro se calcula una sola vez y se guarda en una imagen; en cada cuadro solo se lee. */
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)');

function lienzo(cv, dibuja, { tope = 1.5 } = {}) {
  const p = { t: 0, dt: 0, ancho: 1, alto: 1, dpr: 1 };
  let dpr = Math.min(devicePixelRatio || 1, tope), id = 0, previo = 0, lentos = 0, visto = false;
  const pinta = () => { if (QUIETO.matches) { p.t = 7; p.dt = 0; } dibuja(p); };
  const talla = () => { const r = cv.getBoundingClientRect(); Object.assign(p, { ancho: r.width, alto: r.height, dpr }); cv.width = Math.max(1, Math.round(r.width * dpr)); cv.height = Math.max(1, Math.round(r.height * dpr)); pinta(); sigue(); };
  const ciclo = ahora => { id = 0; const ms = previo ? ahora - previo : 16; previo = ahora; p.dt = Math.min(ms, 50) / 1000; p.t += p.dt; dibuja(p);
    lentos = ms > 26 ? lentos + 1 : Math.max(0, lentos - 1); if (lentos > 12 && dpr > .75) { dpr = Math.max(.75, dpr * .8); lentos = 0; talla(); } sigue(); };
  const sigue = () => { if (!id && visto && !document.hidden && !QUIETO.matches) id = requestAnimationFrame(ciclo); };
  document.addEventListener('visibilitychange', () => { previo = 0; sigue(); });
  QUIETO.addEventListener('change', () => { previo = 0; pinta(); sigue(); });
  new IntersectionObserver(([e]) => { visto = e.isIntersecting; previo = 0; sigue(); }).observe(cv);
  new ResizeObserver(talla).observe(cv);
  return { p, pinta() { pinta(); sigue(); } };
}
function hueco(cv, el) { const a = cv.getBoundingClientRect(), b = el.getBoundingClientRect(); return { x: b.left - a.left + b.width / 2, y: b.top - a.top + b.height / 2, w: b.width, h: b.height }; }

function motorGL(cv) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const vs = sh(gl.VERTEX_SHADER, 'out vec2 v; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); v=p; gl_Position=vec4(p*2.-1.,0.,1.); }');
  const programa = frag => { const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'in vec2 v; out vec4 sale;\n' + frag)); gl.linkProgram(pr); const u = {};
    return o => { gl.useProgram(pr); let i = 0; for (const k in o) { const l = u[k] ??= gl.getUniformLocation(pr, k), x = o[k]; if (x instanceof WebGLTexture) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(l, i++); } else if (x.length === 2) gl.uniform2f(l, x[0], x[1]); else gl.uniform1f(l, x); } gl.drawArrays(gl.TRIANGLES, 0, 3); }; };
  const textura = (w, h, interno, formato, tipo, datos, repite) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, interno, w, h, 0, formato, tipo, datos);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, repite ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  return { gl, programa, textura };
}

const RUIDO = `
float az(vec3 p){ p=fract(p*.3183099+vec3(.71,.113,.419)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
vec3 gr(vec3 i){ return vec3(az(i),az(i+19.1),az(i+47.7))*2.-1.; }
float ru(vec3 p){ vec3 i=floor(p),f=fract(p),w=f*f*f*(f*(f*6.-15.)+10.);
 #define G(a,b,c) dot(gr(i+vec3(a,b,c)),f-vec3(a,b,c))
 return mix(mix(mix(G(0.,0.,0.),G(1.,0.,0.),w.x),mix(G(0.,1.,0.),G(1.,1.,0.),w.x),w.y),mix(mix(G(0.,0.,1.),G(1.,0.,1.),w.x),mix(G(0.,1.,1.),G(1.,1.,1.),w.x),w.y),w.z); }
float fbm(vec3 p){ float s=0.,a=.55; for(int i=0;i<5;i++){ s+=a*ru(p); p=p.zxy*2.03+1.7; a*=.5; } return s; }
`;

/* ---------- el planeta ---------- */
function planeta(cv, sitio, estado) {
  const m = motorGL(cv); if (!m) return null; const { gl } = m, W = 1024, H = 512;
  const cuece = salida => {
    const prog = m.programa(RUIDO + `
    void main(){ float lon=(v.x-.5)*6.2831853, lat=(v.y-.5)*3.14159265; vec3 w=vec3(cos(lat)*sin(lon),sin(lat),cos(lat)*cos(lon));
      float h=fbm(w*1.9)+.35*fbm(w*6.); float tierra=smoothstep(.02,.07,h);
      ${salida === 0 ? `vec3 mar=mix(vec3(.006,.05,.13),vec3(.015,.20,.30),smoothstep(-.25,.03,h));
      vec3 suelo=mix(vec3(.05,.20,.13),vec3(.34,.24,.17),smoothstep(.07,.3,h)); suelo=mix(suelo,vec3(.75,.80,.86),smoothstep(.62,.85,abs(w.y)+h*.4));
      sale=vec4(mix(mar,suelo,tierra),tierra);`
      : `float nube=smoothstep(.02,.42,fbm(w*3.1+fbm(w*2.)*1.3));
      float ciudad=smoothstep(.10,.42,ru(w*9.))*smoothstep(.22,.55,ru(w*46.)+.15)*tierra*(1.-smoothstep(.55,.75,abs(w.y)));
      float e=.012; vec3 este=vec3(cos(lon),0.,-sin(lon)), norte=cross(w,este); float a=fbm(w*7.);
      vec2 d=vec2(fbm((w+este*e)*7.)-a, fbm((w+norte*e)*7.)-a)*6.*tierra;
      sale=vec4(nube,ciudad,clamp(d*.5+.5,0.,1.));`} }`);
    const t = m.textura(W, H, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, null, true), f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, W, H); prog({}); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); return t;
  };
  const A = cuece(0), B = cuece(1);
  const dibuja = m.programa(`
  uniform sampler2D uA,uB; uniform vec2 uTam,uC; uniform float uR,uT,uLinea,uDpr;
  vec2 bola(vec3 w){ return vec2(atan(w.x,w.z)/6.2831853+.5, asin(clamp(w.y,-1.,1.))/3.14159265+.5); }
  void main(){
   vec2 px=vec2(gl_FragCoord.x,uTam.y*uDpr-gl_FragCoord.y)/uDpr;
   float linea=uTam.x*(1.-uLinea*1.16+.08), dia=smoothstep(-14.,14.,px.x-linea);
   vec3 L=normalize(vec3(.62,.34,.55));
   vec2 q=(px-uC)/uR; q.y=-q.y; float d=length(q);
   vec3 aire=mix(vec3(.16,.14,.55),vec3(.25,.62,.95),dia);
   vec3 col=aire*exp(-max(d-1.,0.)*11.)*smoothstep(.96,1.02,d)*(.5+.7*max(0.,dot(normalize(vec3(q,.2)),L)));
   float alfa=clamp(max(col.r,max(col.g,col.b)),0.,1.);
   if(d<1.){
    vec3 n=vec3(q,sqrt(1.-d*d)); float a=uT*.045+1.2, inc=.35;
    mat3 G=mat3(cos(a),0.,sin(a),0.,1.,0.,-sin(a),0.,cos(a)), I=mat3(1.,0.,0.,0.,cos(inc),-sin(inc),0.,sin(inc),cos(inc)); vec3 w=G*I*n;
    vec2 uv=bola(w); vec4 s=texture(uA,uv), x=texture(uB,uv); float nube=texture(uB,uv+vec2(uT*.0016,0.)).r;
    vec3 nn=normalize(n-vec3(x.b*2.-1.,x.a*2.-1.,0.)*.8);
    float luz=max(0.,dot(nn,L)), brillo=pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),40.)*(1.-s.a);
    vec3 cDia=s.rgb*(.10+1.5*luz)+vec3(.8,.9,1.)*brillo*.6; cDia=mix(cDia,vec3(.95,.97,1.)*(.14+1.05*luz),nube*.85);
    vec3 cNoche=s.rgb*.34*(.3+max(0.,dot(nn,normalize(vec3(-.7,.45,.5)))))+vec3(1.,.66,.34)*x.g*2.1*(1.-nube*.8)+vec3(.012,.016,.035)*nube;
    vec3 c=mix(cNoche,cDia,dia)+aire*pow(1.-n.z,2.6)*(.35+.5*dia);
    c+=vec3(1.,.50,.42)*smoothstep(.45,1.,dot(n,normalize(vec3(1.,.15,-.12))))*(1.-dia)*1.3;
    float k=smoothstep(1.,1.-1.5/uR,d); col=mix(col,c,k); alfa=max(alfa,k);
   }
   float la=uT*.11+2.3; vec3 lp=vec3(cos(la)*1.3,sin(la)*.50+.12,sin(la)*1.2);
   vec2 o=(q-lp.xy)/.16; float dm=length(o);
   if(dm<1.&&(lp.z>0.||d>1.)){ vec3 n=vec3(o,sqrt(1.-dm*dm)); vec2 uv=bola(n.zxy)*vec2(1.6,1.); vec4 x=texture(uB,uv);
     vec3 nn=normalize(n+vec3(x.b*2.-1.,x.a*2.-1.,0.)*1.2); float luz=max(0.,dot(nn,L));
     vec3 c=vec3(.55,.54,.57)*(.55+.55*x.r+.6*texture(uA,uv).g)*(.09+1.1*luz*mix(.55,1.,dia)); float k=smoothstep(1.,.93,dm); col=mix(col,c,k); alfa=max(alfa,k); }
   float borde=(exp(-abs(px.x-linea)/2.5)*.55+exp(-abs(px.x-linea)/22.)*.10)*step(.005,uLinea)*step(uLinea,.995)*smoothstep(0.,uTam.y*.12,px.y)*smoothstep(uTam.y,uTam.y*.88,px.y);
   col+=vec3(1.,.55,.48)*borde; alfa=clamp(alfa+borde,0.,1.);
   col=pow(col/(1.+col*.18),vec3(.8));
   sale=vec4(min(col,vec3(1.))*step(.003,alfa),alfa);
  }`);
  const l = lienzo(cv, p => {
    estado.paso(p);
    const h = hueco(cv, sitio), R = Math.min(h.w * .35, h.h * .44);
    gl.viewport(0, 0, cv.width, cv.height);
    dibuja({ uA: A, uB: B, uTam: [p.ancho, p.alto], uC: [h.x, h.y], uR: R, uT: p.t, uLinea: estado.luz, uDpr: p.dpr });
  });
  cv.parentElement.classList.add('vivo');
  return l;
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
      motor = lienzo(cv, p => { estado.paso(p); const h = hueco(cv, sitio), R = Math.min(h.w * .31, h.h * .40); gl.viewport(0, 0, cv.width, cv.height); dibuja({ uA: A, uB: B, uN: N, uTam: [p.ancho, p.alto], uC: [h.x, h.y], uR: R, uT: p.t + 20, uBlanco: estado.blanco, uDpr: p.dpr }); });
    });
  };
  const ojo = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ojo.disconnect(); arranca(); } }, { rootMargin: '1200px' }); ojo.observe(cv);
  return { pinta() { motor?.pinta(); } };
}
