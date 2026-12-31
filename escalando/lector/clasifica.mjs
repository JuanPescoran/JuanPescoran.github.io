// Lee el título y el texto de un aviso y dice qué puesto es y qué pide. No guarda el aviso.
export const PIDE = {
  python: /python/i, js: /javascript|typescript|(?<![.\w])js\b/i,
  sql: /\bsql\b|mysql|postgres|sql\s*server|oracle|pl\/sql/i, nube: /\baws\b|amazon web|azure|\bgcp\b|google cloud/i,
  docker: /docker|contenedores|kubernetes|\bk8s\b/i, cicd: /ci\s*\/\s*cd|integraci[oó]n continua|jenkins|github actions|gitlab ci|pipelines? de despliegue/i,
  git: /\bgit\b|github|gitlab|bitbucket/i, apis: /\brest(ful)?\b|\bapis?\b/i,
  pruebas: /unit test|pruebas (unitarias|automatizadas|de software|funcionales)|testing|\bjest\b|junit|pytest|\btdd\b|test automation|automated test/i,
  llm: /\bllms?\b|openai|anthropic|\bclaude\b|\bgpt|modelos de lenguaje|language models?|ia generativa|generative ai|\bgenai\b/i,
  agentes: /agentes? (de )?(ia|inteligencia)|ai agents?|agentic|ag[eé]ntic|langchain|langgraph|\bmcp\b/i, ingles: /ingl[eé]s|english/i,
  diseno: /arquitectura (de|orientada|limpia|hexagonal|cloud|t[eé]cnica|basada|escalable|serverless)|patrones de dise[nñ]o|dise[nñ]o de (sistemas|arquitectura)|software architecture|system design|architectur(e|al) (decision|pattern|design)|design patterns|decisiones (t[eé]cnicas|de arquitectura|arquitect)/i,
  guiar: /mentor|liderar (t[eé]cnic|equipo|al equipo|un equipo|desarroll)|liderazgo|lead(ing)? (a |the |an )?(team|engineer)|leadership|guiar (a|al)|acompa[nñ]ar a (otros|desarroll|junior)/i,
  seguridad: /owasp|ciberseg|security|seguridad (de la informaci|inform[aá]tica|en|de aplic|de las aplic|del software|del c[oó]digo)|desarrollo seguro|c[oó]digo seguro/i,
  agil: /scrum|kanban|\bagile\b|metodolog[ií]as? [aá]gil|marcos? [aá]gil/i, docs: /documentaci[oó]n|documentar|documentation/i,
  requisitos: /requerimiento|requisito|historias? de usuario|user stor|levantamiento|requirements/i, backlog: /backlog|prioriz|prioriti|roadmap/i,
  cliente: /stakeholder|con (el|los|nuestros) clientes?|interesados|partes interesadas|client[- ]facing|with clients/i,
  plazos: /cronograma|plazos|planificaci[oó]n (de|del) (proyecto|sprint|entrega|recurso)|deadlines?|project plan|timeline|gantt|ms project/i,
  riesgos: /riesgos|\brisks?\b/i, metricas: /\bkpis?\b|indicadores|m[eé]tricas|\bmetrics\b|\bokrs?\b/i, jira: /\bjira\b|confluence|azure devops/i,
  terraform: /terraform|cloudformation|ansible|pulumi|infra(estructura|structure) (como|as) c/i, monitoreo: /monitoreo|observab|grafana|prometheus|datadog|new relic|monitoring/i,
  redes: /\bredes\b(?! sociales)|networking|firewall|tcp\/ip|\bvpn\b/i, autom: /selenium|cypress|playwright|appium|automatizaci[oó]n de pruebas|test automation|automatizador/i,
  casos: /casos? de prueba|test cases?|plan(es)? de prueba|test plan/i, etl: /\betl\b|\belt\b|pipelines? de datos|data pipelines?|airflow|\bspark\b/i,
  bi: /power\s?bi|tableau|looker|qlik/i, dw: /snowflake|bigquery|databricks|redshift|data ?warehouse|data ?lake/i, excel: /\bexcel\b/i,
  ml: /machine learning|aprendizaje autom|modelos predictivos|\bmlops\b|scikit|tensorflow|pytorch/i, estad: /estad[ií]stic|statistic/i,
  normas: /iso\s?-?\s?(iec\s?)?27001|\bnist\b|pci[- ]?dss|\bsox\b|\bcis controls/i, siem: /\bsiem\b|\bsoc\b|splunk|sentinel|qradar|\bedr\b/i,
  vuln: /vulnerabilid|vulnerabilit|pentest|penetraci[oó]n|penetration|hacking [eé]tico/i, incidentes: /incidentes|incident/i,
  rag: /\brag\b|retrieval[- ]augmented|embeddings|vector (db|database|store|search)|bases? (de datos )?vectorial/i,
  figma: /\bfigma\b|adobe xd/i, usuarios: /user research|ux research|investigaci[oó]n (de|con) usuarios|usabilidad|usability/i, proto: /prototip|prototyp|wireframe|mockups?\b/i, sistema: /design systems?|sistemas? de dise[nñ]o/i,
  accesos: /\biam\b|gesti[oó]n de (accesos|identidades)|active directory|identity/i,
};
export const DISENO = 'design-ux';
const TECNICAS = ['programming', 'data-science-analytics', 'machine-learning-ai', 'sysadmin-devops-qa', 'mobile-developer', 'cybersecurity'];
export const CATEGORIAS = [...TECNICAS, DISENO, 'innovation-agile', 'operations-management'];

