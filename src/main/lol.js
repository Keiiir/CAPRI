'use strict';

// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.

// League of Legends, through its client's local API (the LCU, the same one Porofessor or Blitz use): accepting the
// match, banning and picking in champ select. Nothing touches the game itself. What you ask for ahead of time ("accept it,
// then ban Leona and pick Lulu") is kept and done when its moment comes, and each thing is checked in the client before
// she says it's done.

const https = require('node:https');
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');

const TICK_MS = 1000;
const GIVE_UP_MS = 2 * 60 * 60 * 1000; // an order nobody needed for two hours is dropped

let creds = null;       // { port, token }
let champions = null;   // [{ id, name, alias, key }] (key: name without accents, spaces or marks)
let timer = null;
let want = null;        // { accept, ban: champ|null, pick: champ|null, since, banDone, pickDone, hovered }
let onEvent = () => {};

function init(options) {
  if (options.onEvent) onEvent = options.onEvent;
}

// ---------- reaching the client ----------

function fromLockfile() {
  const roots = [process.env.CAPRI_LOL_DIR, 'C:\\Riot Games\\League of Legends', 'D:\\Riot Games\\League of Legends', 'E:\\Riot Games\\League of Legends', 'F:\\Riot Games\\League of Legends'].filter(Boolean);
  for (const root of roots) {
    try {
      const [, , port, token] = fs.readFileSync(path.join(root, 'lockfile'), 'utf8').split(':');
      if (port && token) return { port, token };
    } catch { /* not there */ }
  }
  return null;
}

// The client's port and password are on its command line, wherever it's installed.
function fromProcess() {
  if (process.platform !== 'win32') return Promise.resolve(null);
  const command = "Get-CimInstance Win32_Process -Filter \"Name='LeagueClientUx.exe'\" | Select-Object -ExpandProperty CommandLine";
  return new Promise((resolve) => {
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', command], { windowsHide: true, timeout: 10000 }, (err, stdout) => {
      const text = err ? '' : String(stdout);
      const port = /--app-port=(\d+)/.exec(text)?.[1];
      const token = /--remoting-auth-token=([\w-]+)/.exec(text)?.[1];
      resolve(port && token ? { port, token } : null);
    });
  });
}

async function find() {
  if (process.env.CAPRI_LCU) {
    const [port, token] = process.env.CAPRI_LCU.split(':');
    return { port, token };
  }
  return (await fromProcess()) || fromLockfile();
}

function raw(method, route, body) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? null : JSON.stringify(body);
    const req = https.request({
      host: '127.0.0.1',
      port: creds.port,
      path: route,
      method,
      // the client's own certificate, on this PC only
      rejectUnauthorized: false,
      headers: {
        authorization: `Basic ${Buffer.from(`riot:${creds.token}`).toString('base64')}`,
        accept: 'application/json',
        ...(data && { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) }),
      },
      timeout: 5000,
    }, (res) => {
      let text = '';
      res.on('data', (d) => { text += d; });
      res.on('end', () => {
        let json = null;
        try { json = text ? JSON.parse(text) : null; } catch { json = text; }
        resolve({ status: res.statusCode, data: json });
      });
    });
    req.on('timeout', () => req.destroy(new Error('the League client took too long')));
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

// A call to the client; found again once if it restarted (new port and password).
async function call(method, route, body) {
  if (!creds) creds = await find();
  if (!creds) throw Object.assign(new Error('client'), { code: 'client' });
  try {
    return await raw(method, route, body);
  } catch (err) {
    creds = await find();
    if (!creds) throw Object.assign(new Error('client'), { code: 'client' });
    return raw(method, route, body);
  }
}

// ---------- champions ----------

const keyOf = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
// how a name sounds in Spanish: "Poppy" and "Popi", "Vex" and "Bex", "Ziggs" and "Sigs", "Kayle" and "Caile"
const soundOf = (s) => keyOf(s)
  .replace(/ph/g, 'f').replace(/qu/g, 'k').replace(/c(?=[ei])/g, 's').replace(/c/g, 'k')
  .replace(/v/g, 'b').replace(/z/g, 's').replace(/ll|y/g, 'i').replace(/h/g, '').replace(/w/g, 'u')
  .replace(/x/g, 'ks').replace(/(.)\1+/g, '$1');

function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d[a.length][b.length];
}

