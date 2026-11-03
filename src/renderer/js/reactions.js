// Her reactions: which of her existing acts (acting.js) she plays, and when, from what's going on. Nothing new is drawn
// here: it only picks among the animations she already has, with a cooldown so she doesn't fidget nonstop.

const COOLDOWN_MS = 6000;   // between two reactions of her own
const NOD_EVERY_MS = 1800;  // little nods while she talks out loud

const SWEET = /\b(?:gracias|te quiero|eres (?:la mejor|genial|incre[ií]ble)|buena (?:esa|chica)|bien hecho|me encantas|thank(?:s| you)|love you|you'?re the best|good job|well done)\b/iu;
const RUDE = /\b(?:tonta|in[uú]til|idiota|c[aá]llate|pesada|est[uú]pida|gilipollas|shut up|stupid|useless|idiot|dumb)\b/iu;
const SAD = /\b(?:triste|mal d[ií]a|cansad[oa]|agotad[oa]|me siento mal|deprimid[oa]|sad|tired|bad day|exhausted)\b/iu;
const WOW = /\b(?:en serio|no me digas|qu[ée] fuerte|flipa|incre[ií]ble|wow|no way|seriously)\b/iu;
const WIN = /\b(?:ganamos|hemos ganado|he ganado|victoria|win|won|gg)\b/iu;
const LOSE = /\b(?:perdimos|hemos perdido|he perdido|derrota|lost|we lost|feed(?:ing|eado)?)\b/iu;

export class Reactions {
  constructor({ capri }) {
    this.capri = capri;
    this.last = 0;
    this.lastNod = 0;
    this.lastName = '';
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

  // you said something to her
  heard(text) {
    if (RUDE.test(text)) return this.play('glare', { force: true });
    if (SAD.test(text)) return this.play('curious');
    if (SWEET.test(text)) return this.play('hop');
    if (WIN.test(text)) return this.play('victory');
    if (LOSE.test(text)) return this.play('shake');
    if (WOW.test(text)) return this.play('alarm');
    return false;
  }

  // her answer, once it's in
  answered(answer, said = '') {
    if (RUDE.test(said)) return setTimeout(() => this.play('huff', { force: true }), 1400);
    if (SAD.test(said)) return false;
    if (/(?:ja){2,}|(?:ha){2,}|jeje|lol/i.test(answer)) return this.play(Math.random() < 0.35 ? 'spin' : 'hop');
    if (answer.trim().endsWith('?')) return this.play('curious');
    return false;
  }

  // a sentence of hers starting out loud: a little nod, now and then
  talking() {
    const now = performance.now();
    if (now - this.lastNod < NOD_EVERY_MS || now - this.last < 1500) return;
    this.lastNod = now;
    this.capri.perform('talk', this.capri.towardCenter?.() ?? 0);
  }

  // something went wrong (no answer, a failed job)
  failed() {
    this.play('flinch', { force: true });
  }

  // League of Legends (lol.js)
  lol(event) {
    const act = { accepted: 'hop', banned: 'zap', picked: 'victory', ingame: 'spin', banFailed: 'flinch', pickFailed: 'flinch', client: 'huff' }[event.what];
    if (act) this.play(act, { force: true });
  }
}
