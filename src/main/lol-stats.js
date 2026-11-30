'use strict';

// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.

// Build statistics of her own, the way OP.GG makes them: ranked solo/duo matches of Diamond and above in EUW, read
// through the Riot API (riot.js) with your key, added up per champion and role for the current patch. From them, the
// build for a pick: runes, summoner spells, starting items, boots, the support item, the core items, the 4th and 5th
// item, the skill order, and how the champion does against each lane opponent. With win rate (WR) and pick rate (PR).
//
// Only counts are kept, on this PC: champions, items and runes. No player's name or id is stored; the ids of the
// matches already read are, so none is counted twice.

const fs = require('node:fs');
const path = require('node:path');
const riot = require('./riot');
const lolData = require('./lol-data');

const ROLES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'];
const FIRST_SHOP_MS = 90 * 1000; // what's bought before 1:30 is the start
const SAVE_EVERY = 10;          // matches between saves
const LADDER = [
  ['CHALLENGER'], ['GRANDMASTER'], ['MASTER'],
  ['DIAMOND', 'I'], ['DIAMOND', 'II'], ['DIAMOND', 'III'], ['DIAMOND', 'IV'],
];

let dir = null;
let stats = null; // { patch, matches, champs: { 'champ:ROLE': {...} } }
let seen = null;  // Set of match ids of this patch
let dirty = 0;

function init(options = {}) {
  dir = options.dir;
}

// ---------- storage ----------

const file = (patch, name) => path.join(dir, `${patch}.${name}.json`);

function open(patch) {
  if (stats?.patch === patch) return stats;
  save();
  olderCache.clear(); // the patch that was being filled may be an earlier one now
  try {
    stats = JSON.parse(fs.readFileSync(file(patch, 'stats'), 'utf8'));
  } catch {
    stats = { patch, matches: 0, champs: {} };
  }
  try {
    seen = new Set(JSON.parse(fs.readFileSync(file(patch, 'seen'), 'utf8')));
  } catch {
    seen = new Set();
  }
  return stats;
}

function save() {
  if (!stats || !dirty || !dir) return;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file(stats.patch, 'stats'), JSON.stringify(stats));
  fs.writeFileSync(file(stats.patch, 'seen'), JSON.stringify([...seen]));
  dirty = 0;
}

// ---------- reading one match ----------

const bump = (bag, key, win) => {
  if (key === null || key === undefined || key === '') return;
  const b = bag[key] || (bag[key] = { g: 0, w: 0 });
  b.g += 1;
  if (win) b.w += 1;
};

const runeKey = (perks) => {
  const [main, sub] = perks?.styles || [];
  if (!main || !sub) return null;
  const s = perks.statPerks || {};
  return [main.style, main.selections.map((x) => x.perk).join(','), sub.style, sub.selections.map((x) => x.perk).join(','), [s.offense, s.flex, s.defense].join(',')].join('|');
};

// What each player bought, in order, from the match's timeline: [{ id, at }], undone purchases taken out
function purchases(timeline) {
  const bought = {};
  for (const frame of timeline?.info?.frames || []) {
    for (const e of frame.events || []) {
      const list = bought[e.participantId] || (bought[e.participantId] = []);
      if (e.type === 'ITEM_PURCHASED') list.push({ id: String(e.itemId), at: e.timestamp });
      if (e.type === 'ITEM_UNDO' && e.beforeId) {
        const i = list.map((x) => x.id).lastIndexOf(String(e.beforeId));
        if (i >= 0) list.splice(i, 1);
      }
    }
  }
  return bought;
}

// The order skills were levelled: "QWEQQRQWQWRWWEE"
function skillOrders(timeline) {
  const order = {};
  for (const frame of timeline?.info?.frames || []) {
    for (const e of frame.events || []) {
      if (e.type === 'SKILL_LEVEL_UP' && e.levelUpType === 'NORMAL' && e.skillSlot >= 1 && e.skillSlot <= 4) {
        order[e.participantId] = (order[e.participantId] || '') + 'QWER'[e.skillSlot - 1];
      }
    }
  }
  return order;
}

