import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {revisa} from './comun.mjs';import {rss,kev,limpia} from './vivo.mjs';
const N=JSON.parse(fs.readFileSync(new URL('../notas.json',import.meta.url)));
for(const n of N)test('nota '+n.id,()=>assert.deepEqual(revisa(n),[]));
test('una sola principal y sin repetidas',()=>{assert.equal(N.filter(n=>n.principal).length,1);assert.equal(new Set(N.map(n=>n.id)).size,N.length)});
test('frena una nota corta, con HTML o sin fuentes',()=>{const m=JSON.parse(JSON.stringify(N[0]));m.es.s=[['a','b']];m.es.hook='<b>x</b>';m.src=[];assert.ok(revisa(m).length>=4)});
test('lee RSS y Atom y descarta enlaces raros',()=>{assert.equal(rss('<item><title><![CDATA[Hola & <b>chau</b>]]></title><link>https://a.com/x</link><pubDate>Thu, 31 Dec 2026 10:00:00 GMT</pubDate></item>','A')[0].t,'Hola & chau');assert.equal(rss('<entry><title>T</title><link href="https://b.com"/><updated>2026-12-31T00:00:00Z</updated></entry><entry><title>T</title><link href="javascript:x"/><updated>2026-12-31T00:00:00Z</updated></entry>','B').length,1)});
test('junta las fallas del mismo producto',()=>{const v=(c,d)=>({cveID:c,vendorProject:'X',product:'X Y',dateAdded:'2026-12-30',dueDate:d});const r=kev({vulnerabilities:[v('CVE-1','2027-01-13'),v('CVE-2','2027-01-02')]});assert.equal(r.length,1);assert.equal(r[0].n,2);assert.equal(r[0].due,'2027-01-02')});
test('no deja pasar etiquetas',()=>assert.ok(!/[<>]/.test(limpia('<script>x</script>&lt;b&gt;'))));