// nivel: 1 sin experiencia, 2 junior, 3 semi senior, 4 senior, 5 experto. Devuelve la ruta y el puesto dentro de ella
export function puesto(titulo, categoria, nivel) {
  const t = titulo.toLowerCase(), tec = TECNICAS.includes(categoria);
  if (/salesforce|\bsap\b|abap|cobol|\brpa\b|dynamics|power platform|power apps|servicenow|odoo|outsystems|appian|crm\b|voip|mesa de ayuda|help ?desk|soporte|instructor|docente|profesor|account exec|\bsales\b/.test(t) && !/jefe de proyecto|product owner/.test(t)) return null;
  if (/practicante|\btrainee\b|aprendiz|pasant|becari|\bintern(ship)?\b/.test(t)) return tec || /tecnolog|sistemas|datos|software/.test(t) ? 'practicante' : null;
  if (categoria === DISENO || /\bux\b|ux\/ui|product designer|dise[nñ]ador[ae]?.{0,14}(producto|interfaz|interacci)/.test(t)) return !/\b(ux|ui)\b|product design|dise[nñ]o de producto|dise[nñ]ador[ae]?.{0,14}(producto|interfaz|interacci|digital)|interaction/.test(t) || /engineer|developer|desarrollador|gr[aá]fic|motion/.test(t) ? null : /lead|l[ií]der|head|jef[ea]|manager/.test(t) ? 'liderux' : 'ux';
  if (/subgerente.{0,16}(\bti\b|tecnolog|sistemas|desarrollo)|director of (software )?engineering|director.{0,6}de (ingenier|desarrollo)/.test(t)) return 'subger';
  if (/engineering manager|head of product eng|jef[ea].{0,10}desarrollo/.test(t)) return 'jefedev';
  if (/\bcto\b|chief technology|chief information officer|director.{0,6}de tecnolog/.test(t)) return 'cto';
  if (/\bcio\b|gerente.{0,14}(\bti\b|tecnolog|sistemas)/.test(t)) return 'gerente';
  if (/(director|head).{0,12}(proyecto|pmo|project|program)/.test(t)) return 'dirpmo';
  if (/(gerente).{0,12}(proyecto|pmo|project|program)|program manager|\bpmo\b/.test(t)) return 'pmo';
  if (/jef[ea](\/a|\(a\))? de proyecto|project manager/.test(t) && !/shopify|operations/.test(t)) return 'jefeproy';
  if (/chief product|\bcpo\b|director.{0,8}product/.test(t)) return 'cpo';
  if (/head of product\b|jef[ea] de producto digital/.test(t)) return 'headprod';
  if (/product manager/.test(t)) return 'prodman';
  if (/product owner|business analyst \(po\)/.test(t)) return 'po';
  if (/ciber|cyber|security|seguridad de la info|seguridad inform|pentest|\bsoc\b|\biam\b|ethical|hacking|red team|offensive|\bciso\b/.test(t)) return /\bciso\b|chief information sec|director/.test(t) ? 'ciso' : /pentest|ethical|hacking|red team|offensive/.test(t) ? (/lead|l[ií]der|jef[ea]|manager/.test(t) ? 'redteam' : 'hacker') : /jef[ea]|gerente|head|manager|encargad|lead|l[ií]der/.test(t) ? 'jefeseg' : /analista|analyst/.test(t) ? 'anseg' : 'ingseg';
  if (/\bqa\b|tester|testing|pruebas|\bsdet\b|calidad de software/.test(t)) return /lead|l[ií]der|jef[ea]|manager/.test(t) ? (/jef[ea]|manager/.test(t) ? 'jefeqa' : 'liderqa') : /automat|sdet|automation/.test(t) ? 'qaauto' : 'qa';
  const ia = /\b(ai|ia|ml|llms?|genai|mlops)\b|inteligencia artificial|artificial intelligence|machine learning|agentic|generativ/;
  if (ia.test(t) && !/product|dise[nñ]|design|market|content|trainer|annotat|analista de negocio|business analyst|data scien|cient[ií]fic/.test(t)) return /chief|director/.test(t) ? 'caio' : /head|jef[ea]|manager|gerente/.test(t) ? 'jefeia' : /lead|l[ií]der/.test(t) ? 'lideria' : 'ingia';
  if (/chief data|\bcdo\b|director.{0,8}(data|datos|anal[ií]tic|analytics)/.test(t)) return 'cdo';
  if (/(jef[ea]|head|gerente|l[ií]der|\blead\b|manager).{0,16}(data|datos|\bbi\b|anal[ií]tic|analytics)|(data|\bbi\b|analytics).{0,14}(manager|lead\b)/.test(t)) return 'jefedatos';
  if (/arquitect.{0,12}dat|data architect/.test(t)) return 'arqdatos';
  if (/enterprise architect|arquitect.{0,4}empresarial/.test(t)) return 'arqemp';
  if (/arquitect|architect/.test(t) && !/l[ií]der|lead/.test(t)) return 'arquitecto';
  if (/(data|datos).{0,14}(engineer|ingenier)|(engineer|ingenier).{0,16}(datos|data)|analytics engineer/.test(t)) return 'ingdatos';
  if (/data scien|cient[ií]fic/.test(t)) return 'cientifico';
  if (/data analyst|analista.{0,14}(datos|data|\bbi\b|performance)|\bbi\b|business intelligence|power bi|analytics/.test(t)) return 'andatos';
  if (/gerente.{0,16}(infra|operaciones de ti|cloud)|head of infra/.test(t)) return 'gerinfra';
  if (/(jef[ea]|lead|l[ií]der|team lead|encargad).{0,26}infra|infra.{0,20}(lead|jef)|lead aws/.test(t)) return 'jefeinfra';
  if (/\bsre\b|site reliability|platform engineer|plataforma/.test(t)) return 'sre';
  if (/devops|devsecops|cloud engineer|ingenier.{0,12}(cloud|nube)|infra|sysadmin|administrador.{0,12}(sistema|linux|servid|cloud)/.test(t)) return 'devops';
  if (/analista (funcional|t[eé]cnico funcional|de sistemas)|business analyst|product analyst/.test(t) && !/fraud/.test(t)) return 'anfun';
  if (!tec || /analista|analyst|\bdba\b|\berp\b|network|redes|implementaci[oó]n|consultor/.test(t)) return null;
  if (/distinguished|\bfellow\b/.test(t)) return 'distinguido';
  if (/principal/.test(t) && !/lead\b/.test(t)) return 'principal';
  if (/staff/.test(t) && !/lead\b/.test(t)) return 'staff';
  if (/tech(nical)? ?lead|l[ií]der|team lead|\blead\b/.test(t)) return 'lider';
  return nivel <= 2 ? 'junior' : nivel === 3 ? 'semi' : 'senior';
}
export const texto = h => String(h ?? '').replace(/<[^>]*>/g, ' ').replace(/&(nbsp|#160);/g, ' ').replace(/&amp;/g, '&').replace(/&([a-z])(acute|tilde|uml);/gi, '$1');
const mediana = v => { v.sort((a, b) => a - b); const m = v.length >> 1; return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2; };

// avisos: lo que devuelve la API. Junior es un nivel, no un oficio: se cuenta con los juniors de todas las rutas
export function cuenta(avisos, ahora) {
  const visto = new Set(), filas = [];
  for (const { categoria, aviso } of avisos) {
    if (visto.has(aviso.id)) continue; visto.add(aviso.id);
    const a = aviso.attributes, nivel = +a.seniority?.data?.id || 3, p = puesto(a.title, categoria, nivel);
    if (!p) continue;
    const t = [a.title, a.description, a.functions, a.desirable].map(texto).join(' . '), dias = (ahora - a.published_at) / 86400;
    filas.push({ p, nivel, peru: (a.countries || []).some(c => c === 'Peru' || c === 'Remote'), ritmo: dias >= 2 && dias <= 45 ? a.applications_count / dias : null, pide: Object.keys(PIDE).filter(k => PIDE[k].test(t)) });
  }
  const res = {}, junior = f => f.nivel <= 2 && f.p !== 'practicante';
  for (const k of new Set([...filas.map(f => f.p), 'junior'])) {
    const v = filas.filter(k === 'junior' ? junior : f => f.p === k), c = {}, r = v.map(f => f.ritmo).filter(x => x !== null);
    for (const f of v) for (const x of f.pide) c[x] = (c[x] || 0) + 1;
    res[k] = { n: v.length, peru: v.filter(f => f.peru).length, ...(r.length >= 5 && { dia: Math.max(1, Math.round(mediana(r))) }), pide: Object.fromEntries(Object.entries(c).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).slice(0, 12)) };
  }
  const porRuta = {}; for (const f of filas.filter(junior)) porRuta[f.p] = (porRuta[f.p] || 0) + 1;
  return { total: filas.length, puestos: res, juniors: porRuta };
}
