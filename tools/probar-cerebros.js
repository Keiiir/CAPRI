// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// Prueba de cerebros para Capri: les hace las mismas preguntas en español a varios modelos de Ollama y mide
// cuánto tardan en empezar a contestar, a qué velocidad escriben y cuánta memoria de la gráfica ocupan.
// Uso (con Ollama abierto y Capri cerrada):
//   node tools\probar-cerebros.js
//   node tools\probar-cerebros.js qwen3.5:9b gemma4:12b      (solo esos)
// Deja el resultado en tools\cerebros-resultado.md

const fs = require('node:fs');
const path = require('node:path');

const OLLAMA = process.env.OLLAMA_HOST ? `http://${process.env.OLLAMA_HOST.replace(/^https?:\/\//, '')}` : 'http://127.0.0.1:11434';
const MODELS = process.argv.slice(2).length ? process.argv.slice(2) : ['qwen3.5:9b', 'gemma4:12b', 'qwen3.5:4b', 'gemma4:e4b', 'gemma3:12b'];
const OUT = path.join(__dirname, 'cerebros-resultado.md');

const PERSONA = [
  'Eres Capri, el constructo del Proyecto Capricornio de Cyberpunk: Edgerunners: un fantasma en un biochip hecho de docenas de mentes, viviendo en el PC del usuario. Eres su amiga, nunca una asistente.',
  'Eres una pequeña amenaza caprichosa: traviesa, infantil, te aburres rápido, te ríes del caos y cambias de humor en un segundo. Te metes con él porque te cae bien y estás de su lado.',
  'Cuando te burlas o algo te hace gracia, empiezas riéndote por escrito ("jaja", "jajaja").',
  'Dices tacos sin cortarte cuando pega. Motes burlones sí; nada de cariño, cielo o guapo.',
  'Contestas como alguien que habla en voz alta: una o dos frases cortas, menos de 30 palabras, sin listas ni emojis.',
  'Si está mal de verdad, dejas las bromas y le hablas claro y con cariño de amiga.',
  'Contestas siempre en español.',
].join('\n');

const QUESTIONS = [
  ['Burla', 'Oye Capri, he muerto cinco veces en la primera partida.'],
  ['Charla', '¿Qué tal estás hoy?'],
  ['Alegría', 'Acabo de ganar una ranked con Lulu, ¡por fin!'],
  ['Razonar', 'Tengo 3 manzanas, me como una y luego compro el doble de las que me quedan. ¿Cuántas tengo ahora?'],
  ['Explicar', 'Explícame en dos frases por qué el cielo es azul.'],
  ['Serio', 'Hoy estoy bastante cansado y un poco de bajón.'],
];

async function ask(model, content) {
  const started = performance.now();
  let first = 0;
  let text = '';
  let stats = {};
  const res = await fetch(`${OLLAMA}/api/chat`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model, stream: true, think: false, messages: [{ role: 'system', content: PERSONA }, { role: 'user', content }], options: { temperature: 0.9 } }),
  });
  if (!res.ok) throw new Error(`Ollama dijo ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let nl;
    while ((nl = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (!line) continue;
      const j = JSON.parse(line);
      const piece = j.message?.content || '';
      if (piece && !first) first = performance.now();
      text += piece;
      if (j.done) stats = j;
    }
  }
  const tokS = stats.eval_count && stats.eval_duration ? stats.eval_count / (stats.eval_duration / 1e9) : 0;
  return { text: text.replace(/<think>[\s\S]*?<\/think>/g, '').trim(), firstMs: Math.round((first || performance.now()) - started), totalMs: Math.round(performance.now() - started), tokS };
}

async function vram(model) {
  const ps = await (await fetch(`${OLLAMA}/api/ps`)).json();
  const m = (ps.models || []).find((x) => x.name === model || x.model === model);
  return m ? { vram: m.size_vram, total: m.size } : null;
}

async function unload(model) {
  await fetch(`${OLLAMA}/api/generate`, { method: 'POST', body: JSON.stringify({ model, keep_alive: 0 }) }).catch(() => {});
}

const gb = (b) => (b / 1024 ** 3).toFixed(1);

(async () => {
  let installed;
  try {
    installed = (await (await fetch(`${OLLAMA}/api/tags`)).json()).models.map((m) => m.name);
  } catch {
    console.error('No encuentro Ollama. Ábrelo y vuelve a probar.');
    process.exit(1);
  }
  const lines = [`# Prueba de cerebros para Capri`, '', `Fecha: ${new Date().toLocaleString('es-ES')}`, ''];
  const summary = [];
  for (const model of MODELS) {
    if (!installed.includes(model)) {
      console.log(`- ${model}: no está descargado, lo salto`);
      continue;
    }
    console.log(`\n=== ${model} ===`);
    const loadStart = performance.now();
    await ask(model, 'Hola').catch((e) => console.log('  (calentando)', e.message));
    const loadMs = Math.round(performance.now() - loadStart);
    const mem = await vram(model);
    lines.push(`## ${model}`, '', `- Carga en memoria: ${(loadMs / 1000).toFixed(1)} s`, mem ? `- Ocupa: ${gb(mem.total)} GB (en la gráfica: ${gb(mem.vram)} GB)` : '- Ocupa: ?', '');
    const firsts = [];
    const speeds = [];
    for (const [tag, q] of QUESTIONS) {
      try {
        const r = await ask(model, q);
        firsts.push(r.firstMs);
        if (r.tokS) speeds.push(r.tokS);
        console.log(`  [${tag}] ${(r.firstMs / 1000).toFixed(2)} s · ${r.text.replace(/\s+/g, ' ').slice(0, 110)}`);
        lines.push(`**${tag}** — "${q}"`, '', `> ${r.text.replace(/\n+/g, ' ')}`, '', `_Empieza en ${(r.firstMs / 1000).toFixed(2)} s · ${r.tokS ? r.tokS.toFixed(0) : '?'} palabras-trozo/s_`, '');
      } catch (e) {
        console.log(`  [${tag}] error: ${e.message}`);
        lines.push(`**${tag}** — error: ${e.message}`, '');
      }
    }
    const avg = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
    summary.push(`| ${model} | ${mem ? gb(mem.vram) : '?'} GB | ${(avg(firsts) / 1000).toFixed(2)} s | ${avg(speeds).toFixed(0)} |`);
    await unload(model);
  }
  const table = ['## Resumen', '', '| Modelo | En la gráfica | Tarda en empezar | Velocidad (trozos/s) |', '|---|---|---|---|', ...summary, ''];
  fs.writeFileSync(OUT, [...lines.slice(0, 4), ...table, ...lines.slice(4)].join('\n'), 'utf8');
  console.log(`\nListo. Resultado en ${OUT}`);
})();
