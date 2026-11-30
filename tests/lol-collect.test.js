// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// The collector (src/main/lol-stats.js + riot.js) against a stand-in for the Riot API: it walks the ladder, reads each
// match once, keeps the key in its header, waits when told to slow down and stops on an expired key.

const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROLES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'];
const game = (id) => ({
  metadata: { matchId: id },
  info: {
    queueId: 420, gameDuration: 1700, gameVersion: '16.22.1.1',
    participants: [100, 200].flatMap((team, t) => ROLES.map((role, i) => ({
      participantId: t * 5 + i + 1, teamId: team, teamPosition: role, win: team === 100, championId: 1 + t * 5 + i,
      summoner1Id: 4, summoner2Id: 14,
      perks: { statPerks: { offense: 5008, flex: 5008, defense: 5011 }, styles: [{ style: 8200, selections: [{ perk: 8214 }, { perk: 8226 }, { perk: 8210 }, { perk: 8237 }] }, { style: 8400, selections: [{ perk: 8444 }, { perk: 8453 }] }] },
    }))),
  },
});

test('collects the ladder\'s matches once each, with the key in its header, and stops on an expired key', async () => {
  const seen = { keys: new Set(), match: {}, slowedDown: false };
  let calls = 0;
  const server = http.createServer((req, res) => {
    calls += 1;
    seen.keys.add(req.headers['x-riot-token']);
    const send = (status, body, headers = {}) => { res.writeHead(status, { 'content-type': 'application/json', ...headers }); res.end(JSON.stringify(body)); };
    const url = new URL(req.url, 'http://x');
    if (url.searchParams.has('api_key')) return send(400, { bad: 'key in the URL' });
    if (calls > 40) return send(403, { status: { message: 'Forbidden' } }); // the key expires
    if (url.pathname.includes('/challengerleagues/')) return send(200, { entries: [{ puuid: 'p1' }, { puuid: 'p2' }] });
    if (url.pathname.includes('/league/v4/')) return send(200, []);
    if (url.pathname.endsWith('/ids')) {
      if (!seen.slowedDown) { seen.slowedDown = true; return send(429, {}, { 'retry-after': '1' }); }
      return send(200, ['EUW1_1', 'EUW1_2', 'EUW1_3']); // both players played the same matches
    }
    const m = /\/matches\/(EUW1_\d)(\/timeline)?$/.exec(url.pathname);
    if (m) {
      seen.match[m[0]] = (seen.match[m[0]] || 0) + 1;
      return send(200, m[2] ? { info: { frames: [] } } : game(m[1]), { 'x-app-rate-limit': '20:1,100:120', 'x-method-rate-limit': '2000:10' });
    }
    return send(404, {});
  }).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  process.env.CAPRI_RIOT_PLATFORM = base;
  process.env.CAPRI_RIOT_REGION = base;

  const riot = require('../src/main/riot');
  const lolData = require('../src/main/lol-data');
  const stats = require('../src/main/lol-stats');
  lolData.load = async () => ({ patch: '16.22', kinds: {} });
  riot.init({ key: () => 'RGAPI-test-key' });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'capri-collect-'));
  stats.init({ dir });
  const states = [];
  await stats.collect({ onStatus: (s) => states.push({ ...s }) });
  server.close();

  assert.deepEqual([...seen.keys], ['RGAPI-test-key']);
  assert.ok(seen.slowedDown);
  // each match and its timeline read once, though both players played them
  for (const id of ['EUW1_1', 'EUW1_2', 'EUW1_3']) {
    assert.equal(seen.match[`/matches/${id}`], 1);
    assert.equal(seen.match[`/matches/${id}/timeline`], 1);
  }
  const last = states.at(-1);
  assert.equal(last.state, 'stopped');
  assert.equal(last.error, 'key');
  assert.equal(last.matches, 3);
  assert.equal(stats.build(5, 'UTILITY').games, 3);
  // and the key is never written to disk
  for (const f of fs.readdirSync(dir)) assert.doesNotMatch(fs.readFileSync(path.join(dir, f), 'utf8'), /RGAPI/);
});
