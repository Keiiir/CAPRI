// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// League of Legends builds in her window, like OP.GG's desktop app: the panel with the build of your pick (from her
// own statistics, main/lol-stats.js), what she put in for you in champ select, and what's going on in champ select
// or the match, for her chat (so you can ask her about the matchup). Also asking for your Riot API key.

import { fmt } from './util.js';

const LINES = {
  es: {
    roles: { TOP: 'Top', JUNGLE: 'Jungla', MIDDLE: 'Medio', BOTTOM: 'Tirador', UTILITY: 'Apoyo' },
    meta: 'Parche {patch} · {games} partidas · Diamante+ EUW',
    spells: 'Hechizos', start: 'Iniciales', boots: 'Botas', support: 'Objeto de apoyo', runes: 'Runas', core: 'Objetos clave',
    four: 'Objeto 4', five: 'Objeto 5', skills: 'Habilidades', vs: 'Contra', games: 'partidas', close: 'Cerrar',
    done: 'Puesto en el cliente: {what}', doneRunes: 'runas', doneSpells: 'hechizos', doneItems: 'set de objetos',
    missing: 'Aún no tengo partidas de {champ} para darte una build. Deja que recoja más.',
    applied: (c, n) => `${c} lista: ${n}. Ahora no me hagas quedar mal.`,
    noKeyBuild: 'Para builds necesito tu clave de Riot. Ponla en mi menú, en League of Legends.',
    shown: (c) => `Ahí tienes la build de ${c}.`,
    notShown: (c) => `De ${c} todavía no tengo partidas suficientes.`,
    noChamp: 'No sé de qué campeón. Dime cuál, o pickea y te la enseño.',
    keyAsk: 'Pásame tu clave de Riot.',
    keyHow: 'La sacas en developer.riotgames.com, con tu cuenta de Riot: empieza por RGAPI-. Se guarda cifrada en tu PC y solo va a Riot.',
    keyOk: 'Clave buena. Me pongo a recoger partidas de Diamante para arriba. Tarda un rato en tener números.',
    keyFormat: 'Eso no tiene pinta de clave de Riot. Empieza por RGAPI-.',
    keyBad: 'Riot dice que esa clave no vale. Si es de desarrollo, caduca en 24 horas: saca otra.',
    keyRiot: 'No he podido hablar con Riot. Prueba en un rato.',
    lanes: 'Línea',
    pending: 'Se pone en cuanto la fijes',
    unknown: (n) => `¿${n}? Ese campeón no me suena de nada.`,
    noLane: (c, r, n, u) => `De ${c} en ${r} ${n ? `solo tengo ${n} partida${n === 1 ? '' : 's'}` : 'no tengo ni una partida'}, así que no te invento runas. ${u ? `Donde sí tengo números es en ${u}.` : 'Deja que recoja más.'}`,
    laneDone: (c, r, what) => `${c} ${r}: ${what}, puesto en el cliente. A ver qué haces con eso.`,
    lanePending: (c, r) => `Vale, ${c} ${r}. En cuanto la fijes te pongo runas, hechizos y objetos.`,
    laneShown: (c, r) => `Ahí tienes ${c} ${r}. Abre el cliente y te lo pongo.`,
    laneIngame: (c, r) => `Ahí tienes ${c} ${r}. En partida no toco nada, mira el panel.`,
    laneFailed: (c, r) => `Tengo la build de ${c} ${r}, pero el cliente no me ha dejado ponerla. Te la dejo en el panel.`,
  },
  en: {
    roles: { TOP: 'Top', JUNGLE: 'Jungle', MIDDLE: 'Mid', BOTTOM: 'ADC', UTILITY: 'Support' },
    meta: 'Patch {patch} · {games} matches · Diamond+ EUW',
    spells: 'Spells', start: 'Starting items', boots: 'Boots', support: 'Support item', runes: 'Runes', core: 'Core items',
    four: 'Item 4', five: 'Item 5', skills: 'Skills', vs: 'Against', games: 'matches', close: 'Close',
    done: 'Put in the client: {what}', doneRunes: 'runes', doneSpells: 'spells', doneItems: 'item set',
    missing: 'I don\'t have matches of {champ} for a build yet. Let me collect some more.',
    applied: (c, n) => `${c} ready: ${n}. Don't make me look bad.`,
    noKeyBuild: 'For builds I need your Riot key. Add it in my menu, under League of Legends.',
    shown: (c) => `Here's the ${c} build.`,
    notShown: (c) => `I don't have enough matches of ${c} yet.`,
    noChamp: 'Which champion? Tell me, or pick one and I\'ll show you.',
    keyAsk: 'Give me your Riot key.',
    keyHow: 'Get it at developer.riotgames.com with your Riot account: it starts with RGAPI-. It\'s kept encrypted on your PC and only goes to Riot.',
    keyOk: 'Good key. I\'m collecting Diamond+ matches now. It takes a while to have numbers.',
    keyFormat: 'That doesn\'t look like a Riot key. It starts with RGAPI-.',
    keyBad: 'Riot says that key doesn\'t work. A development key expires after 24 hours: get a new one.',
    keyRiot: 'I couldn\'t reach Riot. Try again in a bit.',
    lanes: 'Lane',
    pending: 'Put in as soon as you lock it in',
    unknown: (n) => `${n}? Never heard of that champion.`,
    noLane: (c, r, n, u) => `For ${c} ${r} I have ${n ? `only ${n} match${n === 1 ? '' : 'es'}` : 'not a single match'}, so I won't make up runes. ${u ? `Where I do have numbers is ${u}.` : 'Let me collect some more.'}`,
    laneDone: (c, r, what) => `${c} ${r}: ${what}, put in the client. Let's see what you do with it.`,
    lanePending: (c, r) => `Fine, ${c} ${r}. As soon as you lock it in I'll put in runes, spells and items.`,
    laneShown: (c, r) => `Here's ${c} ${r}. Open the client and I'll put it in.`,
    laneIngame: (c, r) => `Here's ${c} ${r}. I don't touch anything in a match, look at the panel.`,
    laneFailed: (c, r) => `I have the ${c} ${r} build, but the client wouldn't let me put it in. It's in the panel.`,
  },
};

