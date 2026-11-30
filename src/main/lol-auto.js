'use strict';

// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.

// The build in champ select, like OP.GG's desktop app: when you lock in a champion she puts its runes in a page of
// her own, sets the two summoner spells (Flash stays on the key you keep it on) and adds an item set for the shop,
// all from her statistics (lol-stats.js). Only before the match, through the client's local API (lol.js), as Riot
// allows: nothing is done in the game itself. During champ select and the match she also keeps what's going on
// (your pick, the other picks, and in the match each player's items and score, from the game's local Live Client
// Data API) for her chat, so you can ask her about the matchup.

const https = require('node:https');
const lol = require('./lol');
const stats = require('./lol-stats');
const lolData = require('./lol-data');

const POLL_MS = 2500;
const AWAY_MS = 20000; // the client isn't open: look again in a while
const PAGE = 'CAPRI';  // her rune pages and item sets start with this

let timer = null;
let options = { runes: () => true, items: () => true, lang: () => 'es' };
let onBuild = () => {};   // (build shown) => void, to her window
let onContext = () => {}; // (what's going on) => void, for her chat
let applied = null;       // 'champ:role' already done in this champ select
let wanted = null;        // { champion, role }: the lane you asked for ("Seraphine top"), used when you lock it in
let currentChamp = null;  // your pick (or the one you're hovering) in champ select, or in the match
let lastChamp = null;     // the last champion whose build was shown
let lastContext = '';
let awayUntil = 0;

const ROLE = { top: 'TOP', jungle: 'JUNGLE', middle: 'MIDDLE', bottom: 'BOTTOM', utility: 'UTILITY' };

function start(opts = {}) {
  options = { ...options, ...opts };
  if (opts.onBuild) onBuild = opts.onBuild;
  if (opts.onContext) onContext = opts.onContext;
  if (!timer) timer = setInterval(() => tick().catch(() => {}), POLL_MS);
}

function stop() {
  clearInterval(timer);
  timer = null;
}

let ticking = false;
async function tick() {
  if (ticking || Date.now() < awayUntil) return;
  ticking = true;
  try {
    const phase = (await lol.call('GET', '/lol-gameflow/v1/gameflow-phase')).data;
    if (phase === 'ChampSelect') await champSelect();
    else if (phase === 'InProgress') await inGame();
    else {
      applied = null;
      wanted = null;
      currentChamp = null;
      context(null);
    }
  } catch (err) {
    if (err.code === 'client') {
      awayUntil = Date.now() + AWAY_MS;
      applied = null;
      wanted = null;
      currentChamp = null;
      context(null);
    }
  } finally {
    ticking = false;
  }
}

function context(info) {
  const text = info ? JSON.stringify(info) : '';
  if (text === lastContext) return;
  lastContext = text;
  onContext(info);
}

// ---------- champ select ----------

async function champSelect() {
  const session = (await lol.call('GET', '/lol-champ-select/v1/session')).data;
  if (!session?.myTeam) return;
  const me = session.myTeam.find((p) => p.cellId === session.localPlayerCellId);
  if (!me) return;
  const role = ROLE[String(me.assignedPosition || '').toLowerCase()] || null;
  const enemies = (session.theirTeam || []).map((p) => ({ champion: p.championId || null, role: ROLE[String(p.assignedPosition || '').toLowerCase()] || null })).filter((p) => p.champion);
  const allies = session.myTeam.filter((p) => p.cellId !== me.cellId && p.championId).map((p) => ({ champion: p.championId, role: ROLE[String(p.assignedPosition || '').toLowerCase()] || null }));
  const locked = (session.actions || []).flat().some((a) => a.actorCellId === me.cellId && a.type === 'pick' && a.completed);
  const champion = me.championId || null;
  currentChamp = champion || me.championPickIntent || null;
  if (wanted && champion && wanted.champion !== champion) wanted = null; // you locked another one: your lane again
  // the lane you asked for, or the one you were given; in blind pick (none), the champion's usual one
  const lane = wanted?.role || role;
  const b = champion ? stats.build(champion, lane, { strict: Boolean(lane) }) : null;
  const named = (list) => list.map((p) => ({ ...p, name: champName(p.champion) }));
  context({
    phase: 'champselect', champion, name: champName(champion), role: b?.role || lane, allies: named(allies), enemies: named(enemies), build: summary(b),
    vs: enemies.map((e) => ({ champion: e.champion, name: champName(e.champion), role: e.role, ...(b?.vs.find((v) => v.champion === e.champion) || {}) })),
  });
  if (!champion || !locked) return;
  const key = `${champion}:${lane}`;
  if (applied === key) return;
  applied = key;
  // no numbers for that lane: said, never another lane's runes in its place
  if (!b) return onBuild(withMissing(stats.missing(champion, lane)));
  lastChamp = champion;
  const done = await put(b, me);
  return onBuild({ ...withNames(b), done });
}

