/* Los cinco mundos y las siete lunas. Cada uno se mueve por lo que cuenta:
   construir se abre en capas, probar se deja escanear, desplegar tiene anillos de carga,
   dirigir coordina un enjambre y el destino espera debajo de la niebla. */
const CABEZA = ESFERA + `
uniform vec2 uTam,uC; uniform float uR,uT,uDpr,uA,uX; uniform vec3 uL; uniform vec3 uP[8]; uniform mat3 uM;
vec3 rampa(float x, vec3 a, vec3 b, vec3 c, vec3 d){ return x<.33?mix(a,b,x/.33):x<.66?mix(b,c,(x-.33)/.33):mix(c,d,(x-.66)/.34); }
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
  vec3 suelo(vec3 n, vec3 w){ vec2 uv=uvDe(w); float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,2.6,.003); ${LUZ}
    return rampa(h,uP[0],uP[1],uP[2],uP[3])*(luz*2.5+.03)+uP[4]*pow(1.-n.z,3.)*.35*smoothstep(-.2,.4,dot(n,uL)); }
  vec3 capa(float r, float g){ float p=.88+.12*sin(uT*1.3);
    vec3 c=r>.93?uP[5]*.16:r>.74?uP[5]*(.34+.5*(.93-r)):r>.52?uP[6]*(.75+2.*(.74-r))*p:uP[7]*(1.6+5.*(.52-r))*p;
    float j=min(min(abs(r-.93),abs(r-.74)),abs(r-.52)); return c*(.72+.5*g)+uP[7]*smoothstep(.012,.0,j)*.7; }
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){
    mat3 C=uK; vec3 D=C*vec3(0.,0.,-1.); float s=uX;
    vec4 a0=aire(q,d,uL,uP[4],uP[6],.03); vec3 col=a0.rgb*(1.-k); float alfa=k;
    if(d<1.){ vec3 p=C*n; float ab=smoothstep(0.,.04,s); vec3 c=suelo(n,w);
      if(ab>0.&&min(p.x,min(p.y,p.z))>0.){
        /* el rayo entra al hueco: primero mira si topa con el núcleo y si no, con una de las tres caras */
        vec3 o=C*vec3(q,2.); float bq=dot(o,D), R0=.34, di=bq*bq-(dot(o,o)-R0*R0); float tn=di>0.?-bq-sqrt(di):1e9;
        vec3 t=-p/D; t=mix(vec3(1e9),t,step(D,vec3(-1e-4))); t=max(t,0.); float tc=min(t.x,min(t.y,t.z)); vec3 f=p+D*tc; vec3 g;
        if(tn<1e8&&all(greaterThan(o+D*tn,vec3(-.01)))){ vec3 z=(o+D*tn)/R0; g=mix(uP[7],vec3(1.),max(0.,-dot(z,D)))*2.6; }
        else { float r=length(f), v=lee(uA0,vec2(atan(f.y+f.x,f.z+f.x*.5)*.9,r*1.4)).r; g=capa(r,v)*(t.y==tc?1.:t.x==tc?.80:.66); }
        float junta=smoothstep(.0,.018,min(p.x,min(p.y,p.z))); c=mix(c,mix(uP[7]*1.2,g,junta),ab); }
      col=col+c*k; }
    /* la tapa: el octavo que se levanta y vuelve a su sitio */
    if(s>.002){ vec3 o=C*(vec3(q,3.)-uS); float bq=dot(o,D), di=bq*bq-(dot(o,o)-1.);
      if(di>0.){ float t0=-bq-sqrt(di); vec3 p=o+D*t0; float m=min(p.x,min(p.y,p.z)); if(m>0.){ vec3 nv=p*C; col=mix(uP[7]*1.5,suelo(nv,uM*nv),smoothstep(0.,.022,m)); alfa=1.; } } }
    return vec4(col,alfa); }` },
  /* curvas de nivel que se prenden cuando pasa el escáner */
  probar: { usa: {}, glsl: `
  float alto(vec3 p){ p+=.34*sin(p.yzx*2.9+vec3(.3,1.7,4.1)); p+=.20*sin(p.zxy*5.3+vec3(2.2,.4,1.1)); return .5+.27*sin(p.x*2.7+1.)*cos(p.y*3.1)+.17*sin(p.z*4.6+p.x*2.)+.08*sin(p.y*9.+p.z*4.); }
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){
    float A=.94, f=uT*.55, y0=A*sin(f), sg=cos(f)>0.?1.:-1.; vec3 eje=vec3(0.,1.,0.)*uM;
    float h=alto(w), e=.012; vec3 E=este(w,uM), N=cross(n,E); vec3 We=uM*E, Wn=uM*N;
    vec3 r=normalize(n-.9*(E*(alto(w+We*e)-h)+N*(alto(w+Wn*e)-h))/e*.24); ${LUZ}
    vec3 c=rampa(h,uP[0],uP[1],uP[2],uP[3])*(luz*1.7+.03);
    float z=h*13., g=fwidth(z), l=smoothstep(g*1.5,g*.4,abs(fract(z)-.5)), grande=step(abs(mod(floor(z),4.)-1.),.1);
    float atras=(y0-w.y)*sg, rastro=atras>0.?exp(-atras*2.4):exp(atras*26.);
    c+=uP[4]*l*(.085+rastro*(1.1+1.4*grande))*(.35+.65*n.z)+uP[5]*exp(-abs(y0-w.y)*46.)*2.2;
    vec4 a0=aire(q,d,uL,uP[6]*.9,uP[7],.03); c+=uP[6]*pow(1.-n.z,3.)*.5*smoothstep(-.3,.4,dot(n,uL));
    vec3 col=a0.rgb*(1.-k)+c*k; float alfa=k;
    float zz=(y0-dot(vec3(q,0.),eje))/eje.z; vec3 p=vec3(q,zz)-eje*y0; float ra=length(p), rs=sqrt(max(0.,1.-y0*y0)), fr=zz>(d<1.?n.z:-9.)?1.:0.;
    float aro=smoothstep(.016,.004,abs(ra-rs-.17))*1.6+smoothstep(rs+.17,rs+.02,ra)*step(rs,ra)*.10+smoothstep(.05,.0,abs(ra-rs-.17))*.22;
    col+=uP[5]*aro*fr*1.2; return vec4(col,alfa); }` },
  /* gigante de gas con anillos de carga y un escudo que responde a los golpes */
  desplegar: { usa: { uA0: 'gas' }, glsl: `uniform sampler2D uA0; const vec2 AR=vec2(1.34,2.18);
  float anillo(float r){ float x=(r-AR.x)/(AR.y-AR.x); if(x<0.||x>1.) return 0.; float s=.62+.25*sin(x*41.)+.16*sin(x*97.+1.)+.1*sin(x*211.); s*=smoothstep(0.,.05,x)*smoothstep(1.,.93,x); s*=1.-.92*smoothstep(.022,.010,abs(x-.62)); s*=mix(.45,1.,smoothstep(.10,.30,x)); return clamp(s,0.,1.); }
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){
    vec3 eje=vec3(0.,1.,0.)*uM; float g=lee(uA0,uv).r, ng=dot(n,uL), luz=max(0.,ng);
    vec3 c=rampa(g,uP[0],uP[1],uP[2],uP[3])*(luz*2.5+.02);
    float tl=-dot(n,eje)/dot(uL,eje); if(tl>0.){ float s=length(n+uL*tl); c*=1.-.86*anillo(s); }
    c+=uP[4]*pow(1.-n.z,3.)*.5*smoothstep(-.25,.4,ng);
    for(int i=0;i<2;i++){ float t=uT*.21+float(i)*.5, id=floor(t)+float(i)*17.; t=fract(t); vec3 g0=normalize(vec3(az(vec2(id,3.))*1.5-.75,az(vec2(id,9.))*1.4-.5,.62)); float an=acos(clamp(dot(n,g0),-1.,1.)), o=t*1.5;
      float onda=exp(-abs(an-o)*17.)*exp(-t*4.2); vec2 hx=vec2(dot(n,normalize(cross(g0,vec3(0.,1.,0.)))),n.y-g0.y)*15.; vec2 s=vec2(1.,1.732), aa=mod(hx,s)-s*.5, bb=mod(hx-s*.5,s)-s*.5, ce=dot(aa,aa)<dot(bb,bb)?aa:bb; ce=abs(ce); float bo=smoothstep(.06,.0,.5-max(ce.x*.5+ce.y*.866,ce.x));
      c+=uP[7]*(onda*1.0+bo*exp(-an*3.4)*exp(-t*5.)*1.6)*step(.004,t); }
    vec4 a0=aire(q,d,uL,uP[4]*.75,uP[4]*.4,.028);
    vec3 col=a0.rgb*(1.-k)+c*k; float alfa=k;
    float zz=-dot(vec3(q,0.),eje)/eje.z; vec3 p=vec3(q,zz); float ra=length(p), an=anillo(ra);
    if(an>0.&&(d>1.||zz>0.)){ float b=dot(p,uL), som=b<0.?smoothstep(.93,1.06,length(p-uL*b)):1.; vec3 u=normalize(cross(eje,vec3(0.,0.,1.))), v2=cross(eje,u); float th=atan(dot(p,v2),dot(p,u));
      float fila=floor(ra*46.), v0=.16/pow(ra,1.5), ce=(th+uT*v0)*ra*24.+fila*7.3, cj=az(vec2(floor(ce),fila)); float cx=abs(fract(ce)-.5), cy=abs(fract(ra*46.)-.5), caja=smoothstep(.42,.36,cx)*smoothstep(.40,.30,cy)*step(.90,cj), fino=smoothstep(26.,64.,uR);
      vec3 ca=mix(uP[5],uP[6],smoothstep(1.4,2.1,ra))*an*(.75+.35*az(vec2(fila,1.)))+caja*fino*uP[7]*1.7;
      float al=clamp(an*.78+caja*fino*.4,0.,1.); col=mix(col,ca*(som*1.25+.03),al); alfa=max(alfa,al*.9); }
    return vec4(col,alfa); }` },
  /* un mundo a oscuras: la red y el enjambre van como puntos de luz, encima */
  dirigir: { usa: { uA0: 'corteza' }, glsl: `uniform sampler2D uA0;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,2.2,.003); ${LUZ}
    vec3 c=rampa(h,uP[0],uP[1],uP[2],uP[3])*(luz*1.7+.05)+uP[4]*pow(1.-n.z,2.6)*.5;
    vec4 a0=aire(q,d,vec3(uL.xy,1.),uP[4],uP[4]*.6,.035); return vec4(a0.rgb*(1.-k)+c*k,k); }` },
  /* niebla, contraluz y una sola luz encendida abajo */
  destino: { usa: { uA0: 'corteza', uN: 'tierra-nubes' }, glsl: `uniform sampler2D uA0,uN; uniform vec3 uF;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,2.6,.003); ${LUZ} float ng=dot(n,uL);
    float a=lee(uA0,uv+vec2(uT*.006,.0)).r, b=lee(uA0,vec2(uv.x-uT*.009+.4,1.-uv.y)).r, nn=lee(uN,uv+vec2(uT*.004,0.)).r, nie=smoothstep(.28,.85,a*.62+b*.55+nn*.3);
    float cerca=distance(w,uF), claro=exp(-cerca*cerca*9.); nie*=1.-.75*claro;
    vec3 sol=mix(uP[5],mix(uP[4],vec3(1.),.5),smoothstep(0.,.5,ng))*2.8; float cl=smoothstep(-.16,.62,ng);
    vec3 c=rampa(h,uP[0],uP[1],uP[2],uP[3])*(luz*sol+.05); c=mix(c,uP[4]*(cl*cl*sol*.70)+uP[7]*(.012+.055*nie*nie),nie*.92); c+=uP[6]*exp(-cerca*cerca*5.)*(.03+.16*nie);
    float la=.75+.25*sin(uT*2.1); c+=(uP[6]*exp(-cerca*cerca*70.)*1.5+mix(uP[6],vec3(1.),.7)*exp(-cerca*cerca*1500.)*9.)*la;
    c+=mix(uP[5],uP[4],smoothstep(0.,.5,ng)*.6)*pow(1.-n.z,2.2)*smoothstep(-.25,.4,ng)*1.3;
    vec4 a0=aire(q,d,uL,uP[5]*1.7,uP[5]*1.2,.055); return vec4(a0.rgb*(1.-k)+c*k,k); }` },

  /* ---------- lunas: una por proyecto ---------- */
  /* Tara: cráteres que se llenan de agua y reverdecen alrededor */
  riego: { usa: { uA0: 'crateres' }, glsl: `uniform sampler2D uA0;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r, niv=.265+.075*sin(uT*.5); vec3 r=relieve(uA0,uv,n,w,uM,1.5,.003); float agua=smoothstep(niv+.006,niv-.006,h); r=normalize(mix(r,n,agua*.95)); ${LUZ}
    float verde=smoothstep(niv+.24,niv,h)*(1.-agua); vec3 c=mix(uP[0]*(.45+.8*h),mix(uP[1],uP[2],smoothstep(niv,niv+.12,h)),verde*.88);
    c=mix(c,mix(uP[3],uP[4],smoothstep(niv-.12,niv,h)),agua)*(luz*2.6+.02); vec3 H=normalize(uL+vec3(0.,0.,1.)); c+=agua*pow(max(0.,dot(n,H)),60.)*vec3(.35,.42,.5);
    return vec4(c*k,k); }` },
  /* Atajo: islas unidas por rutas de luz */
  rutas: { usa: { uA0: 'corteza' }, glsl: `uniform sampler2D uA0;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r, t=smoothstep(.70,.72,h); vec3 r=normalize(mix(n,relieve(uA0,uv,n,w,uM,3.,.003),t)); ${LUZ}
    vec3 c=mix(mix(uP[0],uP[1],smoothstep(.45,.71,h)),mix(uP[2],uP[3],smoothstep(.73,.80,h)),t)*(luz*2.4+.025);
    vec3 H=normalize(uL+vec3(0.,0.,1.)); c+=(1.-t)*(pow(max(0.,dot(n,H)),40.)*vec3(.10,.13,.15)+pow(max(0.,dot(n,H)),8.)*vec3(.03,.05,.06));
    c+=uP[4]*pow(1.-n.z,3.)*.45*smoothstep(-.2,.4,dot(n,uL)); vec4 a0=aire(q,d,uL,uP[4]*.6,uP[4]*.3,.03); return vec4(a0.rgb*(1.-k)+c*k,k); }` },
  /* Dominó: las cuotas van como barras de luz alrededor */
  cupones: { usa: { uA0: 'crateres' }, glsl: `uniform sampler2D uA0;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,1.7,.003); ${LUZ}
    return vec4(rampa(h,uP[0],uP[1],uP[2],uP[3])*(luz*2.3+.02)*k,k); }` },
  /* Testigo: luna a oscuras; la luz sube por el árbol, en puntos */
  sello: { usa: { uA0: 'crateres' }, glsl: `uniform sampler2D uA0;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,1.7,.003); ${LUZ}
    float polo=exp(-pow(distance(w,vec3(0.,1.,0.))*2.2,2.)); vec3 c=rampa(h,uP[0],uP[1],uP[2],uP[3])*(luz*1.15+.03)+uP[4]*(polo*.26+pow(1.-n.z,3.4)*.16);
    vec4 a0=aire(q,d,vec3(uL.xy,.8),uP[4]*.22,uP[4]*.1,.025); return vec4(a0.rgb*(1.-k)+c*k,k); }` },
  /* Cimiento: bloques que se ponen de abajo hacia arriba */
  obra: { usa: { uA0: 'crateres' }, glsl: `uniform sampler2D uA0;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float y=asin(clamp(w.y,-1.,1.))/PI+.5, fil=floor(y*9.), fy=fract(y*9.), num=max(3.,floor(18.*sqrt(max(.05,1.-w.y*w.y)))), x=(uv.x+fil*.37)*num, cx=floor(x), fx=fract(x);
    float orden=fil+.92*az(vec2(mod(cx,num),fil+3.)), av=mod(uT*.55+7.,13.), puesto=smoothstep(orden,orden+.35,av)*(1.-smoothstep(11.6,12.8,av));
    vec2 b=min(vec2(fx,fy),1.-vec2(fx,fy))*vec2(1./num*18.*.36,1.)*1.0; float junta=smoothstep(.02,.055,min(b.x*2.4,b.y)), bisel=smoothstep(.05,.16,min(b.x*2.4,b.y));
    vec3 E=este(w,uM), N=cross(n,E); vec3 r=normalize(relieve(uA0,uv,n,w,uM,.5,.003)+(1.-bisel)*(E*(fx<.5?-1.:1.)*step(b.x*2.4,b.y)+N*(fy<.5?-1.:1.)*step(b.y,b.x*2.4))*.55*puesto); ${LUZ}
    vec3 pieza=rampa(fil/9.,uP[1],uP[2],uP[3],uP[4])*(.86+.28*az(vec2(cx,fil)))*(luz*2.2+.03);
    vec3 plano=uP[0]*(luz*.9+.05)+uP[5]*(1.-junta)*.16*(.3+n.z); float nuevo=puesto*(1.-smoothstep(orden+.35,orden+1.6,av));
    vec3 c=mix(plano,pieza*junta+uP[0]*.05*(1.-junta),puesto)+uP[5]*nuevo*junta*.35;
    return vec4(c*k,k); }` },
  /* Un disco más: los discos entran uno por uno en la barra */
  discos: { usa: { uA0: 'crateres' }, glsl: `uniform sampler2D uA0;
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,1.6,.003); ${LUZ} vec3 eje=vec3(0.,1.,0.)*uM;
    vec3 c=rampa(h,uP[0],uP[1],uP[2],uP[3])*(luz*2.3+.02); vec3 col=c*k; float alfa=k, zmax=d<1.?n.z:-9.;
    float t=mod(uT*.42,6.6);
    for(int i=0;i<4;i++){ float fi=float(i), y0=-.42+fi*.28, en=smoothstep(fi,fi+.8,t)*(1.-smoothstep(5.7,6.4,t)); if(en<.004) continue; float y=y0+(1.-en)*.62, R=1.46-.09*abs(fi-1.5), gr=.055, e=1.6/uR;
      /* cada disco: su cara de arriba y su canto */
      vec3 pc=uP[4+i]; float lum=max(0.,dot(eje,uL));
      float z1=(y+gr-dot(vec3(q,0.),eje))/eje.z; vec3 p1=vec3(q,z1)-eje*(y+gr); float ra=length(p1); float ri=sqrt(max(0.,1.-y*y))*.995; if(abs(y)>1.) ri=.12;
      vec3 ql=vec3(q,0.)-eje*dot(vec3(q,0.),eje), dz=vec3(0.,0.,1.)-eje*eje.z; float A=dot(dz,dz), B=dot(ql,dz), C2=dot(ql,ql)-R*R, di=B*B-A*C2;
      if(di>0.){ float z2=(-B+sqrt(di))/A; vec3 p2=vec3(q,z2); float al=dot(p2,eje)-y; float m2=smoothstep(gr+e*.5,gr-e*.5,abs(al)); if(m2>0.&&z2>zmax){ vec3 nn=normalize(p2-eje*dot(p2,eje)); float l2=max(0.,dot(nn,uL)); col=mix(col,pc*(l2*1.9+.10)*(1.-.35*smoothstep(gr*.5,gr,abs(al))),en*m2); alfa=max(alfa,en*m2); if(m2>.5) zmax=z2; } }
      float m1=smoothstep(R+e*.5,R-e*.5,ra)*smoothstep(ri-e*.5,ri+e*.5,ra); if(m1>0.&&z1>zmax){ float an=.75+.25*smoothstep(.0,.05,abs(fract((ra-ri)*7.)-.5)-.06); float s=dot(p1,uL), som=s<0.?smoothstep(.9,1.05,length(p1+eje*y-uL*dot(p1+eje*y,uL))):1.; col=mix(col,pc*(lum*1.5*som+.12)*an*(1.-.5*smoothstep(ri+.10,ri,ra)),en*m1); alfa=max(alfa,en*m1); if(m1>.5) zmax=z1; } }
    return vec4(col,alfa); }` },
  /* territorios: cada uno con su borde, y uno que toma la palabra por turno */
  contextos: { usa: { uA0: 'crateres' }, glsl: `uniform sampler2D uA0; uniform vec3 uS[9];
  vec4 mundo(vec2 q, float d, float k, vec3 n, vec3 w, vec2 uv){ float h=lee(uA0,uv).r; vec3 r=relieve(uA0,uv,n,w,uM,1.3,.003); ${LUZ}
    vec3 wz=normalize(w+.05*sin(w.yzx*11.)+.025*sin(w.zxy*23.)); float a=-9., b=-9.; int id=0; for(int i=0;i<9;i++){ float x=dot(wz,uS[i]); if(x>a){ b=a; a=x; id=i; } else if(x>b) b=x; }
    float bo=acos(clamp(b,-1.,1.))-acos(clamp(a,-1.,1.)), fi=float(id);
    vec3 base=uP[int(mod(fi*3.+floor(fi/4.),4.))]; float voz=exp(-pow((fract(uT*.11-fi/9.)-.5)*9.,2.));
    vec3 c=base*(.35+.85*h)*(luz*2.3+.02); c=mix(vec3(.004,.006,.014),c,smoothstep(.015,.045,bo)); c+=base*(smoothstep(.10,.045,bo)*smoothstep(.02,.045,bo)*(.18+2.2*voz)+.28*voz)*(.3+.7*n.z);
    return vec4(c*k,k); }` },
};