// Which basic skill is maxed first, second, third: "Q>W>E"
function priority(order) {
  const ranks = { Q: 0, W: 0, E: 0 };
  const done = [];
  for (const k of order) {
    if (!(k in ranks)) continue;
    ranks[k] += 1;
    if (ranks[k] === 5) done.push(k);
  }
  for (const k of Object.keys(ranks).sort((a, b) => ranks[b] - ranks[a])) if (!done.includes(k)) done.push(k);
  return done.join('>');
}

// Adds one match to the counts. Returns false if it isn't one to count (another patch, a remake, no positions).
function add(match, timeline, kinds) {
  const info = match?.info;
  if (!info || info.queueId !== 420 || info.gameDuration < 15 * 60) return false;
  const patch = lolData.patchOf(info.gameVersion);
  if (patch !== stats.patch) return false;
  const players = info.participants || [];
  if (players.some((p) => !ROLES.includes(p.teamPosition))) return false;
  const bought = purchases(timeline);
  const skills = skillOrders(timeline);
  for (const p of players) {
    const key = `${p.championId}:${p.teamPosition}`;
    const c = stats.champs[key] || (stats.champs[key] = { g: 0, w: 0, runes: {}, spells: {}, start: {}, boots: {}, support: {}, core: {}, item4: {}, item5: {}, skills: {}, priority: {}, vs: {} });
    const win = Boolean(p.win);
    c.g += 1;
    if (win) c.w += 1;
    bump(c.runes, runeKey(p.perks), win);
    bump(c.spells, [p.summoner1Id, p.summoner2Id].sort((a, b) => a - b).join(','), win);
    const list = bought[p.participantId] || [];
    bump(c.start, list.filter((x) => x.at <= FIRST_SHOP_MS && kinds[x.id] !== 'boots').map((x) => x.id).sort().join(','), win);
    bump(c.boots, list.find((x) => kinds[x.id] === 'boots')?.id, win);
    bump(c.support, list.find((x) => kinds[x.id] === 'support')?.id, win);
    const legendary = [...new Set(list.filter((x) => kinds[x.id] === 'legendary').map((x) => x.id))];
    if (legendary.length >= 3) bump(c.core, legendary.slice(0, 3).join(','), win);
    bump(c.item4, legendary[3], win);
    bump(c.item5, legendary[4], win);
    const order = skills[p.participantId] || '';
    if (order.length >= 15) {
      bump(c.skills, order.slice(0, 15), win);
      bump(c.priority, priority(order.slice(0, 18)), win);
    }
    const enemy = players.find((o) => o.teamId !== p.teamId && o.teamPosition === p.teamPosition);
    if (enemy) bump(c.vs, enemy.championId, win);
  }
  stats.matches += 1;
  dirty += 1;
  return true;
}

// ---------- the build for a pick ----------

const rate = (b, total) => ({ games: b.g, wr: b.g ? b.w / b.g : 0, pr: total ? b.g / total : 0 });

// The options of a bag, most played first; `min` games to be shown at all
function ranked(bag, total, min = 1) {
  return Object.entries(bag || {}).filter(([, b]) => b.g >= min).sort((a, b) => b[1].g - a[1].g || b[1].w / b[1].g - a[1].w / a[1].g)
    .map(([key, b]) => ({ key, ...rate(b, total) }));
}

// The role a champion is played in most, of those in the statistics
function roleOf(champion, pool = stats) {
  let best = null;
  for (const role of ROLES) {
    const c = pool?.champs[`${champion}:${role}`];
    if (c && (!best || c.g > best.g)) best = { role, g: c.g };
  }
  return best?.role || null;
}