// Runes, spells (only in champ select, with `me`) and the item set, as her menu allows
async function put(b, me) {
  const done = { runes: false, spells: false, items: false };
  if (options.runes()) {
    done.runes = await setRunes(b).catch(() => false);
    if (me) done.spells = await setSpells(b, me).catch(() => false);
  }
  if (options.items()) done.items = await setItems(b).catch(() => false);
  return done;
}

// A lane asked for ("Capri, Seraphine top", "ponme runas de top", a button in her panel). In champ select it's put in
// right away if that's your champion (picked or hovered), or when you lock it in; with the client open otherwise, the
// runes and the item set (spells only exist in champ select). Resolves with what happened, for her line:
// { ok, champion, role, done, pending, phase } or the missing lane ({ ok: false, missing, roles, usual }).
async function apply(champion, role = null, { quiet = true } = {}) {
  champion = Number(champion);
  const b = stats.build(champion, role, { strict: Boolean(role) });
  if (!b) {
    const m = withMissing(stats.missing(champion, role));
    onBuild({ ...m, asked: quiet });
    return { ok: false, ...m };
  }
  lastChamp = champion;
  let phase = null;
  try { phase = (await lol.call('GET', '/lol-gameflow/v1/gameflow-phase')).data; } catch { /* the client isn't open */ }
  let done = null;
  let pending = false;
  if (phase === 'ChampSelect') {
    wanted = { champion, role: b.role };
    const session = (await lol.call('GET', '/lol-champ-select/v1/session').catch(() => null))?.data;
    const me = session?.myTeam?.find((p) => p.cellId === session.localPlayerCellId);
    const mine = me && (me.championId || me.championPickIntent);
    if (mine === champion) {
      applied = `${champion}:${b.role}`;
      done = await put(b, me);
    } else pending = true;
  } else if (phase && phase !== 'InProgress') {
    done = await put(b, null);
  }
  onBuild({ ...withNames(b), done, pending, asked: quiet });
  return { ok: true, champion, name: champName(champion), role: b.role, done, pending, phase };
}

const withMissing = (m) => ({ ...m, name: champName(m.champion), names: { champions: { [m.champion]: champName(m.champion) } } });

// A rune page of her own: the old one of hers replaced; with no room for another, the page in use is overwritten
async function setRunes(b) {
  const rune = b.runes[0];
  if (!rune) return false;
  const champ = lolData.current()?.champions[b.champion]?.name || '';
  const page = { name: `${PAGE} ${champ}`.trim(), primaryStyleId: rune.primary, subStyleId: rune.sub, selectedPerkIds: rune.perks, current: true };
  const pages = (await lol.call('GET', '/lol-perks/v1/pages')).data;
  const list = Array.isArray(pages) ? pages : [];
  for (const old of list.filter((p) => String(p.name || '').startsWith(PAGE) && p.isDeletable)) {
    await lol.call('DELETE', `/lol-perks/v1/pages/${Number(old.id)}`);
  }
  let res = await lol.call('POST', '/lol-perks/v1/pages', page);
  if (res.status >= 300) {
    // the page limit: the current page, if it can be edited, becomes hers
    const now = (await lol.call('GET', '/lol-perks/v1/currentpage')).data;
    if (!now?.isEditable) return false;
    res = await lol.call('PUT', `/lol-perks/v1/pages/${Number(now.id)}`, { ...page, id: now.id });
  }
  return res.status < 300;
}

