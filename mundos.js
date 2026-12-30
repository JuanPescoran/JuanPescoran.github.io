/* Los cinco mundos y las cuatro lunas. Cada uno se mueve por lo que cuenta:
   construir se abre en capas, probar se deja escanear, desplegar tiene anillos de carga,
   dirigir coordina un enjambre y el destino espera debajo de la niebla. */
const CABEZA = ESFERA + `
uniform vec2 uTam,uC; uniform float uR,uT,uDpr,uA,uX; uniform vec3 uL; uniform mat3 uM;
vec3 rampa(float x, vec3 a, vec3 b, vec3 c, vec3 d){ return x<.33?mix(a,b,x/.33):x<.66?mix(b,c,(x-.33)/.33):mix(c,d,(x-.66)/.34); }
vec3 hexa(int h){ return pow(vec3(float((h>>16)&255),float((h>>8)&255),float(h&255))/255.,vec3(2.2)); }
float az(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
`;
const CUERPO = `
void main(){
 vec2 px=vec2(gl_FragCoord.x,uTam.y*uDpr-gl_FragCoord.y)/uDpr, q=(px-uC)/uR; q.y=-q.y;
 float d=length(q), k=smoothstep(1.+.7/uR,1.-.7/uR,d); vec3 n=d<1.?vec3(q,sqrt(1.-d*d)):vec3(q/d,0.), w=uM*n; vec2 uv=uvDe(w);
 vec4 r=mundo(q,d,k,n,w,uv);
 vec3 col=revela(r.rgb); sale=vec4(col,clamp(max(r.a,max(col.r,max(col.g,col.b))),0.,1.))*uA;
}`;
const LUZ = `float luz=max(0.,dot(r,uL))*smoothstep(-.03,.12,dot(n,uL));`;
const TIPOS = {
  /* se abre un octavo del planeta y se ven sus capas */
  construir: { usa: { uA0: 'corteza' }, glsl: `uniform sampler2D uA0; uniform mat3 uK; uniform vec3 uS;
  vec3 tierra(vec3 n, vec3 w, float extra){ vec2 uv=uvDe(w); float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,2.6,.003); ${LUZ}
    vec3 c=rampa(h,hexa(0x1c3550),hexa(0x5d5f78),hexa(0xb9786a),hexa(0xf0ddd2)); return c*(luz*2.5+.03+extra)+hexa(0x6f9cff)*pow(1.-n.z,3.)*.35*smoothstep(-.2,.4,dot(n,uL)); }
  vec3 capa(float r, float g){ float p=.88+.12*sin(uT*1.3);
    vec3 c=r>.93?hexa(0x6a4a48)*.30:r>.74?hexa(0xc2503e)*(.34+.5*(.93-r)):r>.52?hexa(0xff7a52)*(.75+2.*(.74-r))*p:hexa(0xffb48a)*(1.6+5.*(.52-r))*p;
    float j=min(min(abs(r-.93),abs(r-.74)),abs(r-.52)); return c*(.72+.5*g)+hexa(0xffc4a8)*smoothstep(.012,.0,j)*.7; }
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){
    mat3 C=uK; vec3 D=C*vec3(0.,0.,-1.); float s=uX;
    vec4 a0=aire(q,d,uL,hexa(0x7ba4ff)*1.0,hexa(0xff8a66),.03); vec3 col=a0.rgb*(1.-k); float alfa=k;
    if(d<1.){ vec3 p=C*n; float ab=smoothstep(0.,.04,s);
      vec3 c=tierra(n,w,0.);
      if(ab>0.&&min(p.x,min(p.y,p.z))>0.){
        /* el rayo entra al hueco: primero mira si topa con el núcleo y si no, con una de las tres caras */
        vec3 o=C*vec3(q,2.); float bq=dot(o,D), R0=.34, di=bq*bq-(dot(o,o)-R0*R0); float tn=di>0.?-bq-sqrt(di):1e9;
        vec3 t=-p/D; t=mix(vec3(1e9),t,step(D,vec3(-1e-4))); t=max(t,0.); float tc=min(t.x,min(t.y,t.z)); vec3 f=p+D*tc; vec3 g;
        if(tn<1e8&&all(greaterThan(o+D*tn,vec3(-.01)))){ vec3 z=(o+D*tn)/R0; g=mix(hexa(0xffd9c4),hexa(0xffffff),max(0.,-dot(z,D)))*2.6; }
        else { float r=length(f), v=lee(uA0,vec2(atan(f.y+f.x,f.z+f.x*.5)*.9,r*1.4)).r; g=capa(r,v)*(t.y==tc?1.:t.x==tc?.80:.66); }
        float junta=smoothstep(.0,.018,min(p.x,min(p.y,p.z))); c=mix(c,mix(hexa(0xffd9c8)*1.2,g,junta),ab); }
      col=col+c*k; }
    /* la tapa: el octavo que se levanta y vuelve a su sitio */
    if(s>.002){ vec3 o=C*(vec3(q,3.)-uS); float bq=dot(o,D), di=bq*bq-(dot(o,o)-1.);
      if(di>0.){ float t0=-bq-sqrt(di); vec3 p=o+D*t0; float m=min(p.x,min(p.y,p.z)); if(m>0.){ vec3 nv=p*C; vec3 c=tierra(nv,uM*nv,.0); c=mix(hexa(0xffb79c)*1.5,c,smoothstep(0.,.022,m)); col=c; alfa=1.; } } }
    return vec4(col,alfa); }` },
  /* curvas de nivel que se prenden cuando pasa el escáner */
  probar: { usa: {}, glsl: `
  float alto(vec3 p){ p+=.34*sin(p.yzx*2.9+vec3(.3,1.7,4.1)); p+=.20*sin(p.zxy*5.3+vec3(2.2,.4,1.1)); return .5+.27*sin(p.x*2.7+1.)*cos(p.y*3.1)+.17*sin(p.z*4.6+p.x*2.)+.08*sin(p.y*9.+p.z*4.); }
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){
    float A=.94, f=uT*.55, y0=A*sin(f), sg=cos(f)>0.?1.:-1.; vec3 eje=vec3(0.,1.,0.)*uM;
    float h=alto(w), e=.012; vec3 E=este(w,uM), N=cross(n,E); vec3 We=uM*E, Wn=uM*N;
    vec3 r=normalize(n-.9*(E*(alto(w+We*e)-h)+N*(alto(w+Wn*e)-h))/e*.24); ${LUZ}
    vec3 c=rampa(h,hexa(0x03101f),hexa(0x06283c),hexa(0x0c4a5e),hexa(0x2f8f98))*(luz*1.7+.03);
    float z=h*13., g=fwidth(z), l=smoothstep(g*1.5,g*.4,abs(fract(z)-.5)), grande=step(.5,fract(floor(z)*.25+.1))*0.+step(abs(mod(floor(z),4.)-1.),.1);
    float atras=(y0-w.y)*sg, rastro=atras>0.?exp(-atras*2.4):exp(atras*26.);
    c+=hexa(0x9ff4ff)*l*(.085+rastro*(1.1+1.4*grande))*(.35+.65*n.z);
    c+=hexa(0x59d8ff)*exp(-abs(y0-w.y)*46.)*2.2;
    vec4 a0=aire(q,d,uL,hexa(0x4fd0ff)*.9,hexa(0x4a7bff),.03); c+=hexa(0x4fd0ff)*pow(1.-n.z,3.)*.5*smoothstep(-.3,.4,dot(n,uL));
    vec3 col=a0.rgb*(1.-k)+c*k; float alfa=k;
    /* el aro del escáner */
    float zz=(y0-dot(vec3(q,0.),eje))/eje.z; vec3 p=vec3(q,zz)-eje*y0; float ra=length(p), rs=sqrt(max(0.,1.-y0*y0)), fr=zz>(d<1.?n.z:-9.)?1.:0.;
    float aro=smoothstep(.016,.004,abs(ra-rs-.17))*1.6+smoothstep(rs+.17,rs+.02,ra)*step(rs,ra)*.10+smoothstep(.05,.0,abs(ra-rs-.17))*.22;
    col+=hexa(0x8feaff)*aro*fr; return vec4(col,alfa); }` },
  /* gigante de gas con anillos de carga y un escudo que responde a los golpes */
  desplegar: { usa: { uA0: 'gas' }, glsl: `uniform sampler2D uA0; const vec2 AR=vec2(1.34,2.18);
  float anillo(float r){ float x=(r-AR.x)/(AR.y-AR.x); if(x<0.||x>1.) return 0.; float s=.62+.25*sin(x*41.)+.16*sin(x*97.+1.)+.1*sin(x*211.); s*=smoothstep(0.,.05,x)*smoothstep(1.,.93,x); s*=1.-.92*smoothstep(.022,.010,abs(x-.62)); s*=mix(.45,1.,smoothstep(.10,.30,x)); return clamp(s,0.,1.); }
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){
    vec3 eje=vec3(0.,1.,0.)*uM; float g=lee(uA0,uv).r, ng=dot(n,uL), luz=max(0.,ng);
    vec3 c=rampa(g,hexa(0x3a2f72),hexa(0x9a6fa8),hexa(0xe9b9a8),hexa(0xfff1e4))*(luz*2.5+.02);
    float tl=-dot(n,eje)/dot(uL,eje); if(tl>0.){ float s=length(n+uL*tl); c*=1.-.86*anillo(s); }
    c+=hexa(0xc3b0ff)*pow(1.-n.z,3.)*.5*smoothstep(-.25,.4,ng);
    /* golpes contra el escudo */
    for(int i=0;i<2;i++){ float t=uT*.21+float(i)*.5, id=floor(t)+float(i)*17.; t=fract(t); vec3 g0=normalize(vec3(az(vec2(id,3.))*1.5-.75,az(vec2(id,9.))*1.4-.5,.62)); float an=acos(clamp(dot(n,g0),-1.,1.)), o=t*1.5;
      float onda=exp(-abs(an-o)*17.)*exp(-t*4.2); vec2 hx=vec2(dot(n,normalize(cross(g0,vec3(0.,1.,0.)))),n.y-g0.y)*15.; vec2 s=vec2(1.,1.732), aa=mod(hx,s)-s*.5, bb=mod(hx-s*.5,s)-s*.5, ce=dot(aa,aa)<dot(bb,bb)?aa:bb; ce=abs(ce); float bo=smoothstep(.06,.0,.5-max(ce.x*.5+ce.y*.866,ce.x));
      c+=hexa(0x9fe0ff)*(onda*1.0+bo*exp(-an*3.4)*exp(-t*5.)*1.6)*step(.004,t); }
    vec4 a0=aire(q,d,uL,hexa(0xb9a4ff)*.75,hexa(0xff8f80),.028);
    vec3 col=a0.rgb*(1.-k)+c*k; float alfa=k;
    /* anillos: miles de cargas dando vueltas */
    float zz=-dot(vec3(q,0.),eje)/eje.z; vec3 p=vec3(q,zz); float ra=length(p), an=anillo(ra);
    if(an>0.&&(d>1.||zz>0.)){ float b=dot(p,uL), som=b<0.?smoothstep(.93,1.06,length(p-uL*b)):1.; vec3 u=normalize(cross(eje,vec3(0.,0.,1.))), v2=cross(eje,u); float th=atan(dot(p,v2),dot(p,u));
      float fila=floor(ra*46.), v0=.16/pow(ra,1.5), ce=(th+uT*v0)*ra*24.+fila*7.3, cj=az(vec2(floor(ce),fila)); float cx=abs(fract(ce)-.5), cy=abs(fract(ra*46.)-.5), caja=smoothstep(.42,.36,cx)*smoothstep(.40,.30,cy)*step(.90,cj), fino=smoothstep(26.,64.,uR);
      vec3 ca=mix(hexa(0xd9dcf6),hexa(0xf3c6d6),smoothstep(1.4,2.1,ra))*an*(.75+.35*az(vec2(fila,1.)))+caja*fino*mix(hexa(0x9fdcff),hexa(0xffa58c),step(.96,cj))*1.7;
      float al=clamp(an*.78+caja*fino*.4,0.,1.)*k_borde(d); col=mix(col,ca*(som*1.25+.03),al); alfa=max(alfa,al*.9); }
    return vec4(col,alfa); }` },
  /* un mundo a oscuras: la red y el enjambre van como puntos de luz, encima */
  dirigir: { usa: { uA0: 'corteza' }, glsl: `uniform sampler2D uA0;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,2.2,.003); ${LUZ}
    vec3 c=rampa(h,hexa(0x060a18),hexa(0x101a38),hexa(0x26376a),hexa(0x6f86c8))*(luz*1.7+.05)+hexa(0x4d7dff)*pow(1.-n.z,2.6)*.55;
    float p=smoothstep(.02,.0,abs(fract(uv.y*18.)-.5)-.47)*0.; c+=p;
    vec4 a0=aire(q,d,vec3(uL.xy,1.),hexa(0x5b8cff)*1.0,hexa(0x5b8cff)*.6,.035); return vec4(a0.rgb*(1.-k)+c*k,k); }` },
  /* niebla, contraluz y una sola luz encendida abajo */
  destino: { usa: { uA0: 'corteza', uN: 'tierra-nubes' }, glsl: `uniform sampler2D uA0,uN; uniform vec3 uF;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,2.6,.003); ${LUZ} float ng=dot(n,uL);
    float a=lee(uA0,uv*vec2(1.,1.)+vec2(uT*.006,.0)).r, b=lee(uA0,vec2(uv.x-uT*.009+.4,1.-uv.y)).r, nn=lee(uN,uv+vec2(uT*.004,0.)).r, nie=smoothstep(.28,.85,a*.62+b*.55+nn*.3);
    float cerca=distance(w,uF), claro=exp(-cerca*cerca*9.); nie*=1.-.75*claro;
    vec3 suelo=rampa(h,hexa(0x14223f),hexa(0x33456b),hexa(0x7a6f8e),hexa(0xe6c6c4)); vec3 sol=mix(vec3(1.,.34,.22),vec3(1.,.86,.80),smoothstep(0.,.5,ng))*2.8;
    float cl=smoothstep(-.16,.62,ng); vec3 c=suelo*(luz*sol+.05); c=mix(c,hexa(0xffe3dc)*(cl*cl*sol*.70)+hexa(0x6f76c8)*(.012+.055*nie*nie),nie*.92); c+=hexa(0xffa684)*exp(-cerca*cerca*5.)*(.03+.16*nie);
    float la=.75+.25*sin(uT*2.1); c+=(hexa(0xffb08c)*exp(-cerca*cerca*70.)*1.5+hexa(0xfff0e4)*exp(-cerca*cerca*1500.)*9.)*la;
    c+=mix(hexa(0xff6a4d),hexa(0xffb7a4),smoothstep(0.,.5,ng))*pow(1.-n.z,2.2)*smoothstep(-.25,.4,ng)*1.3;
    vec4 a0=aire(q,d,uL,hexa(0xff9c88)*1.5,hexa(0xff5a48)*1.2,.055); return vec4(a0.rgb*(1.-k)+c*k,k); }` },

  /* ---------- lunas ---------- */
  /* cráteres que se llenan de agua y reverdecen alrededor */
  riego: { usa: { uA0: 'crateres' }, glsl: `uniform sampler2D uA0;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r, niv=.265+.075*sin(uT*.5); vec3 r=relieve(uA0,uv,n,w,uM,1.5,.003); float agua=smoothstep(niv+.006,niv-.006,h); r=normalize(mix(r,n,agua*.95)); ${LUZ}
    float verde=smoothstep(niv+.24,niv+.0,h)*(1.-agua); vec3 c=mix(hexa(0xb9a99c)*(.45+.8*h),mix(hexa(0x24563a),hexa(0x7fa86a),smoothstep(niv,niv+.12,h)),verde*.88);
    c=mix(c,mix(hexa(0x07304f),hexa(0x1c6f8f),smoothstep(niv-.12,niv,h)),agua)*(luz*2.6+.02); vec3 H=normalize(uL+vec3(0.,0.,1.)); c+=agua*pow(max(0.,dot(n,H)),60.)*vec3(.35,.42,.5);
    return vec4(c*k,k); }` },
  /* mar, islas y una tormenta */
  rutas: { usa: { uA0: 'corteza', uN: 'tierra-nubes' }, glsl: `uniform sampler2D uA0,uN; uniform vec3 uF;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r, t=smoothstep(.70,.72,h); vec3 r=normalize(mix(n,relieve(uA0,uv,n,w,uM,3.,.003),t)); ${LUZ}
    vec3 c=mix(mix(hexa(0x052a4a),hexa(0x1583a0),smoothstep(.45,.71,h)),mix(hexa(0xcfc0a4),hexa(0x4a6a58),smoothstep(.73,.80,h)),t)*(luz*2.4+.025);
    vec3 H=normalize(uL+vec3(0.,0.,1.)); c+=(1.-t)*(pow(max(0.,dot(n,H)),40.)*vec3(.10,.13,.15)+pow(max(0.,dot(n,H)),8.)*vec3(.03,.05,.06));
    vec3 e1=normalize(cross(uF,vec3(0.,1.,0.))), e2=cross(uF,e1); vec2 s=vec2(dot(w,e1),dot(w,e2)); float ra=length(s), an=atan(s.y,s.x), br=.5+.5*sin(an*2.+log(ra+.02)*6.5+uT*1.1);
    float to=dot(w,uF)>0.?smoothstep(.40,.06,ra)*mix(br,1.,smoothstep(.16,.05,ra))*smoothstep(.012,.035,ra):0.; to*=.7+.6*lee(uN,uv*2.).r;
    c=mix(c,vec3(1.,.97,.95)*(max(0.,dot(n,uL))*1.7+.02),clamp(to*1.25,0.,.95)); c+=hexa(0x7fd4ff)*pow(1.-n.z,3.)*.45*smoothstep(-.2,.4,dot(n,uL));
    vec4 a0=aire(q,d,uL,hexa(0x66c6ff)*.6,hexa(0x66c6ff)*.3,.03); return vec4(a0.rgb*(1.-k)+c*k,k); }` },
  /* luna clara; los cupones van como barras de luz alrededor */
  cupones: { usa: { uA0: 'crateres' }, glsl: `uniform sampler2D uA0;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,1.7,.003); ${LUZ}
    vec3 c=rampa(h,hexa(0x57506e),hexa(0x8d86a6),hexa(0xc3bdd3),hexa(0xf6f2fb))*(luz*2.3+.02); return vec4(c*k,k); }` },
  /* territorios: cada uno con su borde, y uno que toma la palabra por turno */
  contextos: { usa: { uA0: 'crateres' }, glsl: `uniform sampler2D uA0; uniform vec3 uS[9];
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,1.3,.003); ${LUZ}
    vec3 wz=normalize(w+.05*sin(w.yzx*11.)+.025*sin(w.zxy*23.)); float a=-9., b=-9.; int id=0; for(int i=0;i<9;i++){ float x=dot(wz,uS[i]); if(x>a){ b=a; a=x; id=i; } else if(x>b) b=x; }
    float bo=acos(clamp(b,-1.,1.))-acos(clamp(a,-1.,1.)), fi=float(id), tono=fract(fi*.618);
    vec3 base=rampa(tono,hexa(0x3f7fc0),hexa(0x7d74d6),hexa(0xe58f94),hexa(0x5fb8b4)); float voz=exp(-pow((fract(uT*.11-fi/9.)-.5)*9.,2.));
    vec3 c=base*(.35+.85*h)*(luz*2.3+.02); c=mix(vec3(.004,.006,.014),c,smoothstep(.015,.045,bo)); c+=base*(smoothstep(.10,.045,bo)*smoothstep(.02,.045,bo)*(.18+2.2*voz)+.28*voz)*(.3+.7*n.z);
    return vec4(c*k,k); }` },
};
TIPOS.desplegar.glsl = 'float k_borde(float d){ return 1.; }\n' + TIPOS.desplegar.glsl;

