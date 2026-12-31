// Lee los avisos de Get on Board, los cuenta y escribe ../avisos.js. No guarda ningún aviso.
import { readFileSync, writeFileSync } from 'node:fs';
import { CATEGORIAS, cuenta } from './clasifica.mjs';
const SALIDA = new URL('../avisos.js', import.meta.url), espera = ms => new Promise(r => setTimeout(r, ms));

async function pagina(categoria, n) {
  for (let i = 1; ; i++) {
    const r = await fetch(`https://www.getonbrd.com/api/v0/categories/${categoria}/jobs?per_page=100&page=${n}`, { headers: { accept: 'application/json', 'user-agent': 'escalando (https://juanpescoran.github.io/escalando)' } });
    if (r.ok) return r.json();
    if (i === 3 || r.status < 500 && r.status !== 429) throw new Error(`${categoria} ${n}: respondió ${r.status}`);
    await espera(i * 20000);
  }
}
const avisos = [];
for (const categoria of CATEGORIAS) {
  for (let n = 1, total = 1; n <= total && n <= 10; n++) {
    const p = await pagina(categoria, n);
    total = p.meta?.total_pages ?? (p.data.length === 100 ? n + 1 : n);
    avisos.push(...p.data.map(aviso => ({ categoria, aviso })));
    await espera(1500);
  }
}
const hoy = new Date(), c = cuenta(avisos, hoy / 1000);
let antes = 0; try { antes = +/total: (\d+)/.exec(readFileSync(SALIDA, 'utf8'))[1]; } catch {}
// si de pronto hay muchos menos, algo cambió en su API: mejor quedarse con lo de ayer
if (c.total < 100 || c.total < antes * .5) throw new Error(`solo ${c.total} avisos y antes había ${antes}: no se cambia nada`);
const dia = new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'America/Lima' }).format(hoy);
writeFileSync(SALIDA, `// Lo escribe lector/lee.mjs cada día. Son conteos nuestros sobre avisos de Get on Board.\nconst AVISOS = {\n  leido: '${dia}', total: ${c.total},\n  puestos: {\n${Object.entries(c.puestos).sort().map(([k, v]) => `    ${k}: ${JSON.stringify(v)},`).join('\n')}\n  },\n};\n`);
console.log(c.total, 'avisos ·', dia); console.log('juniors por ruta', JSON.stringify(c.juniors));
for (const [k, v] of Object.entries(c.puestos)) console.log(k, v.n, v.peru, v.dia ?? '-', Object.entries(v.pide).slice(0, 8).map(x => x.join('')).join(' '));
