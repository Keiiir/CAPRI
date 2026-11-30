// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// A champion's lane said out loud or typed (src/renderer/js/lol.js): "Capri, Seraphine top", "ponme runas de top".

const test = require('node:test');
const assert = require('node:assert');

const load = () => import('../src/renderer/js/lol.js');

test('a lane asked for: champion and role, or your pick', async () => {
  const { laneAsked } = await load();
  const lane = (t) => {
    const r = laneAsked(t);
    return r && [r.champion, r.role, r.loose];
  };
  assert.deepEqual(lane('Seraphine top'), ['Seraphine', 'TOP', true]);
  assert.deepEqual(lane('Capri, Lee Sin jungla.'), ['Lee Sin', 'JUNGLE', true]);
  assert.deepEqual(lane('ponme runas de top'), [null, 'TOP', false]);
  assert.deepEqual(lane('me voy a jugar la Seraphine, pero en top lane'), ['Seraphine', 'TOP', false]);
  assert.deepEqual(lane('ponme a Seraphine de apoyo'), ['Seraphine', 'UTILITY', false]);
  assert.deepEqual(lane('juego Ahri mid'), ['Ahri', 'MIDDLE', false]);
  assert.deepEqual(lane('pon la build de Lulu'), ['Lulu', null, false]);
  // not a lane: chatting, a matchup question, a pick or a ban
  assert.equal(lane('qué tal estás'), null);
  assert.equal(lane('ponme música'), null);
  assert.equal(lane('ponme objetos contra Zed'), null);
  assert.equal(lane('pickea a Lulu'), null);
});

test('the build asked for keeps the lane apart from the name', async () => {
  const { buildAsked } = await load();
  assert.deepEqual(buildAsked('enséñame la build de Seraphine top'), { kind: 'lolBuild', champion: 'Seraphine', role: 'TOP' });
  assert.deepEqual(buildAsked('enséñame la build'), { kind: 'lolBuild', champion: null, role: null });
});
