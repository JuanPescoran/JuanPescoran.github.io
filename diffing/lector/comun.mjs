// Reglas que toda nota cumple antes de publicarse. Sin dependencias.
export const SECCIONES=['seguridad','ia','oficio','eventos','herramientas','nube'];
export const DIBUJOS=['vc','ticket','cal','print','flip','shield','score','tube'];
const TIPOS={dato:['n','es','en'],terminal:['l'],versus:['es','en'],pasos:['es','en']};
const palabras=s=>s.trim().split(/\s+/).length,https=u=>/^https:\/\/[^\s"'<>]+$/.test(u||'');
export function revisa(n){
  const e=[],mal=(c,t)=>{if(c)e.push(`${n.id||'sin id'}: ${t}`)};
  mal(!/^[a-z0-9-]{3,40}$/.test(n.id||''),'id con letras minúsculas, números y guiones');
  mal(!/^\d{4}-\d\d-\d\d$/.test(n.fecha||''),'fecha AAAA-MM-DD');
  mal(!SECCIONES.includes(n.dir),'sección desconocida: '+n.dir);
  mal(!https(n.url),'url de la fuente');mal(!n.site,'site');mal(!n.tab||n.tab.length>24,'tab de hasta 24 letras');
  mal(!DIBUJOS.includes(n.art)&&!(n.portada&&TIPOS[n.portada.t]&&TIPOS[n.portada.t].every(k=>n.portada[k])),'falta el dibujo de portada');
  mal(!(n.src?.length>=2),'al menos dos fuentes');for(const s of n.src||[])mal(!s[0]||!https(s[1]),'fuente mal escrita');
  mal(!(n.say?.length>=1),'al menos una cita real');for(const s of n.say||[]){mal(palabras(s[2]||'')>14,'cita de más de 14 palabras');mal(!https(s[3]),'cita sin enlace')}
  if(n.kev){mal(!n.cve?.length||!n.cve.every(c=>/^CVE-\d{4}-\d{4,}$/.test(c)),'CVE');mal(!/^\d{4}-\d\d-\d\d$/.test(n.due||''),'due AAAA-MM-DD')}
  for(const l of ['es','en']){const x=n[l];if(!x){mal(1,'falta '+l);continue}
    mal(!x.old||!x.new||x.new.length>48,`${l}: titular de hasta 48 letras`);mal(!x.hook||palabras(x.hook)>45,`${l}: gancho de hasta 45 palabras`);
    mal(!(x.s?.length>=3),`${l}: al menos 3 secciones`);mal(!(x.todo?.length>=1),`${l}: qué hacer`);
    const t=[x.hook,...(x.s||[]).flat(),...(x.todo||[])].join(' ');mal(palabras(t)<170,`${l}: nota muy corta (${palabras(t)} palabras)`)}
  mal(n.es&&n.es.sayt?.length!==n.say?.length,'es.sayt: una traducción por cita');
  mal(/<|&#|javascript:/i.test(JSON.stringify(n)),'trae HTML');
  return e}