async function loadChampions() {
  if (champions) return champions;
  const res = await call('GET', '/lol-game-data/assets/v1/champion-summary.json');
  if (res.status !== 200 || !Array.isArray(res.data)) throw new Error(`champion list (${res.status})`);
  champions = res.data.filter((c) => c.id > 0).map((c) => ({ id: c.id, name: c.name, alias: c.alias, key: keyOf(c.name), aliasKey: keyOf(c.alias) }));
  return champions;
}

// "Leona", "lulú", "maestro yi", "wukong", and what speech-to-text makes of them ("Lulo", "Lehona")
async function champion(said) {
  const list = await loadChampions();
  const k = keyOf(said);
  if (!k) return null;
  const exact = list.find((c) => c.key === k || c.aliasKey === k);
  if (exact) return exact;
  // by sound, and with a stray "a" glued in front ("Apopi": "a Poppy")
  for (const said2 of [k, ...(k.startsWith('a') && k.length > 3 ? [k.slice(1)] : [])]) {
    const snd = soundOf(said2);
    const same = list.filter((c) => soundOf(c.name) === snd || soundOf(c.alias) === snd);
    if (same.length === 1) return same[0];
  }
  const start = list.filter((c) => c.key.startsWith(k) || k.startsWith(c.key));
  if (start.length === 1) return start[0];
  let best = null;
  let bestD = Infinity;
  for (const c of list) {
    const dd = Math.min(distance(k, c.key), distance(k, c.aliasKey));
    if (dd < bestD) { best = c; bestD = dd; }
  }
  if (bestD <= Math.max(1, Math.floor(k.length / 4))) return best;
  // nearest by sound, the stray "a" in front tried too
  best = null;
  bestD = Infinity;
  for (const said2 of [k, ...(k.startsWith('a') && k.length > 3 ? [k.slice(1)] : [])]) {
    const snd = soundOf(said2);
    for (const c of list) {
      const dd = Math.min(distance(snd, soundOf(c.name)), distance(snd, soundOf(c.alias)));
      if (dd < bestD) { best = c; bestD = dd; }
    }
  }
  return bestD <= Math.max(1, Math.floor(soundOf(k).length / 4)) ? best : null;
}

// ---------- doing it ----------

// What you asked for: { accept, ban, pick } (champion names as said). Resolves with what happened right away and what's
// kept for later: { ok, done: [...], later: [...], unknown: [...] } or { ok: false, error }.
async function order({ accept = false, ban = null, pick = null }) {
  try {
    const phase = (await call('GET', '/lol-gameflow/v1/gameflow-phase')).data;
    const unknown = [];
    const banChamp = ban ? await champion(ban) : null;
    const pickChamp = pick ? await champion(pick) : null;
    if (ban && !banChamp) unknown.push(ban);
    if (pick && !pickChamp) unknown.push(pick);
    want = {
      accept: accept || Boolean(want?.accept && !banChamp && !pickChamp),
      ban: banChamp || want?.ban || null,
      pick: pickChamp || want?.pick || null,
      since: Date.now(),
      banDone: false,
      pickDone: false,
      hovered: false,
      lastPhase: phase,
    };
    const done = [];
    await step(done);
    const later = [];
    if (want?.accept && !done.some((e) => e.what === 'accepted')) later.push({ what: 'accept' });
    if (want?.ban && !want.banDone) later.push({ what: 'ban', champion: want.ban.name });
    if (want?.pick && !want.pickDone) later.push({ what: 'pick', champion: want.pick.name });
    if (later.length) start();
    return { ok: true, phase, done, later, unknown };
  } catch (err) {
    return { ok: false, error: err.code === 'client' ? 'client' : err.message };
  }
}

function cancel() {
  want = null;
  stop();
}

function start() {
  if (!timer) timer = setInterval(() => step().catch(() => {}), TICK_MS);
}

function stop() {
  clearInterval(timer);
  timer = null;
}

