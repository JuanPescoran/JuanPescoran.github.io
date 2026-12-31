// Las notas viven en notas.json y lo de cada hora en vivo.json. Este archivo solo las dibuja.
let N=[],V={kev:[],nuevo:[]};
const nvd=c=>"https://nvd.nist.gov/vuln/detail/"+c;
const SAY=[["Guillermo Rauch","CEO, Vercel","Each grain of sand is a merged PR.","https://x.com/rauchg/status/2138451554386813098","Cada grano de arena es un PR aceptado."],["Peter Yang","","I think most people prefer an AI with good enough intelligence and an amazing personality.","https://x.com/petergyang/status/2138443332359700723","La mayoría prefiere una IA lo bastante inteligente y con gran personalidad."]];
// Comentarios de lectores: giscus, sobre las discusiones del repositorio. Sin categoría no se muestran.
// Al volver de iniciar sesión, giscus pierde el #: se vuelve a la nota que se estaba leyendo.
const paso={guarda:h=>{try{sessionStorage.setItem("dn",h)}catch(e){}},lee:()=>{try{return sessionStorage.getItem("dn")||""}catch(e){return""}}};
if(/[?&]giscus=/.test(location.search)&&!location.hash&&paso.lee())history.replaceState(null,"",location.pathname+location.search+paso.lee());
const GC={repo:"JuanPescoran/JuanPescoran.github.io",id:"R_kgDOWoGGwA",cat:"Announcements",catId:"DIC_kwDOWoGGwM4DO4Kr"};

const ALL=["seguridad","ia","herramientas","nube","oficio","eventos"];let DIRS=ALL;
const DN={es:{seguridad:"Seguridad",ia:"IA",herramientas:"Herramientas",nube:"Nube",oficio:"Oficio",eventos:"Eventos"},en:{seguridad:"Security",ia:"AI",herramientas:"Tools",nube:"Cloud",oficio:"Craft",eventos:"Events"}};
const DD={es:{seguridad:"Lo que ya están atacando, de lo más grave a lo menos grave.",ia:"Modelos, agentes y la gente que los hace.",herramientas:"Lo que sale para programar mejor.",nube:"AWS, Azure, Google Cloud y Kubernetes.",oficio:"Cómo está cambiando el trabajo de programar.",eventos:"Dónde se junta la gente que construye."},en:{seguridad:"What’s already under attack, from most to least severe.",ia:"Models, agents and the people behind them.",herramientas:"What’s new for writing better software.",nube:"AWS, Azure, Google Cloud and Kubernetes.",oficio:"How the job of programming is changing.",eventos:"Where the people who build get together."}};
const T={es:{find:"Buscar",front:"Portada",saved:"Guardadas",theme:"Paleta",save:"Guardar",unsave:"Guardada",share:"Compartir",copied:"Enlace copiado",hot:"la están atacando",urg:"urgentes",kev:"Recién explotadas",fresh:"Recién salido",all:"Ver los",fuentes:"Titulares de las fuentes, en inglés. Se actualizan cada hora.",todo:"Todo",com:"Comentarios",sayh:"Lo que dicen",talk:"Lo que dice la gente",due:"Parche antes del",by:"parche al ",none:"Nada con ese nombre",type:"Noticia, tema o paleta",pick:"Elige una paleta",close:"Cerrar pestaña",empty:"Guarda una noticia y la encuentras aquí.",min:"min de lectura",inn:"En esta nota",how:"Cómo funciona el ataque",when:"Línea de tiempo",todo:"Qué hacer",src:"Fuentes",orig:x=>x==="X"?"Leer la publicación original en X":"Ver la lista oficial de CISA",sev:"Gravedad",login:"Qué necesita el atacante",l0:"Nada",l1:"Ser administrador",fix:"Versión con parche",prod:"Producto",read:"Leer la nota",others:"Lo demás de hoy"},
en:{find:"Search",front:"Front page",saved:"Saved",theme:"Palette",save:"Save",unsave:"Saved",share:"Share",copied:"Link copied",hot:"under attack",urg:"urgent",kev:"Just exploited",fresh:"Just out",all:"See all",fuentes:"Headlines straight from the sources. Updated every hour.",todo:"All",com:"Comments",sayh:"What they say",talk:"What people are saying",due:"Patch before",by:"patch by ",none:"Nothing by that name",type:"Story, topic or palette",pick:"Pick a palette",close:"Close tab",empty:"Save a story and find it here.",min:"min read",inn:"In this story",how:"How the attack works",when:"Timeline",todo:"What to do",src:"Sources",orig:x=>x==="X"?"Read the original post on X":"See CISA’s official list",sev:"Severity",login:"What the attacker needs",l0:"Nothing",l1:"Admin account",fix:"Patched version",prod:"Product",read:"Read the story",others:"The rest of today"}};
const TH=[["vscode","Editor","#1f1f1f","#0078d4","#c586c0"],["github","Pull request","#0d1117","#3fb950","#f78166"],["linux","Terminal","#300a24","#e95420","#8ae234"],["aws","Consola","#232f3e","#ff9900","#539fe5"],["azure","Portal","#0b2a47","#0078d4","#50e6ff"],["gcp","Nube clara","#ffffff","#1a73e8","#ea4335"],["claude","Arena","#262624","#d97757","#faf9f5"]];
const EN={"Pull request":"Pull request",Terminal:"Terminal",Consola:"Console",Portal:"Portal","Nube clara":"Light cloud",Arena:"Sand",Editor:"Editor"},tn=x=>L==="es"?x[1]:EN[x[1]];


