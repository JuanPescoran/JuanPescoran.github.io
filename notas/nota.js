/* las dos lenguas están en la página; aquí solo se elige cuál se ve */
const lados = [...document.querySelectorAll('article[lang]')], botones = [...document.querySelectorAll('[data-lang]')];
const pon = l => { document.documentElement.lang = l; lados.forEach(a => a.hidden = a.lang !== l); botones.forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === l)); document.title = lados.find(a => a.lang === l).dataset.titulo; document.querySelectorAll('a[data-casa]').forEach(a => a.href = `../?lang=${l}${a.dataset.casa}`); };
botones.forEach(b => b.onclick = () => { pon(b.dataset.lang); history.replaceState(null, '', `?lang=${b.dataset.lang}`); });
const pide = new URLSearchParams(location.search).get('lang') || (navigator.language || 'es').slice(0, 2);
pon(pide === 'es' ? 'es' : 'en');