let stepping = false;
async function step(done = null) {
  if (!want || stepping) return;
  stepping = true;
  const said = (event) => (done ? done.push(event) : onEvent(event));
  try {
    if (Date.now() - want.since > GIVE_UP_MS) return cancel();
    const phase = (await call('GET', '/lol-gameflow/v1/gameflow-phase')).data;
    if (phase === 'InProgress' || phase === 'GameStart') {
      said({ what: 'ingame' });
      return cancel();
    }
    if (phase === 'ReadyCheck' && want.accept) {
      const res = await call('POST', '/lol-matchmaking/v1/ready-check/accept');
      const check = (await call('GET', '/lol-matchmaking/v1/ready-check')).data;
      if (res.status < 300 && check?.playerResponse === 'Accepted' && want.lastPhase !== 'Accepted') {
        want.lastPhase = 'Accepted';
        said({ what: 'accepted' });
      }
      return undefined;
    }
    if (phase !== 'ReadyCheck' && want.lastPhase === 'Accepted') want.lastPhase = phase;
    if (phase === 'ChampSelect') {
      want.accept = false; // in: no more matches to accept
      await champSelect(said);
    }
    if (!want.accept && (!want.ban || want.banDone) && (!want.pick || want.pickDone)) cancel();
    return undefined;
  } catch (err) {
    if (err.code === 'client') {
      said({ what: 'client' });
      cancel();
    }
    return undefined;
  } finally {
    stepping = false;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const POLL_MS = 400;
const CONFIRM_MS = 3000; // the client takes a moment to show a ban or pick as done
const TRIES = 4;

// Draft (normals, ranked): first a planning phase, where you only show who you'll pick, then bans, then picks in turn.
// Blind pick and practice have no bans. Each action is done only on your turn, and only counts once the client shows it.
async function champSelect(said) {
  const session = (await call('GET', '/lol-champ-select/v1/session')).data;
  if (!session?.actions) return;
  const me = session.localPlayerCellId;
  const timer = session.timer?.phase || ''; // PLANNING, BAN_PICK, FINALIZATION
  const mine = session.actions.flat().filter((a) => a.actorCellId === me);
  const hover = async () => {
    const pick = mine.find((a) => a.type === 'pick' && !a.completed);
    if (want.pick && !want.hovered && pick && pick.championId !== want.pick.id) {
      const res = await call('PATCH', `/lol-champ-select/v1/session/actions/${pick.id}`, { championId: want.pick.id });
      if (res.status < 300) want.hovered = true;
    }
  };
  if (timer === 'PLANNING') return hover();
  if (timer === 'FINALIZATION') {
    // nothing left to do: whatever didn't happen is said once
    if (want.ban && !want.banDone) { want.banDone = true; said({ what: 'banFailed', champion: want.ban.name, why: 'time' }); }
    if (want.pick && !want.pickDone) { want.pickDone = true; said({ what: 'pickFailed', champion: want.pick.name, why: 'time' }); }
    return undefined;
  }
  const run = async (type, champ, doneKey) => {
    if (!champ || want[doneKey]) return;
    const action = mine.find((a) => a.type === type && !a.completed);
    if (!action) {
      if (mine.some((a) => a.type === type && a.completed)) want[doneKey] = true; // done by hand
      return;
    }
    if (!action.isInProgress) return; // not your turn yet
    // banned, picked or not owned: said once, not tried forever
    const allowed = (await call('GET', `/lol-champ-select/v1/${type === 'ban' ? 'bannable' : 'pickable'}-champion-ids`)).data;
    if (Array.isArray(allowed) && allowed.length && !allowed.includes(champ.id)) {
      want[doneKey] = true;
      said({ what: type === 'ban' ? 'banFailed' : 'pickFailed', champion: champ.name, why: 'taken' });
      return;
    }
    const key = `${doneKey}Tries`;
    want[key] = (want[key] || 0) + 1;
    let res = await call('PATCH', `/lol-champ-select/v1/session/actions/${action.id}`, { championId: champ.id, completed: true });
    if (res.status >= 300) {
      // some queues want the champion first, then "complete" on its own
      await call('PATCH', `/lol-champ-select/v1/session/actions/${action.id}`, { championId: champ.id });
      res = await call('POST', `/lol-champ-select/v1/session/actions/${action.id}/complete`);
    }
    for (let waited = 0; waited <= CONFIRM_MS; waited += POLL_MS) {
      const after = (await call('GET', '/lol-champ-select/v1/session')).data;
      const checked = after?.actions?.flat().find((a) => a.id === action.id);
      if (checked?.completed && checked.championId === champ.id) {
        want[doneKey] = true;
        said({ what: type === 'ban' ? 'banned' : 'picked', champion: champ.name });
        return;
      }
      await sleep(POLL_MS);
    }
    if (want[key] >= TRIES) {
      want[doneKey] = true;
      said({ what: type === 'ban' ? 'banFailed' : 'pickFailed', champion: champ.name, why: res.data?.message || `${res.status}` });
    }
  };
  await hover();
  await run('ban', want.ban, 'banDone');
  await run('pick', want.pick, 'pickDone');
  return undefined;
}

module.exports = { soundOf, init, order, cancel, champion, keyOf, call };
