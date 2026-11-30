'use strict';

// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.

// The Riot API, with your own key (developer.riotgames.com): the ranked ladder and ranked matches of EUW, for the
// build statistics (lol-stats.js). The key stays in this process, encrypted on disk (config.js), and only goes to
// Riot over HTTPS in its header. It keeps to the rate limits Riot sends back with every answer, and waits as long
// as Riot asks when it's told to slow down.

const PLATFORM = process.env.CAPRI_RIOT_PLATFORM || 'https://euw1.api.riotgames.com';
const REGION = process.env.CAPRI_RIOT_REGION || 'https://europe.api.riotgames.com';

let fetcher = fetch;
let keyOf = () => null; // () => the key, read when needed

function init(options = {}) {
  if (options.fetch) fetcher = options.fetch;
  if (options.key) keyOf = options.key;
}

// ---------- rate limits ----------
// Riot answers with its limits ("20:1,100:120": 20 calls a second, 100 every two minutes) for the whole key and for
// each method. Every window is kept as the times of the calls made in it; a call waits until all its windows have room.
const windows = new Map(); // "app" or the method's name -> [{ limit, ms, calls: [times] }]

function setLimits(name, header) {
  if (!header) return;
  const parsed = String(header).split(',').map((p) => p.split(':').map(Number)).filter(([l, s]) => l > 0 && s > 0);
  if (!parsed.length) return;
  const old = windows.get(name) || [];
  windows.set(name, parsed.map(([limit, s]) => ({ limit, ms: s * 1000, calls: old.find((w) => w.ms === s * 1000)?.calls || [] })));
}

// a personal or development key's limits, until Riot says otherwise
setLimits('app', '20:1,100:120');

function wait(names) {
  const now = Date.now();
  let longest = 0;
  for (const name of names) {
    for (const w of windows.get(name) || []) {
      w.calls = w.calls.filter((t) => now - t < w.ms);
      if (w.calls.length >= w.limit) longest = Math.max(longest, w.calls[0] + w.ms - now + 50);
    }
  }
  return longest;
}

let pausedUntil = 0; // told to wait (429)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function take(names) {
  for (;;) {
    const ms = Math.max(wait(names), pausedUntil - Date.now());
    if (ms <= 0) break;
    await sleep(ms);
  }
  const now = Date.now();
  for (const name of names) for (const w of windows.get(name) || []) w.calls.push(now);
}

// ---------- calls ----------

class RiotError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    // 401/403: no key, a wrong one or an expired one (development keys last a day)
    this.code = status === 401 || status === 403 ? 'key' : status === 404 ? 'missing' : 'riot';
  }
}

async function get(base, route, method) {
  const key = keyOf();
  if (!key) throw new RiotError(401, 'no Riot key');
  for (let attempt = 0; ; attempt++) {
    await take(['app', method]);
    let res;
    try {
      res = await fetcher(`${base}${route}`, { headers: { 'X-Riot-Token': key, accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
    } catch (err) {
      if (attempt >= 2) throw err;
      await sleep(2000 * (attempt + 1));
      continue;
    }
    setLimits('app', res.headers.get('x-app-rate-limit'));
    setLimits(method, res.headers.get('x-method-rate-limit'));
    if (res.status === 429 || res.status >= 500) {
      if (attempt >= 4) throw new RiotError(res.status, `Riot ${res.status}`);
      const after = Number(res.headers.get('retry-after')) || (res.status === 429 ? 10 : 3);
      pausedUntil = Date.now() + after * 1000;
      continue;
    }
    if (!res.ok) throw new RiotError(res.status, `Riot ${res.status}`);
    return res.json();
  }
}

const q = (params) => new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null)).toString();

// A key works: true, else the RiotError
async function check() {
  await get(PLATFORM, '/lol/status/v4/platform-data', 'status');
  return true;
}

// The ranked ladder: players of a tier ('DIAMOND' I-IV by page), or the whole of Master, Grandmaster or Challenger
async function ladder(tier, division = 'I', page = 1) {
  if (['MASTER', 'GRANDMASTER', 'CHALLENGER'].includes(tier)) {
    const name = { MASTER: 'masterleagues', GRANDMASTER: 'grandmasterleagues', CHALLENGER: 'challengerleagues' }[tier];
    const league = await get(PLATFORM, `/lol/league/v4/${name}/by-queue/RANKED_SOLO_5x5`, `league-${name}`);
    return (Array.isArray(league?.entries) ? league.entries : []).map((e) => e?.puuid).filter((x) => typeof x === 'string');
  }
  const entries = await get(PLATFORM, `/lol/league/v4/entries/RANKED_SOLO_5x5/${tier}/${division}?${q({ page })}`, 'league-entries');
  return (Array.isArray(entries) ? entries : []).map((e) => e?.puuid).filter((x) => typeof x === 'string');
}

// The ids of someone's last ranked solo/duo matches (queue 420)
function matchIds(puuid, { count = 20, startTime } = {}) {
  return get(REGION, `/lol/match/v5/matches/by-puuid/${encodeURIComponent(puuid)}/ids?${q({ queue: 420, type: 'ranked', start: 0, count, startTime })}`, 'match-ids');
}

const match = (id) => get(REGION, `/lol/match/v5/matches/${encodeURIComponent(id)}`, 'match');
const timeline = (id) => get(REGION, `/lol/match/v5/matches/${encodeURIComponent(id)}/timeline`, 'timeline');

module.exports = { init, check, ladder, matchIds, match, timeline, RiotError, setLimits };
