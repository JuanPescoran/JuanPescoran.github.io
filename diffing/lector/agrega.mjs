// Agrega notas nuevas:  node diffing/lector/agrega.mjs nuevas.json
// Guarda las 60 más recientes. Si una nota no cumple, no cambia nada.
import fs from 'node:fs';import {revisa} from './comun.mjs';
const A=new URL('../notas.json',import.meta.url),viejas=JSON.parse(fs.readFileSync(A)),nuevas=JSON.parse(fs.readFileSync(process.argv[2]));
const e=nuevas.flatMap(revisa);if(e.length){console.error(e.join('\n'));process.exit(1)}
const ids=new Set(nuevas.map(n=>n.id));
if(nuevas.some(n=>n.principal))for(const v of viejas)delete v.principal;
const todas=[...nuevas,...viejas.filter(v=>!ids.has(v.id))].slice(0,60);
if(!todas.some(n=>n.principal))todas[0].principal=1;
fs.writeFileSync(A,'[\n'+todas.map(n=>JSON.stringify(n)).join(',\n')+'\n]\n');console.log(`${nuevas.length} notas agregadas, ${todas.length} en total`);