const pct = (x) => `${Math.round((x || 0) * 1000) / 10}%`;
const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};

export class LolBuild {
  constructor({ host, brain, talk, guide, panel }) {
    Object.assign(this, { host, brain, talk, guide, panel });
    this.info = null;  // what's going on in champ select or the match (main/lol-auto.js)
    this.build = null; // the build shown
    this.node = null;
    this.onChange = () => {};
    host.onLolBuild?.((b) => this.show(b, { announce: Boolean(b?.done) }));
    host.onLolContext?.((c) => {
      this.info = c;
      // in the match, or out of the client: the panel goes, as OP.GG's does
      if (!c || c.phase === 'ingame') this.hide();
    });
  }

  get t() {
    return LINES[this.brain.lang] || LINES.en;
  }

  // ---------- the panel ----------

  show(b, { announce = false } = {}) {
    if (!b) return;
    const t = this.t;
    const champ = b.names?.champions?.[b.champion] || '';
    // asked for (by voice, chat or a button): her line about it comes from there, not from here
    if (b.missing) {
      if (!b.asked) this.talk?.announce?.(this.missingLine(b), { quiet: true });
      return;
    }
    this.build = b;
    this.render(b);
    if (announce && b.done && !b.asked) {
      const what = [b.done.runes && t.doneRunes, b.done.spells && t.doneSpells, b.done.items && t.doneItems].filter(Boolean);
      if (what.length) this.talk?.announce?.(t.applied(champ, what.join(', ')), { quiet: true });
    }
  }

  hide() {
    if (!this.node) return;
    this.node.remove();
    this.node = null;
    this.onChange();
  }

  rect() {
    return this.node ? this.node.getBoundingClientRect() : null;
  }

  // no build for that lane: how many games there are, and where there are numbers
  missingLine(b) {
    const t = this.t;
    const champ = b.name || b.names?.champions?.[b.champion] || '';
    if (!b.role) return fmt(t.missing, { champ });
    return t.noLane(champ, t.roles[b.role] || b.role, b.roles?.[b.role] || 0, b.usual ? t.roles[b.usual] : null);
  }