/* ---------- puntos: la red, el enjambre, las rutas y los cupones ---------- */
const nor = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const suaviza = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const aVista = (M, p) => [M[0] * p[0] + M[3] * p[1] + M[6] * p[2], M[1] * p[0] + M[4] * p[1] + M[7] * p[2], M[2] * p[0] + M[5] * p[1] + M[8] * p[2]];
const azarM = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const LUCES = (() => {
  const a = azarM(71), alAzar = () => { const z = a() * 1.7 - .85, t = a() * 6.283, r = Math.sqrt(1 - z * z); return [Math.cos(t) * r, z, Math.sin(t) * r]; };
  const nodos = Array.from({ length: 64 }, alAzar), arcos = [];
  nodos.forEach((p, i) => nodos.map((q, j) => [p[0] * q[0] + p[1] * q[1] + p[2] * q[2], j]).filter(([c, j]) => j > i && c < .96).sort((x, y) => y[0] - x[0]).slice(0, 2).forEach(([c, j]) => arcos.push({ i, j, alto: .10 + .22 * (1 - c), v: .10 + a() * .12, f: a() })));
  const curva = (A, B, alto, n) => Array.from({ length: n }, (_, k) => { const s = k / (n - 1), m = nor([A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, A[2] + (B[2] - A[2]) * s]), h = 1.004 + alto * Math.sin(Math.PI * s); return [m[0] * h, m[1] * h, m[2] * h, s]; });
  arcos.forEach(o => o.p = curva(nodos[o.i], nodos[o.j], o.alto, 34));
  const sat = Array.from({ length: 18 }, (_, i) => ({ e: nor([a() - .5, a() - .5, a() - .5]), f: a() * 6.283, v: .25 + a() * .3, r: 1.22 + a() * .22, i }));
  const orbita = (e, r, an) => { const u = nor(Math.abs(e[1]) < .9 ? [e[2], 0, -e[0]] : [1, 0, 0]), w = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]], c = Math.cos(an) * r, s = Math.sin(an) * r; return [u[0] * c + w[0] * s, u[1] * c + w[1] * s, u[2] * c + w[2] * s]; };
  const tapa = (p, r = 1) => p[2] < 0 && p[0] * p[0] + p[1] * p[1] < r;
  return {
    dirigir(t, M, pon) {
      for (const n of nodos) { const p = aVista(M, n); if (p[2] > 0) pon(p, 1.5, .75, .88, 1, .55 * Math.min(1, p[2] * 3)); }
      for (const o of arcos) { const pulso = (t * o.v + o.f) % 1.5; for (const q of o.p) { const p = aVista(M, q); if (tapa(p, .98)) continue; const x = q[3] - pulso, b = x > 0 ? Math.exp(-x * x * 900) : Math.exp(x * 9); pon(p, .75 + b * 1.1, .45 + b * .55, .65 + b * .3, 1, (.24 + b * .85) * (p[2] < 0 ? .4 : 1)); } }
      /* sueltos, cada uno por su lado; y cada tanto, en formación */
      const junta = suaviza(-.35, .35, Math.sin(t * .42)); 
      for (const s of sat) for (let j = 0; j < 11; j++) { const T = t - j * .05, A = orbita(s.e, s.r, s.f + T * s.v), B = orbita([.18, .95, .26], 1.36, s.i / 18 * 6.283 + T * .34), p = nor([A[0] + (B[0] - A[0]) * junta, A[1] + (B[1] - A[1]) * junta, A[2] + (B[2] - A[2]) * junta]), r = s.r + (1.36 - s.r) * junta; const q = [p[0] * r, p[1] * r, p[2] * r]; if (tapa(q)) continue; const f = 1 - j / 11; pon(q, 1.0 + f * f * 1.5, 1, .72 + .2 * f, .62 + .3 * f, f * f * (q[2] < 0 ? .45 : .95)); }
    },
    probar(t, M, pon) { const y0 = .94 * Math.sin(t * .55), sg = Math.cos(t * .55) > 0 ? 1 : -1;
      nodos.forEach((n, i) => { if (i % 2) return; const p = aVista(M, n); if (p[2] < .05) return; const at = (y0 - n[1]) * sg, b = at > 0 ? Math.exp(-at * 1.1) : 0; pon(p, 1 + b * 1.6, i % 10 ? .55 : 1, i % 10 ? 1 : .5, i % 10 ? .85 : .42, (.12 + b) * Math.min(1, p[2] * 4)); }); },
    destino(t, M, pon, F) { /* la nave que todavía va en camino */
      const f = aVista(M, F), ini = [-1.75, -.95, 1.1], u = (t * .055) % 1.25;
      for (let k = 0; k < 46; k++) { const s = k / 45, c = 1 - s, x = [ini[0] * c * c + 2 * c * s * -1.25 + f[0] * 1.02 * s * s, ini[1] * c * c + 2 * c * s * .35 + f[1] * 1.02 * s * s, 1.2 * c + f[2] * s]; const b = s < u ? .75 : .30; pon(x, 1.05, 1, .74, .66, b * Math.min(1, s * 6)); }
      const s = Math.min(1, u), c = 1 - s; if (u < 1.02) pon([ini[0] * c * c + 2 * c * s * -1.25 + f[0] * 1.02 * s * s, ini[1] * c * c + 2 * c * s * .35 + f[1] * 1.02 * s * s, 1], 3, 1, .93, .88, 1); },
    rutas(t, M, pon, F) { const P = [[-.62, .30, .72], [.70, -.18, .69], [.10, .78, .62], [-.35, -.70, .62]].map(nor), pares = [[0, 1], [2, 3], [0, 3]];
      pares.forEach(([i, j], n) => { const A = P[i], B = P[j]; for (let k = 0; k < 44; k++) { const s = k / 43; let q = [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, A[2] + (B[2] - A[2]) * s]; q = nor(q);
        /* si la tormenta está encima, la ruta se corre */
        const dx = [q[0] - F[0], q[1] - F[1], q[2] - F[2]], di = Math.hypot(...dx), lado = n === 1 ? 1 : -1, e = Math.exp(-di * di * 9) * .34; q = nor([q[0] + (dx[0] / (di + .05) * .5 + lado * .55 * -F[1]) * e, q[1] + (dx[1] / (di + .05) * .5 + lado * .8) * e, q[2] + dx[2] / (di + .05) * .5 * e]);
        const p = aVista(M, [q[0] * 1.01, q[1] * 1.01, q[2] * 1.01]); if (p[2] < 0) continue; const u = (t * .13 + n * .37) % 1.2, x = s - u, b = x > 0 ? Math.exp(-x * x * 1500) : Math.exp(x * 14); pon(p, 1.35 + b * 1.6, 1, .74 + b * .22, .58 + b * .38, .62 + b); } });
      for (const q of P) { const p = aVista(M, q); if (p[2] > 0) pon(p, 3.2, 1, .95, .9, 1); } },
    cupones(t, M, pon) { const n = 14; /* cupones iguales y al final el capital */
      for (let i = 0; i < n; i++) { const an = i / n * 6.283 - t * .25, h = i === n - 1 ? .82 : .27, crece = suaviza(0, 1, Math.min(1, ((t * .9 + 40 - i * .5) % (n + 6)) / 2)); const pasos = Math.max(2, Math.round(h * 62)); for (let k = 0; k <= pasos; k++) { const y = k / pasos * h * crece - h * .3, q = aVista(M, [Math.cos(an) * 1.32, y, Math.sin(an) * 1.32]); if (tapa(q)) continue; const at = q[2] < 0 ? .35 : 1; i === n - 1 ? pon(q, 4.2, 1, .52, .42, .34 * at) : pon(q, 3.6, .55, .70, 1, .30 * at); } } },
  };
})();