// The two spells, Flash kept on the key it's on now (D or F)
async function setSpells(b, me) {
  const pair = b.spells[0]?.ids;
  if (!pair || pair.length !== 2) return false;
  let [a, c] = pair;
  const FLASH = 4;
  if (pair.includes(FLASH)) {
    const other = a === FLASH ? c : a;
    [a, c] = me.spell2Id === FLASH ? [other, FLASH] : [FLASH, other];
  }
  const res = await lol.call('PATCH', '/lol-champ-select/v1/session/my-selection', { spell1Id: a, spell2Id: c });
  return res.status < 300;
}

// An item set for this champion in the shop: starting items, boots, support item, core, and the 4th and 5th options
async function setItems(b) {
  const d = lolData.current();
  const summoner = (await lol.call('GET', '/lol-summoner/v1/current-summoner')).data;
  const id = Number(summoner?.summonerId);
  if (!id) return false;
  const res = await lol.call('GET', `/lol-item-sets/v1/item-sets/${id}/sets`);
  const sets = res.data && Array.isArray(res.data.itemSets) ? res.data : { itemSets: [], timestamp: 0 };
  const items = (ids) => ids.filter(Boolean).map((x) => ({ id: String(x), count: 1 }));
  const pct = (x) => `${Math.round(x.wr * 100)}%`;
  const t = {
    es: { start: 'Iniciales', boots: 'Botas', support: 'Objeto de apoyo', core: 'Objetos clave', four: 'Objeto 4', five: 'Objeto 5' },
    en: { start: 'Starting items', boots: 'Boots', support: 'Support item', core: 'Core items', four: 'Item 4', five: 'Item 5' },
  }[options.lang() === 'es' ? 'es' : 'en'];
  const blocks = [
    b.start[0] && { type: `${t.start} · WR ${pct(b.start[0])}`, items: items(b.start[0].ids) },
    b.boots.length && { type: t.boots, items: items(b.boots.slice(0, 3).map((x) => x.id)) },
    b.support.length && { type: t.support, items: items(b.support.slice(0, 3).map((x) => x.id)) },
    b.core[0] && { type: `${t.core} · WR ${pct(b.core[0])}`, items: items(b.core[0].ids) },
    b.item4.length && { type: t.four, items: items(b.item4.slice(0, 4).map((x) => x.id)) },
    b.item5.length && { type: t.five, items: items(b.item5.slice(0, 4).map((x) => x.id)) },
  ].filter(Boolean).map((blk) => ({ ...blk, hideIfSummonerSpell: '', showIfSummonerSpell: '' }));
  const champ = d?.champions[b.champion]?.name || '';
  const mine = {
    title: `${PAGE} · ${champ} ${b.priority ? `(${b.priority.key})` : ''}`.trim(),
    associatedChampions: [b.champion], associatedMaps: [11], blocks,
    map: 'any', mode: 'any', preferredItemSlots: [], sortrank: 0, startedFrom: 'blank', type: 'custom',
    uid: `capri-${b.champion}`,
  };
  const body = { ...sets, accountId: id, itemSets: [...sets.itemSets.filter((s) => !String(s.title || '').startsWith(PAGE)), mine] };
  const put = await lol.call('PUT', `/lol-item-sets/v1/item-sets/${id}/sets`, body);
  return put.status < 300;
}

// ---------- in the match ----------

// The game's own local API (port 2999), on this PC: who's who, with items, level and score
function liveClient() {
  return new Promise((resolve) => {
    const req = https.get({ host: '127.0.0.1', port: 2999, path: '/liveclientdata/allgamedata', rejectUnauthorized: false, timeout: 2000 }, (res) => {
      let text = '';
      res.on('data', (d) => { text += d; });
      res.on('end', () => {
        try { resolve(JSON.parse(text)); } catch { resolve(null); }
      });
    });
    req.on('timeout', () => req.destroy());
    req.on('error', () => resolve(null));
  });
}