  render(b) {
    const t = this.t;
    const n = b.names || {};
    this.hide();
    const root = el('section', 'lolbuild');
    root.setAttribute('aria-label', 'Build');
    const icon = (kind, id, title) => {
      const img = el('img', `lolbuild__icon lolbuild__icon--${kind}`);
      img.src = `capri://lol/${kind}/${Number(id)}.png`;
      img.alt = title || '';
      img.title = title || '';
      img.draggable = false;
      img.onerror = () => { img.replaceWith(el('span', `lolbuild__icon lolbuild__icon--${kind} lolbuild__icon--none`, (title || '?').slice(0, 2))); };
      return img;
    };
    const stat = (x) => el('span', 'lolbuild__stat', `WR ${pct(x.wr)} · ${x.games.toLocaleString(this.brain.lang)}`);
    const block = (label, ...children) => {
      const box = el('div', 'lolbuild__block');
      box.append(el('h4', 'lolbuild__label', label), ...children.filter(Boolean));
      return box;
    };
    const row = (...children) => {
      const r = el('div', 'lolbuild__row');
      r.append(...children.filter(Boolean));
      return r;
    };

    // header: champion, role, win and pick rate
    const head = el('header', 'lolbuild__head');
    const name = n.champions?.[b.champion] || '';
    head.append(icon('champion', b.champion, name));
    const title = el('div', 'lolbuild__title');
    title.append(el('h3', 'lolbuild__name', name), el('p', 'lolbuild__role', `${t.roles[b.role] || b.role} · WR ${pct(b.wr)} · PR ${pct(b.pr)}`), el('p', 'lolbuild__meta', fmt(t.meta, { patch: b.patch, games: b.games.toLocaleString(this.brain.lang) })));
    head.append(title);
    const close = el('button', 'lolbuild__close', '×');
    close.title = t.close;
    close.setAttribute('aria-label', t.close);
    close.onclick = () => this.hide();
    head.append(close);
    root.append(head);

    // the lanes, with the games she has of each: another one is put in the client
    if (b.roles) {
      const bar = el('div', 'lolbuild__lanes');
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', t.lanes);
      for (const [role, games] of Object.entries(b.roles)) {
        const btn = el('button', `lolbuild__lane${role === b.role ? ' is-on' : ''}${games ? '' : ' is-empty'}`);
        btn.type = 'button';
        btn.append(el('span', 'lolbuild__lane-name', t.roles[role] || role), el('span', 'lolbuild__lane-games', games.toLocaleString(this.brain.lang)));
        btn.title = `${t.roles[role] || role} · ${games.toLocaleString(this.brain.lang)} ${t.games}`;
        btn.setAttribute('aria-pressed', String(role === b.role));
        btn.onclick = () => this.pickLane(b.champion, role);
        bar.append(btn);
      }
      root.append(bar);
    }

    if (b.done) {
      const what = [b.done.runes && t.doneRunes, b.done.spells && t.doneSpells, b.done.items && t.doneItems].filter(Boolean);
      if (what.length) root.append(el('p', 'lolbuild__done', fmt(t.done, { what: what.join(' · ') })));
    } else if (b.pending) root.append(el('p', 'lolbuild__done', t.pending));

    // spells, starting items, boots, support item
    const top = el('div', 'lolbuild__grid');
    if (b.spells[0]) top.append(block(t.spells, row(...b.spells[0].ids.map((id) => icon('spell', id, n.spells?.[id]))), stat(b.spells[0])));
    if (b.start[0]) top.append(block(t.start, row(...b.start[0].ids.map((id) => icon('item', id, n.items?.[id]))), stat(b.start[0])));
    if (b.boots.length) top.append(block(t.boots, row(...b.boots.slice(0, 3).map((x) => icon('item', x.id, n.items?.[x.id]))), stat(b.boots[0])));
    if (b.support.length) top.append(block(t.support, row(...b.support.slice(0, 3).map((x) => icon('item', x.id, n.items?.[x.id]))), stat(b.support[0])));
    root.append(top);

    // two columns, as in OP.GG: the items on the left, runes and skills on the right
    const cols = el('div', 'lolbuild__cols');
    const left = el('div', 'lolbuild__col');
    const right = el('div', 'lolbuild__col');
    cols.append(left, right);
    root.append(cols);

    // runes: keystone and the rest, the secondary tree, the shards
    const rune = b.runes[0];
    if (rune) {
      const perks = el('div', 'lolbuild__runes');
      const main = row(icon('style', rune.primary, n.styles?.[rune.primary]), ...rune.perks.slice(0, 4).map((id, i) => {
        const img = icon('perk', id, n.perks?.[id]);
        if (i === 0) img.classList.add('lolbuild__icon--keystone');
        return img;
      }));
      const sub = row(icon('style', rune.sub, n.styles?.[rune.sub]), ...rune.perks.slice(4, 6).map((id) => icon('perk', id, n.perks?.[id])));
      const shards = el('div', 'lolbuild__shards');
      rune.perks.slice(6).forEach((id) => shards.append(el('span', 'lolbuild__shard', n.perks?.[id] || String(id))));
      perks.append(main, sub, shards);
      right.append(block(t.runes, perks, stat(rune)));
    }

    // core items, then the 4th and 5th options
    if (b.core[0]) {
      const list = el('ol', 'lolbuild__cores');
      b.core.slice(0, 3).forEach((c) => {
        const li = el('li', 'lolbuild__core');
        c.ids.forEach((id, i) => {
          if (i) li.append(el('span', 'lolbuild__arrow', '›'));
          li.append(icon('item', id, n.items?.[id]));
        });
        li.append(el('span', 'lolbuild__stat', `WR ${pct(c.wr)} · PR ${pct(c.pr)} · ${c.games.toLocaleString(this.brain.lang)}`));
        list.append(li);
      });
      left.append(block(t.core, list));
    }
    const options = (label, list) => {
      if (!list.length) return null;
      const ul = el('ul', 'lolbuild__options');
      list.slice(0, 4).forEach((x) => {
        const li = el('li', 'lolbuild__option');
        li.append(icon('item', x.id, n.items?.[x.id]), el('span', 'lolbuild__stat', `WR ${pct(x.wr)}`));
        ul.append(li);
      });
      return block(label, ul);
    };
    const later = el('div', 'lolbuild__grid lolbuild__grid--two');
    later.append(...[options(t.four, b.item4), options(t.five, b.item5)].filter(Boolean));
    if (later.children.length) left.append(later);

    // skill order: the priority and the first 15 levels
    if (b.skills || b.priority) {
      const box = el('div', 'lolbuild__skills');
      if (b.priority) box.append(el('p', 'lolbuild__priority', b.priority.key.replaceAll('>', ' › ')));
      if (b.skills) {
        const seq = el('ol', 'lolbuild__sequence');
        b.skills.key.split('').forEach((k) => seq.append(el('li', `lolbuild__key lolbuild__key--${k}`, k)));
        box.append(seq);
      }
      right.append(block(t.skills, box));
    }

    // the lane opponent, when champ select shows who it is
    const enemy = this.laneOpponent();
    const vs = enemy && b.vs.find((v) => v.champion === enemy.champion);
    if (vs) root.append(el('p', 'lolbuild__vs', `${t.vs} ${enemy.name}: WR ${pct(vs.wr)} · ${vs.games.toLocaleString(this.brain.lang)} ${t.games}`));

    document.body.append(root);
    this.node = root;
    this.onChange();
  }