/* ---------- el que dibuja todos ---------- */
function astros(cv, escena) {
  const m = motorGL(cv); if (!m) return null; const { gl } = m, hechos = {}, imgs = {}, datos = new Float32Array(7 * 6000); let cerca = false;
  const pide = n => imgs[n] ??= m.imagen(`img/${n}.webp`);
  const prepara = tipo => { if (hechos[tipo]) return hechos[tipo]; const T = TIPOS[tipo], o = hechos[tipo] = { listo: false, ve: 0, tex: {} };
    Promise.all(Object.entries(T.usa).map(async ([u, n]) => { o.tex[u] = await pide(n); })).then(() => { o.dibuja = m.programa(CABEZA + T.glsl + CUERPO); o.listo = true; l.pinta(); }).catch(e => console.warn(tipo, e.message)); return o; };
  const l = lienzo(cv, p => {
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.SCISSOR_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (!cerca) return; const { cuerpos, polvo } = escena(p), tam = [p.ancho, p.alto];
    if (polvo) { const n = polvo(datos); m.puntos(datos, n, tam, p.dpr); }
    for (const c of cuerpos) {
      const o = prepara(c.tipo); if (!o.listo) continue; o.ve = QUIETO.matches ? 1 : Math.min(1, o.ve + p.dt * 1.6);
      const al = c.alfa * o.ve, L = (c.ancho || 1.5) * c.r; if (al < .004 || c.x + L < 0 || c.x - L > p.ancho || c.y + L < 0 || c.y - L > p.alto) continue;
      gl.enable(gl.SCISSOR_TEST); const x0 = Math.max(0, c.x - L), y0 = Math.max(0, p.alto - c.y - L); gl.scissor(x0 * p.dpr | 0, y0 * p.dpr | 0, Math.ceil(2 * L * p.dpr), Math.ceil(2 * L * p.dpr));
      const u = { ...o.tex, uTam: tam, uC: [c.x, c.y], uR: c.r, uT: c.t, uDpr: p.dpr, uA: al, uX: c.x0 ?? 1, uL: c.sol, uM: c.M }; if (c.F) u.uF = c.F; if (c.S) u['uS[0]'] = c.S; if (c.K) Object.assign(u, c.K);
      o.dibuja(u); gl.disable(gl.SCISSOR_TEST);
      if (LUCES[c.tipo]) { let n = 0; LUCES[c.tipo](c.t, c.M, (q, s, r, g, b, f) => { if (n >= 5990) return; datos.set([c.x + q[0] * c.r, c.y - q[1] * c.r, s * Math.max(.7, Math.min(2, c.r / 120)), r, g, b, f * al], n++ * 7); }, c.F); m.puntos(datos, n, tam, p.dpr); }
    }
  }, { tope: 2 });
  /* nada se descarga ni se compila hasta que falte poco para verlo */
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { cerca = true; o.disconnect(); l.pinta(); } }, { rootMargin: '1400px' }).observe(cv);
  return l;
}