async function inGame() {
  const game = await liveClient();
  if (!game?.allPlayers) return;
  const d = lolData.current();
  const byName = {};
  for (const c of Object.values(d?.champions || {})) byName[c.name] = c.id;
  const meName = game.activePlayer?.riotId || game.activePlayer?.summonerName;
  const meP = game.allPlayers.find((p) => p.riotId === meName || p.summonerName === meName);
  const players = game.allPlayers.map((p) => ({
    champion: byName[p.championName] || null,
    championName: p.championName,
    ally: meP ? p.team === meP.team : null,
    me: p === meP,
    role: ROLE[String(p.position || '').toLowerCase()] || null,
    level: p.level,
    kda: `${p.scores?.kills || 0}/${p.scores?.deaths || 0}/${p.scores?.assists || 0}`,
    cs: p.scores?.creepScore || 0,
    items: (p.items || []).map((i) => i.displayName).filter(Boolean),
  }));
  const mine = players.find((p) => p.me);
  if (mine?.champion) currentChamp = mine.champion;
  const b = mine?.champion ? stats.build(mine.champion, mine.role) : null;
  context({ phase: 'ingame', minute: Math.floor((game.gameData?.gameTime || 0) / 60), champion: mine?.champion || null, name: mine?.championName || null, role: b?.role || mine?.role || null, players, build: summary(b) });
}

// ---------- names ----------

const champName = (id) => lolData.current()?.champions[id]?.name || null;

// The names of everything in a build, in your language, for her window
function withNames(b) {
  const d = lolData.current();
  if (!b || !d) return b;
  const items = {};
  const perks = {};
  const spells = {};
  const styles = {};
  const champs = {};
  const addItem = (id) => { if (d.items[id]) items[id] = d.items[id].name; };
  b.start?.forEach((x) => x.ids.forEach(addItem));
  [...(b.boots || []), ...(b.support || []), ...(b.item4 || []), ...(b.item5 || [])].forEach((x) => addItem(x.id));
  b.core?.forEach((x) => x.ids.forEach(addItem));
  b.runes?.forEach((r) => {
    r.perks.forEach((id) => { if (d.perks[id]) perks[id] = d.perks[id].name; });
    [r.primary, r.sub].forEach((id) => { if (d.styles[id]) styles[id] = d.styles[id].name; });
  });
  b.spells?.forEach((x) => x.ids.forEach((id) => { if (d.spells[id]) spells[id] = d.spells[id].name; }));
  champs[b.champion] = champName(b.champion);
  b.vs?.slice(0, 40).forEach((v) => { champs[v.champion] = champName(v.champion); });
  return { ...b, names: { items, perks, spells, styles, champions: champs } };
}

// ---------- for her chat ----------

// The build, in names, short enough for her chat
function summary(b) {
  if (!b) return null;
  const d = lolData.current();
  const item = (id) => d?.items[id]?.name || String(id);
  const perk = (id) => d?.perks[id]?.name || String(id);
  const spell = (id) => d?.spells[id]?.name || String(id);
  const pct = (x) => Math.round(x * 100);
  return {
    patch: b.patch, games: b.games, wr: pct(b.wr),
    runes: b.runes[0] ? b.runes[0].perks.slice(0, 6).map(perk) : [],
    spells: b.spells[0] ? b.spells[0].ids.map(spell) : [],
    start: b.start[0] ? b.start[0].ids.map(item) : [],
    boots: b.boots[0] ? item(b.boots[0].id) : null,
    support: b.support[0] ? item(b.support[0].id) : null,
    core: b.core[0] ? b.core[0].ids.map(item) : [],
    situational: [...new Map([...b.item4.slice(0, 4), ...b.item5.slice(0, 4)].map((x) => [x.id, x])).values()].slice(0, 6).map((x) => `${item(x.id)} (WR ${pct(x.wr)}%, ${x.games})`),
    skills: b.priority?.key || null,
  };
}

// The build shown again (asked by voice, or her menu): the last pick, or the champion asked for; a lane asked for is
// that lane or nothing
function showBuild(champion, role = null) {
  const b = stats.build(champion, role, { strict: Boolean(role) });
  if (b) lastChamp = Number(champion);
  onBuild(b ? { ...withNames(b), done: null, asked: true } : { ...withMissing(stats.missing(champion, role)), asked: true });
  return b ? { ok: true, champion: Number(champion), name: champName(champion), role: b.role } : { ok: false, ...withMissing(stats.missing(champion, role)) };
}

// The champion "ponme runas de top" is about: your pick in champ select or the match, or the last build shown
const currentChampion = () => currentChamp || lastChamp;

module.exports = { start, stop, showBuild, apply, currentChampion, summary };