const MES={es:"ene feb mar abr may jun jul ago sep oct nov dic".split(" "),en:"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")};
const day=(x,y)=>{const [a,m,d]=x.split("-").map(Number),k=MES[L][m-1];return (L==="es"?`${d} ${k}`:`${k} ${d}`)+(y?(L==="es"?" ":", ")+a:"")};
const today=()=>new Intl.DateTimeFormat("en-CA").format(new Date()),soon=x=>(Date.parse(x)-Date.parse(today()))/864e5<=1;
const CAT={es:{ia:"IA",herramientas:"Herramientas",lenguajes:"Lenguajes",nube:"Nube",seguridad:"Seguridad",caidas:"Caídas",comunidad:"Comunidad",gente:"Gente"},en:{ia:"AI",herramientas:"Tools",lenguajes:"Languages",nube:"Cloud",seguridad:"Security",caidas:"Outages",comunidad:"Community",gente:"People"}};
const ago=f=>{const h=Math.max(0,Math.round((Date.now()-f)/36e5));return h<1?(L==="es"?"ahora":"now"):h<24?h+" h":Math.round(h/24)+" d"};
const esc=x=>String(x).replace(/[&<>"']/g,c=>`&#${c.charCodeAt()};`);
const get=(k,d)=>{try{return localStorage.getItem(k)||d}catch(e){return d}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let L=get("dl","es"),TM=get("dt","vscode"),saved=get("ds","").split(",").filter(Boolean),open=[],used={},tick=0,sel=0,list=[],mode="all",before=TM,pos={},last=null;
const MAX=8,$=s=>document.querySelector(s),ext='target="_blank" rel="noopener"',tab=n=>L==="en"&&n.tabEn||n.tab,F=id=>N.find(n=>n.id===id);
const P={vivo:"M13 3L5 14h6l-1 7 9-12h-6z",home:"M4 11l8-7 8 7v9h-5v-6H9v6H4z",seguridad:"M12 3l8 3v6c0 5-3.500 7.500-8 9-4.500-1.500-8-4-8-9V6z",ia:"M12 3l2 6.500L21 12l-7 2.500L12 21l-2-6.500L3 12l7-2.500z",oficio:"M8 7l-5 5 5 5M16 7l5 5-5 5",eventos:"M4 6h16v14H4zM4 11h16M8 3v5M16 3v5",saved:"M6 4h12v17l-6-4.500L6 21z",find:"M10.500 4a6.500 6.500 0 100 13 6.500 6.500 0 000-13zM15.500 15.500L21 21",theme:"M12 3a9 9 0 100 18c1.500 0 2-1 1.500-2s0-2.500 1.500-2.500h2.500c2 0 3.500-1.500 3.500-4C21 7 17 3 12 3zM7.500 11h.01M11 7.500h.01M16 9h.01",herramientas:"M14 6a4 4 0 015-3l-2.500 3 1.500 2 3-1.500a4 4 0 01-5 5L8 20l-3-3 8.500-8A4 4 0 0114 6z",nube:"M7 19a4.500 4.500 0 01-.5-9 6 6 0 0111.500 1.500A3.800 3.800 0 0117.500 19z",share:"M12 15V4M8 7.500L12 4l4 3.500M5 12v8h14v-8",out:"M8 6h10v10M18 6L6 18"};
const ic=(k,s=24,fill)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${fill?"currentColor":"none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const mark=s=>`<svg class="mk" width="${s}" height="${s}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path stroke-linejoin="round" d="M5 4h10c8 0 12 5 12 12s-4 12-12 12H5z"/><path class="p" d="M9 12h5M11.500 9.500v5M17.500 12h4"/><path class="m" d="M9 20h5M17.500 20h4"/></svg>`;

/* portadas dibujadas: 600x300, con los colores de la paleta */
function cover(n){const f="var(--face)",sd="var(--side)",tp="var(--top)",ed="var(--edge)",R="var(--minus)",G="var(--plus)",A="var(--acc)",I="var(--ink)",es=L==="es";
const r=(x,y,w,h,c=f,q=6,st=ed)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" style="fill:${c};stroke:${st};stroke-width:2"/>`,
t=(x,y,z,s,c=I,a="start",w=700)=>`<text x="${x}" y="${y}" text-anchor="${a}" style="font:${w} ${z}px C,ui-monospace,Consolas,monospace;fill:${c}">${s}</text>`,
p=(d,c=ed,w=3,e="")=>`<path d="${d}" style="fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round;${e}"/>`,
fl=(d,c=f,st=ed)=>`<path d="${d}" style="fill:${c};stroke:${st};stroke-width:2;stroke-linejoin:round"/>`,
dot=(x,y,z,c)=>`<circle cx="${x}" cy="${y}" r="${z}" style="fill:${c}"/>`,
box=(x,y,w,h,d,c=f)=>fl(`M${x} ${y}l${d} ${-d*.6}h${w}l${-d} ${d*.6}z`,tp)+fl(`M${x+w} ${y}l${d} ${-d*.6}v${h}l${-d} ${d*.6}z`,sd)+`<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${c};stroke:${ed};stroke-width:2"/>`,
rack=(x,y,c)=>box(x,y,132,40,26)+[0,1,2,3,4,5].map(i=>`<rect x="${x+14+i*12}" y="${y+13}" width="5" height="14" style="fill:${ed}"/>`).join("")+dot(x+112,y+20,14,`color-mix(in srgb,${c} 28%,transparent)`)+dot(x+112,y+20,6.500,c);
let s="";
if(n.art==="vc"){s=r(34,92,150,104,f,8)+p("M36 98l73 52 73-52",ed,3)+r(62,150,94,34,"var(--art)",5,R)+t(74,173,18,"&gt; ▮",R)
+p("M190 144C214 144 212 150 232 150",R,4,"stroke-dasharray:9 8")+fl("M230 141l16 9-16 9z",R,R)
+rack(250,200,G)+rack(250,130,R)+rack(250,60,G)
+[0,1,2].map(a=>[0,1,2].map(b=>{const c=b===0||(b===1&&a===1);return p(`M410 ${138}C430 138 430 ${83+a*68} ${452+b*46} ${83+a*68}`,c?R:ed,c?2.500:1.500,"opacity:.55")}).join("")).join("")
+[0,1,2].map(a=>[0,1,2].map(b=>{const c=b===0||(b===1&&a===1);return r(446+b*46,64+a*68,36,38,f,5,c?R:ed)+dot(464+b*46,83+a*68,5,c?R:G)}).join("")).join("")}
else if(n.art==="ticket"){s=r(70,34,330,232,f,12)+`<path d="M70 72h330" style="stroke:${ed};stroke-width:2"/>`+dot(92,53,6,ed)+dot(112,53,6,ed)+t(136,59,17,es?"Nuevo ticket":"New ticket")
+t(94,112,16,es?"De":"From",I,"start",400)+t(200,112,18,es?"sin sesión":"no login",R)+p("M94 128h282",ed,1)
+t(94,160,16,es?"Llega de":"Via",I,"start",400)+t(200,160,18,"Slack ✓",G)+p("M94 176h282",ed,1)
+t(94,208,16,es?"Pide":"Asks",I,"start",400)+r(192,186,180,56,"var(--art)",8,R)+t(282,221,20,es?"ser admin":"be admin",R,"middle")
+p("M404 150H452",R,4,"stroke-dasharray:9 8")+fl("M450 141l16 9-16 9z",R,R)+dot(516,118,28,A)+fl("M468 214c4-62 92-62 96 0z",A,A)+fl("M492 84l8-22 16 14 16-14 8 22z",R,R)}
else if(n.art==="cal"){const w=es?["lu","ma","mi","ju","vi","sá","do"]:["Mo","Tu","We","Th","Fr","Sa","Su"];
s=r(48,26,504,248,f,14)+w.map((x,i)=>t(92+i*69.500,60,16,x,I,"middle",400)).join("")
+[21,22,23,24,25,26,27,28,29,30,31].map((x,i)=>{const cx=62+(i%7)*69.500,cy=76+Math.floor(i/7)*96,on=x>24&&x<30,l=x===31;return r(cx,cy,60,84,l?R:on?"color-mix(in srgb,var(--plus) 26%,var(--face))":"var(--art)",9,l?R:on?G:ed)+t(cx+10,cy+24,17,x,l?"#1a1a1a":I)+(on||l?p(`M${cx+42} ${cy+48}a13 13 0 10 3 13M${cx+44} ${cy+38}v11h-11`,l?"#1a1a1a":G,3.500):"")}).join("")
+t(352,210,20,es?"«el último»":"“the last one”",I)+p("M346 203H492",R,4)+t(352,244,20,es?"uno más":"one more",R)}
else if(n.art==="print"){s=fl("M214 34h132l30 30v84H214z","#fff","#aaa")+p("M346 34v30h30","#aaa",2)+dot(262,92,17,"none")+`<circle cx="258" cy="92" r="15" style="fill:none;stroke:#b3261e;stroke-width:7"/>`+p("M273 92h62v14M318 92v12","#b3261e",7)
+box(150,140,270,112,44)+`<rect x="188" y="156" width="196" height="12" rx="6" style="fill:var(--art);stroke:${ed}"/>`+r(174,190,96,40,"var(--art)",6)+t(222,216,17,"26.0.7",G,"middle")+dot(364,210,16,`color-mix(in srgb,${R} 30%,transparent)`)+dot(364,210,8,R)
+[0,1,2].map(i=>p(`M${476+i*22} ${196-i*16}a${30+i*20} ${30+i*20} 0 010 ${36+i*32}`,R,4,`opacity:${1-i*.28}`)).join("")}
else if(n.art==="flip"){const bar=(x,h,l)=>r(x,48,120,196,"var(--art)",10)+`<rect x="${x+2}" y="${50+192-h}" width="116" height="${h}" rx="8" style="fill:${G}"/><rect x="${x+2}" y="50" width="116" height="${190-h}" rx="8" style="fill:color-mix(in srgb,${R} 60%,var(--art))"/>`+t(x+60,276,20,l,I,"middle");
s=bar(118,46,es?"antes":"before")+bar(362,142,es?"ahora":"now")+p("M262 146h64",I,4)+p("M312 132l16 14-16 14",I,4)+t(178,118,18,es?"tedio":"tedium","#1a1a1a","middle")+t(422,180,18,es?"ideas":"ideas","#10240f","middle")+t(178,230,16,es?"ideas":"ideas","#10240f","middle")}
else if(n.art==="shield"){s=[0,1,2,3,4,5].map(i=>{const x=i<3?36:482,y=30+(i%3)*88;return p(`M${i<3?122:478} ${y+26}C${i<3?190:410} ${y+26} ${i<3?200:400} 150 300 150`,R,2.500,"stroke-dasharray:8 7;opacity:.75")}).join("")
+[0,1,2,3,4,5].map(i=>{const x=i<3?36:482,y=30+(i%3)*88;return r(x+8,y,70,48,"var(--art)",5)+fl(`M${x} ${y+60}l8-10h70l8 10z`)+dot(x+43,y+24,6,i===1||i===5||i===3?R:G)}).join("")
+fl("M300 34l84 28v76c0 62-38 100-84 126-46-26-84-64-84-126V62z")+fl("M300 34l84 28v76c0 62-38 100-84 126z",sd)+p("M312 38l-34 84 44 28-34 112",R,8)}
else if(n.art==="score"){s=[1,1,1,1,1,0,0,0].map((k,i)=>{const x=64+(i%4)*122,y=34+Math.floor(i/4)*122;return box(x,y+14,92,92,18,`color-mix(in srgb,${k?G:R} 20%,var(--face))`)+(k?p(`M${x+24} ${y+62}l16 18 30-38`,G,9):p(`M${x+28} ${y+42}l36 36m0-36l-36 36`,R,9))}).join("")}
else if(n.portada){const c=n.portada,W=(x,q)=>{const o=[""];for(const w of x.split(" "))(o.at(-1)+" "+w).trim().length>q?o.push(w):o[o.length-1]=(o.at(-1)+" "+w).trim();return o};
if(c.t==="dato")s=t(300,170,c.n.length>6?92:130,esc(c.n),G,"middle")+W(c[L],34).slice(0,2).map((x,i)=>t(300,222+i*30,22,esc(x),I,"middle",400)).join("");
else if(c.t==="terminal")s=r(50,34,500,232,f,12)+`<path d="M50 72h500" style="stroke:${ed};stroke-width:2"/>`+dot(74,53,6,R)+dot(94,53,6,ed)+dot(114,53,6,G)+c.l.slice(0,6).map((x,i)=>t(74,106+i*28,18,esc(x.slice(0,42)),x[0]==="+"?G:x[0]==="-"?R:I,"start",400)).join("");
else if(c.t==="versus")s=[0,1].map(k=>r(50+k*270,60,230,180,`color-mix(in srgb,${k?G:R} 18%,var(--face))`,14,k?G:R)+W(c[L][k],15).slice(0,4).map((x,i,a)=>t(165+k*270,158+(i-(a.length-1)/2)*32,23,esc(x),I,"middle")).join("")).join("")+p("M284 150h30M304 140l11 10-11 10",I,4);
else{const q=c[L].slice(0,4),w=(540-(q.length-1)*34)/q.length;s=q.map((x,i)=>{const X=30+i*(w+34),z=i===q.length-1;return r(X,84,w,132,z?`color-mix(in srgb,${A} 26%,var(--face))`:f,12,z?A:ed)+W(x,Math.floor(w/10.500)).slice(0,4).map((y,k,a)=>t(X+w/2,156+(k-(a.length-1)/2)*25,17,esc(y),I,"middle")).join("")+(z?"":p(`M${X+w+7} 150h18M${X+w+17} 142l9 8-9 8`,R,3.500))}).join("")}}
else{const st=(x,y,s,a="start",dx=16,dy=6)=>`<circle cx="${x}" cy="${y}" r="9" style="fill:var(--art);stroke:${I};stroke-width:4"/>`+t(x+dx,y+dy,17,s,I,a);
s=p("M-900 78H190L270 158H1500",R,12)+p("M-900 232H150L300 82H1500",G,12)+p("M120 900V190L210 100V-600",A,12)
+st(70,78,"evals","middle",0,-20)+st(325,158,es?"agentes":"agents","middle",0,36)+st(425,158,"MCP","middle",0,36)+st(530,158,es?"seguridad":"security","middle",0,36)+st(60,232,es?"grafos":"graphs","middle",0,38)+st(390,82,"Lean","middle",0,-20)+st(510,82,es?"IA soberana":"sovereign AI","middle",0,-20)}
return `<svg class="art" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${n[L].new}">${s}</svg>`}
const diff=(n,h,link)=>`<div class="diff"><div class="del"><i>−</i><s>${n[L].old}</s></div><div class="add"><i>+</i><${h} class="t">${link?`<a href="#/n/${n.id}">${n[L].new}</a>`:n[L].new}</${h}></div></div>`;
const mins=n=>Math.max(2,Math.round([n[L].hook,...n[L].s.flat(),...n[L].todo,...(n[L].flow||[])].join(" ").split(/\s+/).length/150));
const by=n=>`<div class="by"><a class="sec" href="#/${n.dir}">${DN[L][n.dir].toLowerCase()}/</a><span>${day(n.fecha)}</span><span>${mins(n)} ${T[L].min}</span>${n.kev?`<span class="hot">● ${T[L].hot}</span>`:""}</div>`;
const acts=n=>{const s=saved.includes(n.id),t=T[L];return `<div class="acts"><button data-save="${n.id}" aria-pressed="${s}" class="${s?"on":""}">${ic("saved",18,s)}<span>${s?t.unsave:t.save}</span></button><button data-share="${n.id}">${ic("share",18)}<span>${t.share}</span></button></div>`};
const card=(n,c="")=>`<article class="card ${c}">${by(n)}<div class="cb">${diff(n,"h2",1)}<p class="dek">${n[L].hook}</p>${acts(n)}</div>${cover(n)}</article>`;
const cm=(w,ro,q,u,tr)=>`<div class="cm"><header><span class="av">${w[0]}</span><b>${w}</b>${ro?`<span>${ro}</span>`:""}<a href="${u}" ${ext} aria-label="${w}">${ic("out",16)}</a></header><p lang="en">“${q}”</p>${L==="es"&&tr?`<p class="tr">${tr}</p>`:""}</div>`;
const flow=n=>`<ol class="flow">${n[L].flow.map((x,i,a)=>`<li class="${i===a.length-1?"end":""}">${x}</li>`).join("")}</ol>`;
const line=n=>`<ol class="line">${n[L].line.map(x=>`<li><b>${x[0]}</b>${x[1]}</li>`).join("")}</ol>`;
const heads=n=>{const x=n[L],t=T[L];return [...x.s.map(s=>s[0]),x.flow&&t.how,x.line&&t.when,t.talk,t.todo,GC.catId&&t.com].filter(Boolean)};
function story(n){const t=T[L],x=n[L],H=heads(n);let k=0;const h=()=>`<h2 id="s${k}">${H[k++]}</h2>`;
return `<article class="note">${by(n)}${diff(n,"h1")}<p class="hook">${x.hook}</p>${cover(n)}<div class="body">${x.s.map(s=>`<section>${h()}${s.slice(1).map(p=>`<p>${p}</p>`).join("")}</section>`).join("")}${x.flow?`<section>${h()}${flow(n)}</section>`:""}${x.line?`<section>${h()}${line(n)}</section>`:""}<section>${h()}${n.say.map((s,i)=>cm(s[0],s[1],s[2],s[3],n.es.sayt[i])).join("")}</section><section>${h()}<ul class="todo">${x.todo.map(y=>`<li>${y}</li>`).join("")}</ul></section></div><a class="orig" href="${n.url}" ${ext}>${t.orig(n.site)}${ic("out",18)}</a>${acts(n)}${GC.catId?`<section class="coms">${h()}<div class="giscus"></div></section>`:""}</article>`}
const gth=()=>TM==="gcp"?"light":"transparent_dark";
function comments(n){const b=$(".giscus");if(!b||!GC.catId)return;const e=document.createElement("script");Object.assign(e,{src:"https://giscus.app/client.js",async:true,crossOrigin:"anonymous"});
Object.assign(e.dataset,{repo:GC.repo,repoId:GC.id,category:GC.cat,categoryId:GC.catId,mapping:"specific",term:"diffing/"+n.id,strict:"1",reactionsEnabled:"1",emitMetadata:"0",inputPosition:"top",theme:gth(),lang:L,loading:"lazy"});const h="#/n/"+n.id;paso.guarda(h);e.onload=()=>{if(!location.hash&&route.ult===n.id)history.replaceState(null,"",h)};b.append(e)}
function board(){const t=T[L];return `<div class="board" role="table"><div role="row" class="hd">${[t.prod,t.sev,t.login,t.fix,t.due].map(x=>`<span role="columnheader">${x}</span>`).join("")}</div>${N.filter(n=>n.kev).sort((a,b)=>b.fecha.localeCompare(a.fecha)||b.sev-a.sev).slice(0,10).map(n=>`<a role="row" href="#/n/${n.id}"><b role="cell">${n.tab}</b><span role="cell" data-l="${t.sev}"><i class="sv" style="--v:${n.sev*10}%"></i>${n.sev}</span><span role="cell" data-l="${t.login}" class="${n.login?"":"hot"}">${n.login?t.l1:t.l0}</span><span role="cell" data-l="${t.fix}">${L==="en"&&n.fixEn||n.fix}</span><span role="cell" data-l="${t.due}">${day(n.due)}</span></a>`).join("")}</div>`}
const fresh=x=>`<a class="new" href="${esc(x.u)}" ${ext} lang="en"><b>${esc(x.t)}</b><small>${esc(x.de)} · ${ago(x.f)}</small></a>`;
function feed(r){const t=T[L];if(r.n)return story(r.n);
if(r.vivo!==undefined){const cs=Object.keys(CAT[L]).filter(c=>V.nuevo.some(x=>x.c===c)),c=cs.includes(r.vivo)?r.vivo:"";
return `<header class="sh"><h1>${t.fresh}</h1><p>${t.fuentes}</p><nav class="chips">${["",...cs].map(k=>`<a href="#/vivo${k?"/"+k:""}" ${k===c?'class="on"':""}>${k?CAT[L][k]:t.todo}</a>`).join("")}</nav></header>${V.nuevo.filter(x=>!c||x.c===c).map(fresh).join("")}`}
if(r.dir||r.saved){const ns=r.dir?N.filter(n=>n.dir===r.dir):saved.map(F).filter(Boolean);
return `<header class="sh"><h1>${r.dir?DN[L][r.dir]:t.saved}</h1>${r.dir?`<p>${DD[L][r.dir]}</p>`:""}</header>${r.dir==="seguridad"?board():""}${ns.length?ns.map(n=>card(n,ns.length>1?"":"lead")).join(""):`<div class="empty">${ic("saved",40)}${t.empty}</div>`}`}
const p=N.find(n=>n.principal)||N[0];return card(p,"lead")+N.filter(n=>n!==p).slice(0,11).map(n=>card(n)).join("")}
function rail(r){const t=T[L],n=r.n,row=(b,s,e,u)=>`<a class="row" href="${u}" ${u[0]==="#"?"":ext}><b>${b}</b>${s?`<em class="${e?"y":""}">${s}</em>`:""}</a>`;
if(n)return `<section class="box toc"><h2>${t.inn}</h2>${heads(n).map((h,i)=>`<button data-sec="s${i}">${h}</button>`).join("")}</section>${n.kev?`<section class="box"><h2>${tab(n)}</h2><dl>${[[t.sev,n.sev+" / 10"],[t.login,n.login?t.l1:t.l0],[t.fix,L==="en"&&n.fixEn||n.fix],[t.due,day(n.due)]].map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join("")}<div><dt>CVE</dt><dd>${n.cve.map(c=>`<a href="${nvd(c)}" ${ext}>${c}</a>`).join("")}</dd></div></dl></section>`:""}<section class="box"><h2>${t.src}</h2>${n.src.map(s=>row(s[0],"",0,s[1])).join("")}</section>`;
const has=c=>N.find(n=>n.cve&&n.cve.includes(c));
return (V.nuevo.length?`<section class="box"><h2>${t.fresh}</h2>${V.nuevo.slice(0,7).map(fresh).join("")}<a class="new more" href="#/vivo">${t.all} ${V.nuevo.length} →</a></section>`:"")+(V.kev.length?`<section class="box"><h2>${t.kev}</h2>${V.kev.slice(0,7).map(k=>row(esc(k.p),t.by+day(k.due),soon(k.due),has(k.cve)?"#/n/"+has(k.cve).id:nvd(k.cve))).join("")}</section>`:"")+`<section class="box"><h2>${t.sayh}</h2>${SAY.map(s=>cm(s[0],s[1],s[2],s[3],s[4])).join("")}</section>`}
function route(){let h=decodeURIComponent(location.hash.replace(/^#\/?/,""));if(h==="n/aie")h="n/ai-engineer";const n=h.startsWith("n/")&&F(h.slice(2));return n?{n}:/^vivo(\/|$)/.test(h)?{vivo:h.slice(5)}:DIRS.includes(h)?{dir:h}:h==="guardadas"?{saved:1}:{}}
const swatch=x=>`linear-gradient(135deg,${x[2]} 50%,${x[3]} 50%)`;
function paint(){document.documentElement.dataset.th=TM;for(const b of document.querySelectorAll(".pick [data-th]"))b.classList.toggle("on",b.dataset.th===TM);const g=$("iframe.giscus-frame");if(g)g.contentWindow.postMessage({giscus:{setConfig:{theme:gth()}}},"https://giscus.app")}
function draw(keep){const t=T[L],r=route(),key=location.hash;document.documentElement.lang=L;
const cur=r.n?"n/"+r.n.id:r.vivo!==undefined?"vivo":r.dir||(r.saved?"guardadas":"");
if(cur&&cur!=="vivo"){used[cur]=++tick;if(!open.includes(cur)){open.push(cur);if(open.length>MAX)open.splice(open.indexOf([...open].sort((a,b)=>used[a]-used[b])[0]),1)}}
document.title=(r.n?r.n[L].new+" · ":r.vivo!==undefined?t.fresh+" · ":r.dir?DN[L][r.dir]+" · ":"")+"Diffing";
const on=k=>(k==="home"?!cur:k==="vivo"?cur==="vivo":k==="saved"?r.saved:r.dir===k||r.n&&r.n.dir===k)?'class="on"':"",ln=(k,h,x,c="")=>`<a href="#/${h}" ${on(k)} aria-label="${x}">${ic(k)}<span>${x}</span>${c?`<em>${c}</em>`:""}</a>`;
$(".hm").innerHTML=mark(30);
$(".nav").innerHTML=ln("home","",t.front)+ln("vivo","vivo",t.fresh)+DIRS.map(d=>ln(d,d,DN[L][d],N.filter(n=>n.dir===d).length)).join("")+ln("saved","guardadas",t.saved,saved.length||"")+`<div class="pick"><button data-p="themes" aria-label="${t.theme}">${ic("theme")}</button>${TH.map((x,i)=>`<button data-th="${x[0]}" style="--i:${i}" title="${tn(x)}" aria-label="${t.theme}: ${tn(x)}"><i style="background:${swatch(x)}"></i></button>`).join("")}</div>`;
$(".find").innerHTML=`${ic("find",18)}${t.find}<kbd>Ctrl K</kbd>`;
$(".top").innerHTML=`<a class="home" href="#/">${mark(28)}diffing</a><button class="ib" data-lang aria-label="${L==="es"?"English":"Español"}">${L==="es"?"EN":"ES"}</button><button class="ib" data-p="themes" aria-label="${t.theme}">${ic("theme",22)}</button>`;
$(".bnav").innerHTML=`<a href="#/" ${on("home")}>${ic("home",22)}${t.front}</a><button data-p="all">${ic("find",22)}${t.find}</button><a href="#/guardadas" ${on("saved")}>${ic("saved",22)}${t.saved}</a>`;
const doc=x=>x.startsWith("n/"),nm=x=>doc(x)?tab(F(x.slice(2))):(x==="guardadas"?t.saved:DN[L][x]).toLowerCase()+".diff",cell=(c,h,x,k)=>`<div class="tab ${c} ${h===cur?"on":""}"><a href="#/${h}" title="${x}">${x}</a>${k?`<button data-x="${h}" aria-label="${t.close}: ${x}">×</button>`:""}</div>`;
$(".tabs").innerHTML=cell("","",t.front.toLowerCase()+".diff")+cell("s","vivo",t.fresh.toLowerCase())+DIRS.map(d=>cell("s",d,DN[L][d].toLowerCase())).join("")+open.map(x=>cell(doc(x)?"":"o",x,nm(x),1)).join("");
$(".app").classList.toggle("reading",!!r.n);$(".feed").innerHTML=feed(r);$(".rail").innerHTML=rail(r);route.ult=r.n?r.n.id:"";if(r.n)comments(r.n);
$(".stbar").innerHTML=`<span class="sp"></span><span>${day(N[0].fecha,1)}</span><a href="#/seguridad"><span class="hot">●</span> ${N.filter(n=>n.kev&&n.due>=today()).length} ${t.urg}</a><button data-lang>${L==="es"?"English":"Español"}</button>`;
paint();if(!keep)scrollTo(0,pos[key]||0);last=key;const a=[...document.querySelectorAll(".tab.on")].find(e=>e.offsetWidth);if(a)a.parentNode.scrollLeft=a.offsetLeft-60}
function toast(m){const e=$(".toast");e.textContent=m;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),1600)}
function palette(m){mode=m;before=TM;sel=m==="themes"?TH.findIndex(x=>x[0]===TM):0;const i=$(".pal input");i.value="";i.placeholder=m==="themes"?T[L].pick:T[L].type;$(".ov").classList.add("on");fill();if(m!=="themes"||matchMedia("(pointer:fine)").matches)i.focus()}
const flat=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
function fill(){const q=flat($(".pal input").value.trim()),has=s=>flat(s).includes(q);
list=[...(mode==="themes"?[]:[...N.filter(n=>has([n[L].new,n[L].hook,...n[L].s.flat(),n.tab,DN[L][n.dir],...(n.cve||[])].join(" "))).map(n=>({k:"n",id:"n/"+n.id,h:`<span>${n[L].new}</span>`})),...DIRS.filter(d=>q&&has(DN[L][d])).map(d=>({k:"n",id:d,h:`<span>${DN[L][d]}/</span>`}))]),...TH.filter(x=>(mode==="themes"||q)&&has(tn(x)+(mode==="themes"?"":" "+T[L].theme))).map(x=>({k:"t",id:x[0],h:`<span>${mode==="themes"?"":T[L].theme+": "}${tn(x)}${x[0]===before?" ✓":""}</span><span class="sw">${x.slice(2).map(c=>`<i style="background:${c}"></i>`).join("")}</span>`}))];
sel=Math.min(sel,Math.max(0,list.length-1));$(".pal ul").innerHTML=list.map((o,i)=>`<li><button data-i="${i}" class="${i===sel?"sel":""}">${o.h}</button></li>`).join("")||`<li><button>${T[L].none}</button></li>`}
function shut(ok){if(!ok){TM=before;paint()}$(".ov").classList.remove("on")}
function theme(id){TM=id;set("dt",id);paint()}
function pick(i){const o=list[i];if(!o)return;if(o.k==="t"){theme(o.id);shut(1)}else{TM=before;shut(1);if(location.hash==="#/"+o.id)draw();else location.hash="#/"+o.id}}
function closeTab(x){const i=open.indexOf(x),here=decodeURIComponent(location.hash.replace(/^#\/?/,""))===x;open.splice(i,1);if(here)location.hash="#/"+(open[i-1]||open[i]||"");else draw(1)}
document.addEventListener("auxclick",e=>{const b=e.button===1&&e.target.closest(".tab")?.querySelector("[data-x]");if(b){e.preventDefault();closeTab(b.dataset.x)}});
document.addEventListener("click",e=>{const b=e.target.closest("button,.ov");if(!b)return;const d=b.dataset;
if(d.x)closeTab(d.x);
else if(d.save){const y=!saved.includes(d.save);saved=y?[d.save,...saved]:saved.filter(i=>i!==d.save);set("ds",saved.join(","));if(route().saved)draw(1);else{for(const e of document.querySelectorAll(`[data-save="${d.save}"]`)){e.outerHTML=acts(F(d.save)).match(/<button data-save[\s\S]*?<\/button>/)[0]}const m=$(".nav a[href='#/guardadas']");m.querySelector("em")?.remove();if(saved.length)m.insertAdjacentHTML("beforeend",`<em>${saved.length}</em>`)}}
else if(d.share){const url=location.href.split("#")[0]+"#/n/"+d.share,n=N.find(n=>n.id===d.share);if(navigator.share&&matchMedia("(pointer:coarse)").matches)navigator.share({title:n[L].new,url}).catch(()=>{});else navigator.clipboard.writeText(url).then(()=>toast(T[L].copied),()=>prompt("",url))}
else if(d.sec)document.getElementById(d.sec).scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});
else if(d.i!==undefined)pick(+d.i);else if(d.p)palette(d.p);else if(d.th)theme(d.th);
else if(d.lang!==undefined){L=L==="es"?"en":"es";set("dl",L);draw(1)}else if(b.classList.contains("ov")&&e.target===b)shut()});
document.addEventListener("keydown",e=>{const on=$(".ov").classList.contains("on");
if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();palette("all")}
else if(on&&e.key==="Escape")shut();else if(on&&/^Arrow(Up|Down)$/.test(e.key)&&list.length){e.preventDefault();sel=(sel+(e.key==="ArrowDown"?1:-1)+list.length)%list.length;fill();const o=list[sel];TM=o.k==="t"?o.id:before;paint();$(".pal .sel")?.scrollIntoView({block:"nearest"})}
else if(on&&e.key==="Enter"){e.preventDefault();pick(sel)}});
$(".pal input").addEventListener("input",()=>{sel=0;fill()});
history.scrollRestoration="manual";let st;addEventListener("scroll",()=>{clearTimeout(st);if(last===location.hash)pos[last]=scrollY},{passive:true});
addEventListener("hashchange",()=>draw());const trae=u=>fetch(u,{cache:"no-cache"}).then(r=>r.ok?r.json():Promise.reject(r.status));
const listo=async primera=>{const [n,v]=await Promise.allSettled([trae("notas.json"),trae("vivo.json")]),a=JSON.stringify([N,V]);if(v.value)V=v.value;if(n.value)N=n.value;
if(!N.length){$(".feed").innerHTML=`<div class="empty">${L==="es"?"No cargaron las noticias. Revisa tu conexión y recarga.":"The news didn’t load. Check your connection and reload."}</div>`;return}
DIRS=ALL.filter(d=>N.some(n=>n.dir===d));if(primera)draw();else if(a!==JSON.stringify([N,V])&&!route().n)draw(1)};
listo(true);setInterval(()=>document.hidden||listo(),9e5);
