// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// Her reactions: little scenes built from what she already has, her acts (acting.js), her effects (fx.js) and her
// sounds (voice.js), played from what's going on. Nothing new is drawn here: it only picks and combines them, with a
// cooldown so she doesn't fidget nonstop.

import { sleep, rand, pick } from './util.js';

const COOLDOWN_MS = 6000;   // between two reactions of her own
const NOD_EVERY_MS = 1800;  // little nods while she talks out loud
const RED = [1, 0.13, 0.32];
const GREEN = [0.21, 1, 0.48];
const INK = [0.08, 0.06, 0.11];

const SWEET = /\b(?:gracias|te quiero|eres (?:la mejor|genial|incre[ií]ble)|buena (?:esa|chica)|bien hecho|me encantas|thank(?:s| you)|love you|you'?re the best|good job|well done)\b/iu;
const RUDE = /\b(?:tonta|in[uú]til|idiota|c[aá]llate|pesada|est[uú]pida|gilipollas|shut up|stupid|useless|idiot|dumb)\b/iu;
const SAD = /\b(?:triste|mal d[ií]a|cansad[oa]|agotad[oa]|me siento mal|deprimid[oa]|sad|tired|bad day|exhausted)\b/iu;
const WOW = /\b(?:en serio|no me digas|qu[ée] fuerte|flipa|incre[ií]ble|wow|no way|seriously)\b/iu;
const WIN = /\b(?:ganamos|hemos ganado|he ganado|victoria|win|won|gg)\b/iu;
const LOSE = /\b(?:perdimos|hemos perdido|he perdido|derrota|lost|we lost|feed(?:ing|eado)?)\b/iu;

export class Reactions {
  constructor({ capri, voice }) {
    this.capri = capri;
    this.voice = voice;
    this.last = 0;
    this.lastNod = 0;
    this.lastName = '';
  }

  get here() {
    return !this.capri.stowed && !this.capri.dormant && !this.capri.hidden;
  }

  // where her head is, and how big she is right now
  at() {
    const h = this.capri.head();
    return { x: h.x, y: h.y, s: this.capri.scale };
  }

  // her head right now, raised by `up` (scaled): for effects that follow her while she moves
  headAt(up = 0) {
    const h = this.capri.head();
    return { x: h.x, y: h.y + up * this.capri.scale };
  }

  // one of her acts, unless she just did something, or it's the same as last time
  play(name, { force = false } = {}) {
    const now = performance.now();
    if (!force && (now - this.last < COOLDOWN_MS || name === this.lastName)) return false;
    this.last = now;
    this.lastName = name;
    this.capri.perform(name, this.capri.towardCenter?.() ?? 0);
    return true;
  }

  // a close-up of her face, beside her (cut-ins from her own art)
  closeUp(kind) {
    const spot = this.capri.cutinAt?.(this.capri.towardCenter?.() ?? 1);
    if (spot) this.capri.fx.cutin(...spot, { kind });
  }

  sound(cue) {
    this.voice?.play(cue);
  }

  // ---------- scenes ----------

  // the match accepted: she charges up and throws a red bolt into the sky
  async accepted() {
    if (!this.here) return;
    const { x, y, s } = this.at();
    this.play('zap', { force: true });
    this.sound('charge');
    this.capri.fx.burst(x, y - 40 * s, { count: 18, inward: true, power: 0.7, spread: 140 * s });
    await sleep(520);
    this.sound('bolt');
    this.capri.fx.bolt({ x, y: y - 50 * s }, { x: x + rand(-160, 160), y: 0 }, { life: 520, forks: 4, width: 5 });
    this.capri.fx.ring(x, y - 40 * s, { size: 1.2 });
    this.capri.fx.burst(x, y - 40 * s, { count: 30, power: 1.1, spread: 160 * s });
    this.capri.flash([RED, INK, RED]);
  }

  // a ban: she glares, the air around her gets cut to pieces and crackles, and all her eyes stare
  async banned() {
    if (!this.here) return;
    const { x, y, s } = this.at();
    this.play('glare', { force: true });
    this.sound('jealous');
    this.capri.fx.slices(x - 90 * s, y - 70 * s, 180 * s, 280 * s, { count: 6 });
    this.capri.fx.crackle(() => this.headAt(-20), { life: 900, radius: 70 * s, count: 4 });
    await sleep(380);
    this.closeUp('many');
    this.capri.flash([RED, INK]);
  }

  // a pick locked in: her victory, with speed lines round her
  picked() {
    if (!this.here) return;
    const { x, y, s } = this.at();
    this.play('victory', { force: true });
    this.capri.fx.lines(x, y - 40 * s, { inner: 150 * s + 30, life: 700 });
  }

  // in game: a spin inside a vortex
  ingame() {
    if (!this.here) return;
    const { x, y, s } = this.at();
    this.play('spin', { force: true });
    this.sound('rise');
    this.capri.fx.vortex(x, y - 30 * s, { radius: 190 * s, life: 520 });
  }

  // something went wrong: knocked back, dizzy, her error sound
  failed() {
    if (!this.here) return;
    const { x, y, s } = this.at();
    this.play('flinch', { force: true });
    this.sound('error');
    this.capri.fx.dizzy(() => this.headAt(-70), { life: 1800 });
  }

  // ---------- conversation ----------

  // you said something to her
  heard(text) {
    if (!this.here) return false;
    const { x, y, s } = this.at();
    if (RUDE.test(text)) {
      this.play('glare', { force: true });
      this.sound('jealous');
      setTimeout(() => this.closeUp('many'), 350);
      return true;
    }
    if (SAD.test(text)) return this.play('curious');
    if (SWEET.test(text) && this.play('hop')) {
      this.sound('star');
      this.capri.fx.burst(x, y - 40 * s, { count: 16, power: 0.5, spread: 110 * s });
      return true;
    }
    if (WIN.test(text)) return this.picked();
    if (LOSE.test(text) && this.play('shake')) {
      this.capri.fx.dizzy(() => this.headAt(-70), { life: 1600 });
      return true;
    }
    if (WOW.test(text) && this.play('alarm')) {
      this.capri.fx.lines(x, y - 40 * s, { inner: 120 * s + 20, life: 480 });
      return true;
    }
    return false;
  }

  // her answer, once it's in
  answered(answer, said = '') {
    if (!this.here) return false;
    if (RUDE.test(said)) return setTimeout(() => this.play('huff', { force: true }), 1400);
    if (SAD.test(said)) return false;
    if (/(?:ja){2,}|(?:ha){2,}|jeje|lol/i.test(answer)) {
      const did = this.play(Math.random() < 0.4 ? 'spin' : 'hop');
      if (did) setTimeout(() => this.closeUp(pick(['laugh', 'grin'])), 250);
      return did;
    }
    if (answer.includes('!') && Math.random() < 0.3) return this.play('hop');
    if (answer.trim().endsWith('?')) return this.play('curious');
    return false;
  }

  // she starts listening to you: a soft ring off her
  listening() {
    if (!this.here) return;
    const { x, y, s } = this.at();
    this.capri.fx.ring(x, y - 40 * s, { size: 0.5 });
  }

  // a sentence of hers starting out loud: a little nod, and now and then her data glyphs
  talking() {
    if (!this.here) return;
    const now = performance.now();
    if (Math.random() < 0.35) this.capri.shed?.();
    if (now - this.lastNod < NOD_EVERY_MS || now - this.last < 1500) return;
    this.lastNod = now;
    this.capri.perform('talk', this.capri.towardCenter?.() ?? 0);
  }

  // League of Legends (lol.js)
  lol(event) {
    const scene = { accepted: () => this.accepted(), banned: () => this.banned(), picked: () => this.picked(), ingame: () => this.ingame(),
      banFailed: () => this.failed(), pickFailed: () => this.failed(), client: () => this.play('huff', { force: true }) }[event.what];
    scene?.();
  }
}