// The counts to use for a pick: this patch's, or early in a patch (under ENOUGH games) the newest earlier one that has them.
// `exact`: only the games in that very role count (a lane asked for), not the champion's usual one.
const ENOUGH = 30;
const MIN_ROLE = 5; // games in a lane to give a build for it at all
const olderCache = new Map(); // earlier patches don't change: read once
function olderPool(patch) {
  if (!olderCache.has(patch)) {
    let pool = null;
    try { pool = JSON.parse(fs.readFileSync(file(patch, 'stats'), 'utf8')); } catch { /* unreadable */ }
    olderCache.set(patch, pool);
  }
  return olderCache.get(patch);
}
function poolFor(champion, role, exact = false) {
  const games = (pool) => {
    const r = ROLES.includes(role) && (exact || pool?.champs[`${champion}:${role}`]) ? role : roleOf(champion, pool);
    return (r && pool?.champs[`${champion}:${r}`]?.g) || 0;
  };
  if (!stats || games(stats) >= ENOUGH || !dir) return stats;
  let older = [];
  try {
    older = fs.readdirSync(dir).map((f) => /^(\d+\.\d+)\.stats\.json$/.exec(f)?.[1]).filter((p) => p && p !== stats.patch)
      .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));
  } catch { /* none */ }
  for (const patch of older) {
    const pool = olderPool(patch);
    if (pool && games(pool) >= ENOUGH) return pool;
  }
  return stats;
}

// The games of a champion in each lane, from the counts a build for that lane would use: { TOP: 12, JUNGLE: 0, … }
function roles(champion) {
  const out = {};
  for (const role of ROLES) out[role] = poolFor(champion, role, true)?.champs[`${champion}:${role}`]?.g || 0;
  return out;
}

// What she says when there's no build for that lane: { champion, role, missing, roles, usual }
function missing(champion, role = null) {
  const counts = roles(champion);
  const usual = ROLES.filter((r) => r !== role && counts[r] >= MIN_ROLE).sort((a, b) => counts[b] - counts[a])[0] || null;
  return { champion: Number(champion), role, missing: true, roles: counts, usual };
}

// { champion, role, games, wr, pr, runes, spells, start, boots, support, core, item4, item5, skills, priority, vs }
// or null without numbers for that pick. `role`: the lane you were given (null: the champion's usual one).
// `strict`: that lane or nothing (a lane you were assigned or asked for): never another lane's build in its place.
function build(champion, role = null, { strict = false } = {}) {
  const exact = strict && ROLES.includes(role);
  const pool = poolFor(champion, role, exact);
  if (!pool) return null;
  const r = exact || (ROLES.includes(role) && pool.champs[`${champion}:${role}`]) ? role : roleOf(champion, pool);
  const c = r && pool.champs[`${champion}:${r}`];
  if (!c || (exact && c.g < MIN_ROLE)) return null;
  const min = Math.max(2, Math.round(c.g * 0.02));
  const runeOf = (key) => {
    const [main, mainPerks, sub, subPerks, shards] = key.split('|');
    return { primary: Number(main), sub: Number(sub), perks: [...mainPerks.split(','), ...subPerks.split(','), ...shards.split(',')].map(Number) };
  };
  return {
    patch: pool.patch,
    champion: Number(champion),
    role: r,
    games: c.g,
    wr: c.g ? c.w / c.g : 0,
    pr: pool.matches ? c.g / pool.matches : 0, // in how many of the matches read it was picked in that role
    runes: ranked(c.runes, c.g, min).slice(0, 3).map((x) => ({ ...x, ...runeOf(x.key) })),
    spells: ranked(c.spells, c.g, min).slice(0, 2).map((x) => ({ ...x, ids: x.key.split(',').map(Number) })),
    start: ranked(c.start, c.g, min).slice(0, 2).map((x) => ({ ...x, ids: x.key.split(',').filter(Boolean).map(Number) })),
    boots: ranked(c.boots, c.g, min).slice(0, 4).map((x) => ({ ...x, id: Number(x.key) })),
    support: ranked(c.support, c.g, min).slice(0, 3).map((x) => ({ ...x, id: Number(x.key) })),
    core: ranked(c.core, c.g, min).slice(0, 6).map((x) => ({ ...x, ids: x.key.split(',').map(Number) })),
    item4: ranked(c.item4, c.g, min).slice(0, 6).map((x) => ({ ...x, id: Number(x.key) })),
    item5: ranked(c.item5, c.g, min).slice(0, 6).map((x) => ({ ...x, id: Number(x.key) })),
    skills: ranked(c.skills, c.g, 1)[0] || null,
    priority: ranked(c.priority, c.g, 1)[0] || null,
    vs: ranked(c.vs, c.g, 1).map((x) => ({ ...x, champion: Number(x.key) })),
    roles: roles(champion),
  };
}