  laneOpponent() {
    const info = this.info;
    if (!info?.enemies?.length) return null;
    return info.enemies.find((e) => e.role && e.role === info.role) || (info.enemies.length === 1 ? info.enemies[0] : null);
  }

  // ---------- asked by voice or in her chat ----------

  // "enséñame la build", "la build de Seraphine (top)": shown, and her line about it
  async ask(name, role = null) {
    const t = this.t;
    const status = await this.host.lolStatus?.().catch(() => null);
    const champ = name || this.info?.name;
    if (!champ) return t.noChamp;
    const res = await this.host.lolBuild(champ, role);
    if (res?.error === 'champ') return t.unknown(champ);
    if (!res?.ok && !status?.patch) return t.noKeyBuild;
    if (!res?.ok) return role ? this.missingLine(res) : t.notShown(res?.name || champ);
    return t.shown(role ? `${res.name || champ} ${t.roles[res.role] || ''}`.trim() : res.name || champ);
  }

  // "Capri, Seraphine top", "ponme runas de top": that lane put in the client, and her line about it.
  // null: a short one ("muy top") that wasn't a champion, for her brain to answer instead.
  async apply({ champion = null, role = null, loose = false } = {}) {
    const t = this.t;
    const res = await this.host.lolApply?.({ name: champion, role, loose }).catch(() => null);
    if (!res) return t.noKeyBuild;
    if (res.error === 'champ') return loose ? null : champion ? t.unknown(champion) : t.noChamp;
    return this.laneLine(res);
  }

  // a lane button in the panel
  async pickLane(champion, role) {
    const res = await this.host.lolApply?.({ champion, role }).catch(() => null);
    if (res) this.talk?.announce?.(this.laneLine(res), { quiet: true });
  }