/* ---------- colores: ocho por astro, en cuatro familias ---------- */
const COLORES = {
  /* como nacieron */
  A: { construir: '1c3550 5d5f78 b9786a f0ddd2 7ba4ff c2503e ff7a52 ffb48a', probar: '03101f 06283c 0c4a5e 2f8f98 9ff4ff 7fe4ff 4fd0ff 4a7bff', desplegar: '3a2f72 9a6fa8 e9b9a8 fff1e4 b9a4ff d9dcf6 f3c6d6 9fe0ff', dirigir: '060a18 101a38 26376a 6f86c8 5b8cff 73a6ff ffd0b0', destino: '14223f 33456b 7a6f8e e6c6c4 ffe3dc ff6a4d ffb08c 6f76c8',
    riego: 'b9a99c 24563a 7fa86a 07304f 1c6f8f', rutas: '052a4a 1583a0 cfc0a4 4a6a58 66c6ff ffd0a8', cupones: '57506e 8d86a6 c3bdd3 f6f2fb 8cb2ff ff8468', sello: '07130f 12302a 2b5a50 86b8a6 a8ffd8 ff6a5a', obra: '1a2038 3f6fb0 7fa0d8 e6b7a4 ffe6da ffd9c8', discos: '2a2a34 55545f 8f8a92 d8d2d4 ff6a5a 5a8cff ffd9c8 8fe0c8', contextos: '3f7fc0 7d74d6 e58f94 5fb8b4' },
  /* solo las dos luces de la página: azul hielo y coral */
  B: { construir: '0e1836 23356b 7f9be0 eaf2ff 7ba4ff 8a2a34 ff6a58 ffc2b0', probar: '050a1c 0c1a42 1d3a80 7ea6f0 cfe4ff ff8f7c 6f9cff ff7a68', desplegar: '101b44 2c4690 a9c0f5 ffffff 8fb0ff cfdcff ff9a88 ffb4a6', dirigir: '04071a 0b1538 1c3370 5a80d8 5b8cff 9cc2ff ff8a76', destino: '0a1230 223061 5468a8 ffc9bc ffe0d8 ff5f4c ffd0c0 4a62c0',
    riego: 'c3d0f2 2c50b0 9cc2ff 0a1638 2c5ad0', rutas: '060d2a 1b3c8c ff9a88 ffd9d0 7ba4ff ffffff', cupones: '1a2450 43589c 9fb4ea f2f6ff 9cc2ff ff7a68', sello: '060a1e 101c48 2a4488 8fb0f0 cfe4ff ff6a58', obra: '0c1434 1f3c8c 4f7ce0 ff9a88 ffe0d8 cfe0ff', discos: '141c3c 2f3f74 6f88c8 e0eaff ff7a68 5b8cff e8f0ff ffb4a6', contextos: '2f56b8 8fb0ff ff8f7c dbe6ff' },
  /* magenta, violeta y cian, como una nebulosa */
  C: { construir: '1b1040 5a2a8c d0508c ffc4d8 b070ff 7a1f8c ff4f8c ffb8d0', probar: '060a2a 1c1a66 5a2fb0 ff7ac0 7af0ff ff8ae0 9a7aff ff5aa8', desplegar: '2a1060 8a3ab0 ff7aa8 ffe0ec d08aff 9adfff ff9ad0 7af0ff', dirigir: '0a0620 24104c 5a2a9c c07af0 a060ff 7af0ff ff9ad0', destino: '140a34 3a1f70 8a3f98 ffb0c8 ffd8e8 ff3f8c ffb8e0 7a4fd0',
    riego: 'cdb8e8 1f5a6a 4fd0c0 2a1060 8a5aff', rutas: '10063a 4a2fb0 ff9ac8 2fa8a8 9a8aff ffe0f4', cupones: '3a1f66 8a4fb0 e08ac8 ffe6f4 7af0ff ff5aa0', sello: '080a24 1a1f5c 4a3fa8 a890ff 7affe0 ff4f7a', obra: '140c34 3f2fa8 9a4fd0 ff6fa8 ffd0e0 9af0ff', discos: '1c1238 4a2f78 9a6fc0 f0dcff ff5a98 7a5aff 5ae0e0 ffb8dc', contextos: '5a4fe0 c05ad8 ff6f9c 4fc8d0' },
  /* roca, óxido, arena y musgo, como fotos de una sonda */
  D: { construir: '2c2a2a 6a4a3c b07a58 e0cbb4 9fb8d0 7a2a18 e0562a ffb890', probar: '16201f 2e4640 6a8a78 c8d4bc e8f4e0 ffd8c0 a8c8c0 7090a0', desplegar: '6a5040 a88468 d8bc9c f4e8d8 d8c8b8 c8beb0 9a8c80 f4f0e8', dirigir: '0e1014 22262e 4a5058 9aa0a8 8aa8c8 ffd8b0 ffe8d0', destino: '2a2420 5a4a40 8f7460 d8bca0 f4dcc8 d86a3c ffd0a0 5a5450',
    riego: 'a89888 3a4a2c 7f8c58 22343c 5a7c84', rutas: '0e2a38 3c7480 d0bc94 6a7448 90b8d0 fff0dc', cupones: '4a4846 7c7874 b0aaa4 e8e2da d8e4ec e0744a', sello: '141a14 2c3a2c 566a50 a4b090 e4f4c8 f0603a', obra: '22201e 5a4434 94704e c0a07c ecdcc4 fff0dc', discos: '2a2a2a 505050 888684 d4d0ca a03828 3c5a78 c8c0b0 4a6848', contextos: '6a7c8c a08468 c0a890 6c7c5c' },
};
/* cuál usa cada astro */
const ELEGIDA = { todos: 'A' };
const guardados = {};
function color(tipo, familia = ELEGIDA[tipo] || ELEGIDA.todos) {
  return guardados[familia + tipo] ??= (() => { const c = COLORES[familia][tipo].split(' ').map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)); while (c.length < 8) c.push([1, 1, 1]);
    return { vivo: c, uP: new Float32Array(c.flat().map(x => x ** 2.2)) }; })();
}