// How a pick does against one lane opponent: { games, wr } or null
function matchup(champion, enemy, role = null) {
  const b = build(champion, role);
  return b?.vs.find((v) => v.champion === Number(enemy)) || null;
}

// ---------- collecting ----------

let running = false;
let stopAsked = false;
let paused = () => false; // () => true while you play (main.js)
let status = { state: 'idle', matches: 0, patch: null, error: null };
let onStatus = () => {};

function setStatus(change) {
  status = { ...status, ...change };
  onStatus(status);
}

const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Reads matches until stopped: the ladder a tier at a time, each player's latest ranked matches, every match not read
// yet (with its timeline). Pauses while you play. Stops on a missing or expired key, and says why.
async function collect(options = {}) {
  if (running) return;
  running = true;
  stopAsked = false;
  if (options.paused) paused = options.paused;
  if (options.onStatus) onStatus = options.onStatus;
  try {
    const { patch, kinds } = await lolData.load(options.lang || 'es');
    open(patch);
    setStatus({ state: 'running', patch, matches: stats.matches, error: null });
    const since = Math.floor(Date.now() / 1000) - 14 * 24 * 3600; // a patch lasts two weeks
    while (!stopAsked) {
      for (const [tier, division] of LADDER) {
        if (stopAsked) break;
        for (let page = 1; page <= (division ? 3 : 1) && !stopAsked; page++) {
          const players = shuffle(await riot.ladder(tier, division, page));
          if (!players.length) break;
          for (const puuid of players) {
            if (stopAsked) break;
            while (paused() && !stopAsked) {
              setStatus({ state: 'paused' });
              await sleep(15000);
            }
            if (status.state !== 'running') setStatus({ state: 'running' });
            let ids = [];
            try {
              ids = await riot.matchIds(puuid, { count: 20, startTime: since });
              if (!Array.isArray(ids)) ids = [];
            } catch (err) {
              if (err.code === 'key') throw err;
              continue;
            }
            for (const id of ids) {
              if (stopAsked || seen.has(id)) continue;
              seen.add(id);
              try {
                const m = await riot.match(id);
                // a newer patch is out: start counting it
                const p = lolData.patchOf(m.info?.gameVersion || '');
                if (p && p !== stats.patch && p.localeCompare(stats.patch, 'en', { numeric: true }) > 0) {
                  save();
                  open(p);
                  seen.add(id);
                  setStatus({ patch: p, matches: stats.matches });
                }
                // Data Dragon can be a few hours ahead of the matches: until this patch has any, count the one being played
                if (p && p !== stats.patch && stats.matches === 0) {
                  open(p);
                  seen.add(id);
                  setStatus({ patch: p, matches: stats.matches });
                }
                if (p !== stats.patch) break; // older than this patch: the rest of this player's are too
                const t = await riot.timeline(id);
                if (add(m, t, kinds)) setStatus({ matches: stats.matches });
                if (dirty >= SAVE_EVERY) save();
              } catch (err) {
                if (err.code === 'key') throw err;
              }
            }
          }
        }
      }
    }
    setStatus({ state: 'idle' });
  } catch (err) {
    setStatus({ state: 'stopped', error: err.code === 'key' ? 'key' : err.message });
  } finally {
    save();
    running = false;
  }
}

function stop() {
  stopAsked = true;
}

const current = () => status;

module.exports = { init, open, save, add, build, matchup, roleOf, roles, missing, collect, stop, current, priority, purchases, ROLES, MIN_ROLE };
