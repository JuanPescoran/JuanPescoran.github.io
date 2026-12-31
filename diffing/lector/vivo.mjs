// Cada hora, sin IA: fallas recién explotadas y titulares nuevos. Lo que una fuente no entrega se queda como estaba.
import fs from 'node:fs';
const A=new URL('../vivo.json',import.meta.url),antes=fs.existsSync(A)?JSON.parse(fs.readFileSync(A)):{kev:[],nuevo:[]};
export const limpia=s=>s.replace(/<!\[CDATA\[|\]\]>/g,'').replace(/<[^>]+>/g,'').replace(/&#x?[0-9a-f]+;|&\w+;/gi,m=>({'&amp;':'&','&lt;':'‹','&gt;':'›','&quot;':'"','&#39;':'’','&apos;':'’'}[m]||' ')).replace(/[<>]/g,' ').replace(/\s+/g,' ').trim();
export function rss(x,de){return [...x.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)].map(([b])=>{const g=t=>b.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1]||'';
  const u=limpia(g('link'))||b.match(/<link[^>]*href="([^"]+)"/)?.[1]||'';return{t:limpia(g('title')).slice(0,110),u,de,f:Date.parse(limpia(g('pubDate')||g('published')||g('updated')))}}).filter(i=>i.t&&/^https:\/\/[^\s"'<>]+$/.test(i.u)&&i.f)}
export function kev(d){const m=new Map();for(const v of d.vulnerabilities.sort((a,b)=>b.dateAdded.localeCompare(a.dateAdded)).slice(0,30)){
  const p=limpia(v.product.toLowerCase().includes(v.vendorProject.toLowerCase().split(' ')[0])?v.product:`${v.vendorProject} ${v.product}`).slice(0,34),k=m.get(p);
  if(k){k.n++;if(v.dueDate<k.due)k.due=v.dueDate}else m.set(p,{p,n:1,cve:v.cveID,add:v.dateAdded,due:v.dueDate})}return [...m.values()].slice(0,8)}
const F=[['GitHub','https://github.blog/changelog/feed/'],['Kubernetes','https://kubernetes.io/feed.xml'],['Simon Willison','https://simonwillison.net/atom/entries/'],['AWS','https://aws.amazon.com/about-aws/whats-new/recent/feed/'],['Cloudflare','https://blog.cloudflare.com/rss/'],['Hacker News','https://hnrss.org/frontpage?points=250']];
const pide=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(20000),headers:{'user-agent':'diffing (juanpescoran.vercel.app)'}});if(!r.ok)throw Error(r.status);return r};
if(process.argv[1]===new URL(import.meta.url).pathname){
  const s={...antes};
  try{s.kev=kev(await(await pide('https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json')).json())}catch(e){console.log('FALLO CISA',e.message)}
  const l=[];for(const [de,u] of F)try{const r=rss(await(await pide(u)).text(),de).sort((a,b)=>b.f-a.f).slice(0,4);l.push(...r);console.log(de,r.length)}catch(e){console.log('FALLO',de,e.message);l.push(...antes.nuevo.filter(i=>i.de===de))}
  s.nuevo=l.filter(i=>i.f>Date.now()-4*864e5&&i.f<Date.now()+36e5).sort((a,b)=>b.f-a.f).slice(0,12);
  fs.writeFileSync(A,JSON.stringify(s,null,1)+'\n');console.log(s.kev.length,'fallas,',s.nuevo.length,'titulares')}