/* ---------- puntos: la red, el enjambre, las rutas y los cupones ---------- */
const nor = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const suaviza = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const aVista = (M, p) => [M[0] * p[0] + M[3] * p[1] + M[6] * p[2], M[1] * p[0] + M[4] * p[1] + M[7] * p[2], M[2] * p[0] + M[5] * p[1] + M[8] * p[2]];
const clarea = (c, k) => [c[0] + (1 - c[0]) * k, c[1] + (1 - c[1]) * k, c[2] + (1 - c[2]) * k];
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
    dirigir(t, M, pon, F, C) { const [, , , , , red, nave] = C;
      for (const n of nodos) { const p = aVista(M, n); if (p[2] > 0) pon(p, 1.5, ...clarea(red, .4), .55 * Math.min(1, p[2] * 3)); }
      for (const o of arcos) { const pulso = (t * o.v + o.f) % 1.5; for (const q of o.p) { const p = aVista(M, q); if (tapa(p, .98)) continue; const x = q[3] - pulso, b = x > 0 ? Math.exp(-x * x * 900) : Math.exp(x * 9); pon(p, .75 + b * 1.1, ...clarea(red, b * .7), (.24 + b * .85) * (p[2] < 0 ? .4 : 1)); } }
      /* sueltos, cada uno por su lado; y cada tanto, en formación */
      const junta = suaviza(-.35, .35, Math.sin(t * .42)); 
      for (const s of sat) for (let j = 0; j < 11; j++) { const T = t - j * .05, A = orbita(s.e, s.r, s.f + T * s.v), B = orbita([.18, .95, .26], 1.36, s.i / 18 * 6.283 + T * .34), p = nor([A[0] + (B[0] - A[0]) * junta, A[1] + (B[1] - A[1]) * junta, A[2] + (B[2] - A[2]) * junta]), r = s.r + (1.36 - s.r) * junta; const q = [p[0] * r, p[1] * r, p[2] * r]; if (tapa(q)) continue; const f = 1 - j / 11; pon(q, 1.0 + f * f * 1.5, ...clarea(nave, f * .45), f * f * (q[2] < 0 ? .45 : .95)); }
    },
    probar(t, M, pon, F, C) { const y0 = .94 * Math.sin(t * .55), sg = Math.cos(t * .55) > 0 ? 1 : -1;
      nodos.forEach((n, i) => { if (i % 2) return; const p = aVista(M, n); if (p[2] < .05) return; const at = (y0 - n[1]) * sg, b = at > 0 ? Math.exp(-at * 1.1) : 0; pon(p, 1 + b * 1.6, ...C[i % 10 ? 4 : 7], (.12 + b) * Math.min(1, p[2] * 4)); }); },
    destino(t, M, pon, F, C) { /* la nave que todavía va en camino */
      const f = aVista(M, F), ini = [-1.75, -.95, 1.1], u = (t * .055) % 1.25;
      for (let k = 0; k < 46; k++) { const s = k / 45, c = 1 - s, x = [ini[0] * c * c + 2 * c * s * -1.25 + f[0] * 1.02 * s * s, ini[1] * c * c + 2 * c * s * .35 + f[1] * 1.02 * s * s, 1.2 * c + f[2] * s]; const b = s < u ? .75 : .30; pon(x, 1.05, ...C[6], b * Math.min(1, s * 6)); }
      const s = Math.min(1, u), c = 1 - s; if (u < 1.02) pon([ini[0] * c * c + 2 * c * s * -1.25 + f[0] * 1.02 * s * s, ini[1] * c * c + 2 * c * s * .35 + f[1] * 1.02 * s * s, 1], 3, ...clarea(C[6], .7), 1); },
    rutas(t, M, pon, F, C) { /* de tus juegos a uno nuevo: el camino que se prende cambia cada tanto */
      const P = [[-.62, .30, .72], [.70, -.18, .69], [.10, .78, .62], [-.35, -.70, .62], [.05, .10, .99], [.55, .50, .67], [-.80, -.25, .55]].map(nor), L = [[0, 4], [4, 1], [2, 4], [2, 5], [5, 1], [3, 4], [6, 3], [0, 6], [0, 2]], caminos = [[0, 1], [7, 6, 5, 1], [8, 3, 4]], cual = caminos[Math.floor(t / 5) % 3], av = (t % 5) / 3.2 * cual.length;
      L.forEach(([i, j], n) => { const A = P[i], B = P[j], en = cual.indexOf(n);
        for (let k = 0; k < 34; k++) { const s = k / 33, m = nor([A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s, A[2] + (B[2] - A[2]) * s]), h = 1.01 + .05 * Math.sin(Math.PI * s), p = aVista(M, [m[0] * h, m[1] * h, m[2] * h]); if (p[2] < 0) continue;
          const b = en >= 0 ? suaviza(0, .06, av - en - s) * (1 - suaviza(4.3, 5, t % 5)) : 0; pon(p, 1.25 + b * 1.5, ...clarea(C[5], b * .5), .42 + b * .58); } });
      for (const q of P) { const p = aVista(M, q); if (p[2] > 0) pon(p, 3, ...clarea(C[5], .6), 1); } },
    /* el árbol que comprueba el historial: la luz sube de las hojas hasta la raíz; si una hoja falla, se ve por dónde */
    sello(t, M, pon, F, C) { const vuelta = t % 9, falla = vuelta > 4.4 && vuelta < 8.2, mala = [5, 18, 11, 26][Math.floor(t / 9) % 4], sube = vuelta / 3.4 * 5;
      for (let n = 0; n < 5; n++) { const hojas = 32 >> n, y0 = -46 + n * 26, y1 = n === 4 ? 89.9 : y0 + 26;
        for (let i = 0; i < hojas; i++) { const a0 = (i + .5) / hojas * 6.283, a1 = ((i >> 1) + .5) / (hojas / 2) * 6.283, enFalla = falla && (mala >> n) === i;
          for (let k = 0; k < 13; k++) { const s = k / 12, la = (y0 + (y1 - y0) * s) * Math.PI / 180, an = a0 + (n === 4 ? 0 : (a1 - a0) * suaviza(.25, 1, s)), c = Math.cos(la) * 1.01, p = aVista(M, [Math.sin(an) * c, Math.sin(la) * 1.01, Math.cos(an) * c]); if (p[2] < 0) continue;
            const x = sube - n - s, pulso = x > 0 ? Math.exp(-x * 1.1) : 0, roja = enFalla ? suaviza(0, 1, (vuelta - 4.4) * 3 - n - s) * (1 - suaviza(7.4, 8.2, vuelta)) : 0; const col = roja > .3 ? C[5] : clarea(C[4], pulso * .5); pon(p, 1.25 + pulso * 1.1 + roja * 1.5 + (k ? 0 : 1.1), ...col, Math.min(1, .46 + pulso * .7 + roja) * Math.min(1, p[2] * 5)); } } }
      const r = aVista(M, [0, 1.02, 0]); if (r[2] > 0) pon(r, 5, ...(falla && vuelta > 6 ? C[5] : clarea(C[4], .6)), 1); },
    cupones(t, M, pon, F, C) { const n = 14; /* cupones iguales y al final el capital */
      for (let i = 0; i < n; i++) { const an = i / n * 6.283 - t * .25, h = i === n - 1 ? .82 : .27, crece = suaviza(0, 1, Math.min(1, ((t * .9 + 40 - i * .5) % (n + 6)) / 2)); const pasos = Math.max(2, Math.round(h * 62)); for (let k = 0; k <= pasos; k++) { const y = k / pasos * h * crece - h * .3, q = aVista(M, [Math.cos(an) * 1.32, y, Math.sin(an) * 1.32]); if (tapa(q)) continue; const at = q[2] < 0 ? .35 : 1; i === n - 1 ? pon(q, 4.2, ...C[5], .34 * at) : pon(q, 3.6, ...C[4], .30 * at); } } },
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
      const o = prepara(c.tipo); if (!o.listo) continue; o.ve = fijo() ? 1 : Math.min(1, o.ve + p.dt * 1.6);
      const al = c.alfa * o.ve, L = (c.ancho || 1.5) * c.r; if (al < .004 || c.x + L < 0 || c.x - L > p.ancho || c.y + L < 0 || c.y - L > p.alto) continue;
      gl.enable(gl.SCISSOR_TEST); const x0 = Math.max(0, c.x - L), y0 = Math.max(0, p.alto - c.y - L); gl.scissor(x0 * p.dpr | 0, y0 * p.dpr | 0, Math.ceil(2 * L * p.dpr), Math.ceil(2 * L * p.dpr));
      const P = c.P || color(c.tipo), u = { ...o.tex, 'uP[0]': P.uP, uTam: tam, uC: [c.x, c.y], uR: c.r, uT: c.t, uDpr: p.dpr, uA: al, uX: c.x0 ?? 1, uL: c.sol, uM: c.M }; if (c.F) u.uF = c.F; if (c.S) u['uS[0]'] = c.S; if (c.K) Object.assign(u, c.K);
      o.dibuja(u); gl.disable(gl.SCISSOR_TEST);
      if (LUCES[c.tipo]) { let n = 0; LUCES[c.tipo](c.t, c.M, (q, s, r, g, b, f) => { if (n >= 5990) return; datos.set([c.x + q[0] * c.r, c.y - q[1] * c.r, s * Math.max(.7, Math.min(2, c.r / 120)), r, g, b, f * al], n++ * 7); }, c.F, P.vivo); m.puntos(datos, n, tam, p.dpr); }
    }
  }, { tope: 2, luz: true });
  /* nada se descarga ni se compila hasta que falte poco para verlo */
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { cerca = true; o.disconnect(); l.pinta(); } }, { rootMargin: CALMA.si ? '300px' : '1400px' }).observe(cv);
  return l;
}
