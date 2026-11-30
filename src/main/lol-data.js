'use strict';

// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.

// League of Legends' static data, from Riot's Data Dragon: champions, items, runes and summoner spells, in your
// language, kept on disk per version so it's fetched once a patch. Also what each item is for a build (a starter,
// boots, the support item, a finished item) and the icons, served to her window through capri://lol/...

const fs = require('node:fs');
const path = require('node:path');

const DDRAGON = 'https://ddragon.leagueoflegends.com';
const LOCALES = { es: 'es_ES', en: 'en_US', fr: 'fr_FR', pt: 'pt_BR', ru: 'ru_RU' };

// The stat shards aren't in Data Dragon: their ids and what they give
const SHARDS = {
  5008: { es: 'Fuerza adaptativa', en: 'Adaptive force' },
  5005: { es: 'Velocidad de ataque', en: 'Attack speed' },
  5007: { es: 'Aceleración de habilidad', en: 'Ability haste' },
  5010: { es: 'Velocidad de movimiento', en: 'Move speed' },
  5001: { es: 'Vida escalada', en: 'Scaling health' },
  5011: { es: 'Vida', en: 'Health' },
  5013: { es: 'Tenacidad', en: 'Tenacity' },
};

let dir = null;      // where it's kept
let fetcher = fetch; // net.fetch from main.js (the system's proxy and certificates)
let data = null;     // { version, patch, lang, champions, items, runes, spells, kinds }
let loading = null;

function init(options = {}) {
  dir = options.dir;
  if (options.fetch) fetcher = options.fetch;
}

async function getJson(url) {
  // the time limit kept here too: a fetch that ignores the signal (a proxy that never answers) can't hang her builds
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Data Dragon took too long')), 20000); });
  const res = await Promise.race([fetcher(url, { signal: AbortSignal.timeout(20000) }), late]).finally(() => clearTimeout(timer));
  if (!res.ok) throw new Error(`Data Dragon ${res.status}`);
  return res.json();
}

// One file of a version, from disk if it's there
async function file(version, locale, name) {
  const local = path.join(dir, version, locale, `${name}.json`);
  try {
    return JSON.parse(fs.readFileSync(local, 'utf8'));
  } catch { /* not yet */ }
  const json = await getJson(`${DDRAGON}/cdn/${version}/data/${locale}/${name}.json`);
  fs.mkdirSync(path.dirname(local), { recursive: true });
  fs.writeFileSync(local, JSON.stringify(json));
  return json;
}

const patchOf = (version) => String(version).split('.').slice(0, 2).join('.');

// What each item is, for a build: 'start' (bought in the first shop), 'boots' (finished boots), 'support' (the
// support quest's upgrades), 'legendary' (a finished item), or nothing (components, consumables, trinkets)
function kindsOf(items) {
  const kinds = {};
  const support = new Set();
  for (const it of Object.values(items)) {
    if (it.tags?.includes('GoldPer') && it.tags?.includes('Lane')) (it.into || []).forEach((id) => support.add(String(id)));
  }
  for (const [id, it] of Object.entries(items)) {
    if (!it.maps?.['11']) continue;
    const tags = it.tags || [];
    if (support.has(id)) kinds[id] = 'support';
    else if (tags.includes('Boots') && (it.from || []).includes('1001')) kinds[id] = 'boots';
    else if (tags.includes('Trinket') || tags.includes('Consumable') && !tags.includes('Lane')) continue;
    else if (!it.into?.length && it.gold?.purchasable && it.gold.total >= 2000 && !tags.includes('Boots')) kinds[id] = 'legendary';
  }
  return kinds;
}

async function load(lang = 'es') {
  const locale = LOCALES[lang] || LOCALES.en;
  if (data && data.locale === locale) return data;
  if (loading) return loading;
  loading = (async () => {
    let version;
    try {
      [version] = await getJson(`${DDRAGON}/api/versions.json`);
    } catch (err) {
      // offline: the newest version already on disk
      version = fs.existsSync(dir) ? fs.readdirSync(dir).filter((v) => /^\d+\.\d+\.\d+$/.test(v)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).pop() : null;
      if (!version) throw err;
    }
    const [champion, item, runes, summoner] = await Promise.all(['champion', 'item', 'runesReforged', 'summoner'].map((n) => file(version, locale, n)));
    const champions = {};
    for (const c of Object.values(champion.data)) champions[c.key] = { id: Number(c.key), key: c.id, name: c.name, image: c.image.full };
    const perks = {};
    const styles = {};
    for (const s of runes) {
      styles[s.id] = { id: s.id, name: s.name, icon: s.icon };
      for (const slot of s.slots) for (const r of slot.runes) perks[r.id] = { id: r.id, name: r.name, icon: r.icon, style: s.id };
    }
    for (const [id, names] of Object.entries(SHARDS)) perks[id] = { id: Number(id), name: names[lang] || names.en, shard: true };
    const spells = {};
    for (const s of Object.values(summoner.data)) spells[s.key] = { id: Number(s.key), key: s.id, name: s.name, image: s.image.full };
    const items = {};
    for (const [id, it] of Object.entries(item.data)) items[id] = { id: Number(id), name: it.name, image: it.image.full, gold: it.gold?.total || 0 };
    data = { version, patch: patchOf(version), locale, lang, champions, items, perks, styles, runes, spells, kinds: kindsOf(item.data) };
    return data;
  })().finally(() => { loading = null; });
  return loading;
}

const current = () => data;

// capri://lol/<kind>/<id>.png -> its icon, fetched once from Data Dragon and kept on disk. Only these kinds and
// plain ids: nothing else can be asked of Data Dragon through it.
const ICON = /^\/(champion|item|spell|perk|style)\/(\d{1,6})\.png$/;
async function icon(pathname) {
  const m = ICON.exec(pathname);
  if (!m || !data) return null;
  const [, kind, id] = m;
  let url = null;
  if (kind === 'champion' && data.champions[id]) url = `${DDRAGON}/cdn/${data.version}/img/champion/${data.champions[id].image}`;
  if (kind === 'item' && data.items[id]) url = `${DDRAGON}/cdn/${data.version}/img/item/${data.items[id].image}`;
  if (kind === 'spell' && data.spells[id]) url = `${DDRAGON}/cdn/${data.version}/img/spell/${data.spells[id].image}`;
  if (kind === 'perk' && data.perks[id]?.icon) url = `${DDRAGON}/cdn/img/${data.perks[id].icon}`;
  if (kind === 'style' && data.styles[id]) url = `${DDRAGON}/cdn/img/${data.styles[id].icon}`;
  if (!url) return null;
  const local = path.join(dir, 'img', data.version, kind, `${id}.png`);
  try {
    return fs.readFileSync(local);
  } catch { /* not yet */ }
  const res = await fetcher(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) return null;
  const bytes = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(local), { recursive: true });
  fs.writeFileSync(local, bytes);
  return bytes;
}

module.exports = { init, load, current, icon, kindsOf, patchOf, SHARDS };
