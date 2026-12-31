// Cada hora, sin IA: fallas recién explotadas y titulares nuevos. Lo que una fuente no entrega se queda como estaba.
import fs from 'node:fs';
const A=new URL('../vivo.json',import.meta.url),antes=fs.existsSync(A)?JSON.parse(fs.readFileSync(A)):{kev:[],nuevo:[]};
export const limpia=s=>s.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,'').replace(/&#x?[0-9a-f]+;|&\w+;/gi,m=>({'&amp;':'&','&lt;':'‹','&gt;':'›','&quot;':'"','&#39;':'’','&apos;':'’'}[m]||' ')).replace(/[<>]/g,' ').replace(/\s+/g,' ').trim();
export function rss(x,de,c){return [...x.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)].map(([b])=>{const g=t=>b.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1]||'';
  const u=limpia(g('link'))||(b.match(/<link[^>]*rel="alternate"[^>]*href="([^"]+)"/)||b.match(/<link[^>]*href="([^"]+)"/))?.[1]?.replace(/&amp;/g,'&')||'';
  return{t:limpia(g('title')).slice(0,110),u,de,c,f:Date.parse(limpia(g('pubDate')||g('published')||g('updated')||g('dc:date')))}}).filter(i=>i.t&&/^https:\/\/[^\s"'<>]+$/.test(i.u)&&i.f)}
// Fuera versiones de prueba; de cada fuente, lo más nuevo de las últimas 48 horas, sin repetir.
export function junta(listas,ahora){const visto=new Set(),sale=[];
  for(const l of listas){let n=0;for(const i of l.sort((a,b)=>b.f-a.f)){const k=i.t.toLowerCase();
    if(n>=(i.c==='caidas'?2:5)||i.f<ahora-2*864e5||i.f>ahora+36e5||visto.has(i.u)||visto.has(k)||/(alpha|beta|nightly|canary|preview|-rc\b)/i.test(i.t)&&/releases/.test(i.u))continue;
    visto.add(i.u);visto.add(k);sale.push(i);n++}}
  return sale.sort((a,b)=>b.f-a.f)}
export function kev(d){const m=new Map();for(const v of d.vulnerabilities.sort((a,b)=>b.dateAdded.localeCompare(a.dateAdded)).slice(0,30)){
  const p=limpia(v.product.toLowerCase().includes(v.vendorProject.toLowerCase().split(' ')[0])?v.product:`${v.vendorProject} ${v.product}`).slice(0,34),k=m.get(p);
  if(k){k.n++;if(v.dueDate<k.due)k.due=v.dueDate}else m.set(p,{p,n:1,cve:v.cveID,add:v.dateAdded,due:v.dueDate})}return [...m.values()].slice(0,8)}
const pide=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(20000),headers:{'user-agent':'diffing (juanpescoran.vercel.app)'}});if(!r.ok)throw Error(r.status);return r};
if(process.argv[1]===new URL(import.meta.url).pathname){
  const s={...antes};
  try{s.kev=kev(await(await pide('https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json')).json())}catch(e){console.log('FALLO CISA',e.message)}
  const F=Object.entries(JSON.parse(fs.readFileSync(new URL('fuentes.json',import.meta.url)))).flatMap(([c,l])=>l.map(([de,u])=>({c,de,u})));
  const fallas=[];const listas=await Promise.all(F.map(async({c,de,u})=>{try{const r=rss(await(await pide(u)).text(),de,c);if(!r.length)throw Error('sin entradas');return r}
    catch(e){fallas.push(`${de}: ${e.message}`);return (antes.nuevo||[]).filter(i=>i.de===de)}}));
  s.nuevo=junta(listas,Date.now());
  const dia=s.nuevo.filter(i=>i.f>Date.now()-864e5);
  console.log(`MEDIDA fuentes ${F.length-fallas.length}/${F.length} · titulares 48h ${s.nuevo.length} · 24h ${dia.length} · fuentes con algo en 24h ${new Set(dia.map(i=>i.de)).size}`);
  for(const i of s.nuevo)console.log('T',i.c,'|',i.de,'|',i.t);
  for(const f of fallas)console.log('FALLO',f);
  fs.writeFileSync(A,JSON.stringify(s,null,1)+'\n');console.log(s.kev.length,'fallas,',s.nuevo.length,'titulares')}