  laneLine(res) {
    const t = this.t;
    if (!res.ok) {
      if (!res.role && !Object.values(res.roles || {}).some(Boolean)) return t.notShown(res.name || '');
      return this.missingLine(res);
    }
    const c = res.name || '';
    const r = t.roles[res.role] || res.role || '';
    if (res.pending) return t.lanePending(c, r);
    if (res.done) {
      const what = [res.done.runes && t.doneRunes, res.done.spells && t.doneSpells, res.done.items && t.doneItems].filter(Boolean);
      return what.length ? t.laneDone(c, r, what.join(', ')) : t.laneFailed(c, r);
    }
    return res.phase === 'InProgress' ? t.laneIngame(c, r) : t.laneShown(c, r);
  }

  // Your Riot API key, typed in her panel (hidden as you type) and checked with Riot before it's kept
  async askKey() {
    const t = this.t;
    for (;;) {
      const res = await this.guide.askText({ face: 'look', line: t.keyAsk, quote: t.keyHow, secret: true, placeholder: 'RGAPI-…' });
      if (!res?.text) return;
      const out = await this.host.lolRiotKey(res.text);
      if (out?.ok) {
        await this.guide.ask({ kind: 'done', face: 'grin', line: t.keyOk, actions: [{ id: 'ok', label: 'OK', primary: true }] });
        return;
      }
      const line = out?.error === 'format' ? t.keyFormat : out?.error === 'key' ? t.keyBad : t.keyRiot;
      const again = await this.guide.ask({ face: 'aside', line, actions: [{ id: 'again', label: '↻', primary: true }, { id: 'later', label: '×' }] });
      if (again !== 'again') return;
    }
  }

  // ---------- for her chat ----------

  // What's going on in League right now, with her numbers, for her chat; null outside the client
  context() {
    const c = this.info;
    if (!c) return null;
    const role = (r) => (r ? (LINES.en.roles[r] || r).toLowerCase() : '');
    const b = c.build;
    const lines = [];
    if (c.phase === 'champselect') {
      lines.push(`League of Legends right now: champ select. The user ${c.name ? `picked ${c.name}${c.role ? ` (${role(c.role)})` : ''}` : 'has not picked yet'}.`);
      if (c.allies?.length) lines.push(`Their team: ${c.allies.map((p) => `${p.name}${p.role ? ` ${role(p.role)}` : ''}`).join(', ')}.`);
      if (c.enemies?.length) lines.push(`Enemy team: ${c.enemies.map((p) => `${p.name}${p.role ? ` ${role(p.role)}` : ''}`).join(', ')}.`);
      const known = (c.vs || []).filter((v) => v.games);
      if (known.length) lines.push(`Matchups from your stats: ${known.map((v) => `vs ${v.name} WR ${Math.round(v.wr * 100)}% in ${v.games} games`).join('; ')}.`);
    } else if (c.phase === 'ingame') {
      lines.push(`League of Legends right now: in the match, minute ${c.minute}. The user plays ${c.name || 'a champion'}${c.role ? ` (${role(c.role)})` : ''}.`);
      const side = (ally) => (c.players || []).filter((p) => p.ally === ally && !p.me).map((p) => `${p.championName}${p.role ? ` ${role(p.role)}` : ''} lvl ${p.level} ${p.kda} [${p.items.join(', ') || 'no items'}]`).join('; ');
      const me = (c.players || []).find((p) => p.me);
      if (me) lines.push(`The user: lvl ${me.level} ${me.kda}, ${me.cs} cs [${me.items.join(', ') || 'no items'}].`);
      lines.push(`Allies: ${side(true)}.`, `Enemies: ${side(false)}.`);
    }
    if (b) {
      lines.push(`Your own stats for this pick (patch ${b.patch}, Diamond+ EUW, ${b.games} games, WR ${b.wr}%): runes ${b.runes.join(', ')}; spells ${b.spells.join(' + ')}; start ${b.start.join(', ')}; boots ${b.boots || '-'}; support item ${b.support || '-'}; core ${b.core.join(' > ')}; situational: ${b.situational.join(', ')}; skills ${b.skills || '-'}.`);
    } else lines.push('You have no stats of your own for this pick yet.');
    lines.push('When they ask about the matchup, the build or what to buy, answer from these numbers (mention the win rate and the number of games when it helps); anything not in them is your own hunch, say so. Only advice: never claim you play or buy for them.');
    return lines.join('\n');
  }
}
