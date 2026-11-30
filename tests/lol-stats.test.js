// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// The build statistics (src/main/lol-stats.js) with made-up matches in the Riot API's format: what's counted and
// what build comes out of it.

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const stats = require('../src/main/lol-stats');

const SERA = 147;
const NAUT = 111;
const ROLES = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY'];
const kinds = { 6655: 'legendary', 3504: 'legendary', 2065: 'legendary', 3157: 'legendary', 3089: 'legendary', 3158: 'boots', 3020: 'boots', 3870: 'support' };
const perks = (keystone) => ({
  statPerks: { offense: 5008, flex: 5008, defense: 5011 },
  styles: [
    { style: 8200, selections: [{ perk: keystone }, { perk: 8226 }, { perk: 8210 }, { perk: 8237 }] },
    { style: 8400, selections: [{ perk: 8444 }, { perk: 8453 }] },
  ],
});

// A match: Seraphine support on blue (team 100) against Nautilus support; `win` for Seraphine's team
function match(id, { win = true, keystone = 8214, core = [6655, 3504, 2065], spells = [4, 14] } = {}) {
  const participants = [];
  for (const team of [100, 200]) {
    ROLES.forEach((role, i) => {
      const pid = participants.length + 1;
      const isSera = team === 100 && role === 'UTILITY';
      participants.push({
        participantId: pid, teamId: team, teamPosition: role, win: team === 100 ? win : !win,
        championId: isSera ? SERA : team === 200 && role === 'UTILITY' ? NAUT : 1000 + pid,
        summoner1Id: isSera ? spells[0] : 4, summoner2Id: isSera ? spells[1] : 7, perks: perks(isSera ? keystone : 8005),
      });
    });
  }
  const events = [
    { type: 'ITEM_PURCHASED', participantId: 5, itemId: 3865, timestamp: 10000 },
    { type: 'ITEM_PURCHASED', participantId: 5, itemId: 2003, timestamp: 11000 },
    { type: 'ITEM_PURCHASED', participantId: 5, itemId: 2003, timestamp: 12000 },
    { type: 'ITEM_PURCHASED', participantId: 5, itemId: 3089, timestamp: 13000 },
    { type: 'ITEM_UNDO', participantId: 5, beforeId: 3089, afterId: 0, timestamp: 14000 },
    { type: 'ITEM_PURCHASED', participantId: 5, itemId: 3870, timestamp: 400000 },
    { type: 'ITEM_PURCHASED', participantId: 5, itemId: core[0], timestamp: 600000 },
    { type: 'ITEM_PURCHASED', participantId: 5, itemId: 3158, timestamp: 700000 },
    { type: 'ITEM_PURCHASED', participantId: 5, itemId: core[1], timestamp: 900000 },
    { type: 'ITEM_PURCHASED', participantId: 5, itemId: core[2], timestamp: 1200000 },
    { type: 'ITEM_PURCHASED', participantId: 5, itemId: 3157, timestamp: 1500000 },
    ...'QEWQQRQWQWRWWEE'.split('').map((k, i) => ({ type: 'SKILL_LEVEL_UP', participantId: 5, skillSlot: 'QWER'.indexOf(k) + 1, levelUpType: 'NORMAL', timestamp: 60000 * (i + 1) })),
  ];
  return [
    { metadata: { matchId: id }, info: { queueId: 420, gameDuration: 1800, gameVersion: '16.22.738.1234', participants } },
    { info: { frames: [{ events }] } },
  ];
}

test('a match is counted per champion and role, and the build comes out of the counts', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'capri-stats-'));
  stats.init({ dir });
  stats.open('16.22');
  for (let i = 0; i < 6; i++) assert.equal(stats.add(...match(`EUW1_${i}`, { win: i < 4 }), kinds), true);
  assert.equal(stats.add(...match('EUW1_x', { keystone: 8229 }), kinds), true);
  // another patch, a remake and normals aren't counted
  const [old, oldT] = match('EUW1_old');
  old.info.gameVersion = '16.21.1.1';
  assert.equal(stats.add(old, oldT, kinds), false);
  const [remake, remakeT] = match('EUW1_rmk');
  remake.info.gameDuration = 200;
  assert.equal(stats.add(remake, remakeT, kinds), false);

  const b = stats.build(SERA, 'UTILITY');
  assert.equal(b.role, 'UTILITY');
  assert.equal(b.games, 7);
  assert.equal(Math.round(b.wr * 100), 71); // 5 of 7
  assert.equal(b.pr, 1); // in every match read
  assert.deepEqual(b.runes[0].perks, [8214, 8226, 8210, 8237, 8444, 8453, 5008, 5008, 5011]);
  assert.equal(b.runes[0].primary, 8200);
  assert.equal(b.runes[0].sub, 8400);
  assert.deepEqual(b.spells[0].ids, [4, 14]);
  assert.deepEqual(b.start[0].ids, [2003, 2003, 3865]); // the undone Rabadon isn't a starter
  assert.equal(b.boots[0].id, 3158);
  assert.equal(b.support[0].id, 3870);
  assert.deepEqual(b.core[0].ids, [6655, 3504, 2065]);
  assert.equal(b.item4[0].id, 3157);
  assert.equal(b.skills.key, 'QEWQQRQWQWRWWEE');
  assert.equal(b.priority.key, 'Q>W>E');
  assert.equal(stats.matchup(SERA, NAUT).games, 7);
  // her usual role, when the lane isn't known
  assert.equal(stats.build(SERA).role, 'UTILITY');
  assert.equal(stats.build(99999), null);
  // a lane asked for or assigned: that lane or nothing, never her support build for top
  assert.equal(stats.build(SERA, 'TOP').role, 'UTILITY'); // loose (the match she's in): her usual lane
  assert.equal(stats.build(SERA, 'TOP', { strict: true }), null);
  assert.equal(stats.build(SERA, 'UTILITY', { strict: true }).games, 7);
  assert.deepEqual(stats.build(SERA, 'UTILITY').roles, { TOP: 0, JUNGLE: 0, MIDDLE: 0, BOTTOM: 0, UTILITY: 7 });
  const gap = stats.missing(SERA, 'TOP');
  assert.equal(gap.missing, true);
  assert.equal(gap.usual, 'UTILITY');
  assert.equal(gap.roles.TOP, 0);
  stats.save();
  assert.ok(fs.existsSync(path.join(dir, '16.22.stats.json')));
  // nothing about the players is kept: no names, no ids
  const saved = fs.readFileSync(path.join(dir, '16.22.stats.json'), 'utf8');
  assert.doesNotMatch(saved, /puuid|riotId|summonerName|gameName/i);
});

test('skill priority: the skill maxed first comes first', () => {
  assert.equal(stats.priority('QWEQQRQWQWRWWEE'), 'Q>W>E');
  assert.equal(stats.priority('EQWEERE'), 'E>Q>W');
});
