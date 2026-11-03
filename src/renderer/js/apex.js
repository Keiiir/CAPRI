// Apex Legends: while it's the game in front, she watches the bottom-left corner of your screen (your health bar and
// shield, apex-hud.js), about four times a second, on this PC only, and reacts: shot, shield cracked, low health,
// healed, a better shield. She sits on the shield cells' slot or on your banner, and "me disparan" sends her into her
// chip in the corner for a minute. She's left out of screen captures meanwhile, so she never reads herself.

import { readHud, hudSeats } from './apex-hud.js';
import { pick } from './util.js';

const EVERY_MS = 250;
const SAY_GAP_MS = 3000;      // between two lines of hers during a fight
const SAME_EVERY_MS = 8000;   // the same kind of line, at most this often
const HIT_POINTS = 8;         // lost this much in under a second: you're being shot
const QUIET_MS = 60000;       // "me disparan": out of the way this long
const LOST_AFTER = 12;        // frames without the bar (a menu, the map, dead): it's looked for again

const LINES = {
  es: {
    on: ['Modo Apex. Yo vigilo tu vida, tú dispara.', 'A ver qué tal se te da hoy. Te cubro la espalda.'],
    hit: ['¡Te están dando!', '¡Cuidado, te disparan!', 'Eso ha dolido.', '¡A cubierto!'],
    cracked: ['¡Escudo roto!', 'Sin escudo, ojo.', 'Te han dejado sin escudo.'],
    low: ['¡Cúrate ya!', 'Estás a nada, métete a cubierto.', 'Vida baja, no te asomes.'],
    healed: ['Como nuevo.', 'Mucho mejor.', 'Vale, vuelves a estar entero.'],
    tier: { B: 'Escudo azul. Algo es algo.', P: 'Escudo morado, eso es otra cosa.', G: 'Escudo dorado. Qué lujo.', R: 'Escudo rojo. Ahora sí.' },
    quiet: 'Vale, me quito. Céntrate.',
    back: 'Ya estoy aquí otra vez.',
  },
  en: {
    on: ["Apex mode. I'll watch your health, you shoot.", "Let's see how you do today. I've got your back."],
    hit: ["You're getting hit!", 'Watch it, they are shooting you!', 'That one hurt.', 'Take cover!'],
    cracked: ['Shield cracked!', 'No shield, careful.', 'They broke your shield.'],
    low: ['Heal up, now!', "You're one shot, get to cover.", "Low health, don't peek."],
    healed: ['Good as new.', 'Much better.', "Okay, you're back in one piece."],
    tier: { B: 'Blue shield. Better than nothing.', P: "Purple shield, now we're talking.", G: 'Gold shield. Fancy.', R: 'Red shield. Now we mean it.' },
    quiet: "Fine, I'm out of the way. Focus.",
    back: "I'm back.",
  },
};
const TIERS = ['W', 'B', 'P', 'G', 'R'];

export class Apex {
  constructor({ capri, host, talk, reactions, brain }) {
    this.capri = capri;
    this.host = host;
    this.talk = talk;
    this.reactions = reactions;
    this.brain = brain;
    this.on = false;
    this.stream = null;
    this.bar = null;
    this.lost = 0;
    this.prev = null;       // the last reading: { health, shield, at }
    this.recent = [];       // readings of the last second
    this.lastSaid = 0;
    this.saidKind = {};     // kind -> when she last said one of those
    this.quietUntil = 0;
    this.tier = null;
  }

  get t() {
    return LINES[this.brain.lang] || LINES.en;
  }

  get quiet() {
    return Date.now() < this.quietUntil;
  }

  async start() {
    if (this.on) return;
    this.on = true;
    try {
      await this.host.apexCapture(true);
      this.stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 5 }, audio: false });
    } catch (err) {
      console.warn('[capri] apex: no screen capture', err.message);
      this.on = false;
      this.host.apexCapture(false);
      return;
    }
    this.video = document.createElement('video');
    this.video.muted = true;
    this.video.srcObject = this.stream;
    await this.video.play().catch(() => {});
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    this.timer = setInterval(() => this.look(), EVERY_MS);
    this.say(pick(this.t.on), { force: true });
  }

  stop() {
    if (!this.on) return;
    this.on = false;
    clearInterval(this.timer);
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
    this.host.apexCapture(false);
    this.capri.hudSeats = [];
    this.bar = null;
    this.prev = null;
  }

  // one look at the corner of the screen
  look() {
    const v = this.video;
    if (!v || !v.videoWidth) return;
    const vw = v.videoWidth;
    const vh = v.videoHeight;
    const cw = Math.floor(vw * 0.45);
    const ch = Math.floor(vh * 0.25);
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    this.ctx.drawImage(v, 0, vh - ch, cw, ch, 0, 0, cw, ch);
    const img = this.ctx.getImageData(0, 0, cw, ch);
    const read = readHud(img, { from: { x: 0, y: vh - ch }, screenH: vh, bar: this.bar });
    if (!read) {
      if (++this.lost >= LOST_AFTER) {
        this.bar = null; // looked for again (another resolution, the HUD moved)
        this.prev = null;
        this.recent = [];
      }
      return;
    }
    this.lost = 0;
    if (!this.bar) {
      this.bar = read.bar;
      this.placeSeats(vw, vh);
    }
    this.react(read);
  }

  // the shield cells' slot and your banner, as seats in her window (the capture is in screen pixels)
  placeSeats(vw, vh) {
    const { w, h } = this.capri.view;
    const kx = w / vw;
    const ky = h / vh;
    const seats = hudSeats(this.bar);
    this.capri.hudSeats = Object.entries(seats).map(([name, r]) => ({
      id: `hud:${name}`, name, x: r.x * kx, y: r.y * ky, w: r.w * kx, h: r.h * ky, hud: true, max: false,
    }));
    if (!this.quiet) this.sit('cells');
  }

  sit(name) {
    const seat = this.capri.hudSeats?.find((s) => s.name === name);
    if (!seat) return false;
    if (this.capri.stowed) this.capri.unstow();
    this.capri.whenFree(() => this.capri.sitOn({ win: seat, dx: seat.w / 2 }));
    return true;
  }

  react({ health, shield, tier }) {
    const now = Date.now();
    const total = health + shield;
    this.recent = this.recent.filter((r) => now - r.at < 1000).concat([{ total, at: now }]);
    const prev = this.prev;
    this.prev = { health, shield, at: now };
    if (!prev) {
      this.tier = tier;
      return;
    }
    const peak = Math.max(...this.recent.map((r) => r.total));
    // low health first: it matters more than the shield going with it
    if (prev.health > 30 && health <= 30 && health > 0) return this.event('low', 'alarm');
    if (prev.shield > 0 && shield === 0 && health > 0) return this.event('cracked', 'shake');
    if (peak - total >= HIT_POINTS && total < prev.health + prev.shield) {
      this.recent = [{ total, at: now }];
      return this.event('hit', 'flinch');
    }
    if (prev.health < 60 && health === 100) return this.event('healed', 'hop');
    if (tier && this.tier && TIERS.indexOf(tier) > TIERS.indexOf(this.tier) && shield > 0) {
      this.tier = tier;
      return this.event('tier', 'victory', this.t.tier[tier]);
    }
    if (tier && shield > 0) this.tier = tier;
    return undefined;
  }

  event(kind, act, line = null) {
    if (this.quiet) return;
    this.reactions?.play(act, { force: true });
    this.say(line || pick(this.t[kind]), { kind });
  }

  say(line, { force = false, kind = 'other' } = {}) {
    if (!line) return;
    const now = Date.now();
    if (!force && (now - this.lastSaid < SAY_GAP_MS || now - (this.saidKind[kind] || 0) < SAME_EVERY_MS)) return;
    this.lastSaid = force ? 0 : now; // her hello doesn't hold back the first warning
    this.saidKind[kind] = now;
    this.talk.announce(line, { quiet: true });
  }

  // "me disparan": into her chip in the corner, quiet, for a minute; then back on her seat
  getOut() {
    this.quietUntil = Date.now() + QUIET_MS;
    this.talk.hush();
    this.talk.announce(this.t.quiet, { quiet: true });
    setTimeout(() => this.capri.stow(), 900);
    clearTimeout(this.backTimer);
    this.backTimer = setTimeout(() => {
      if (!this.on) return;
      this.capri.unstow().then(() => {
        this.say(this.t.back, { force: true });
        this.sit('cells');
      });
    }, QUIET_MS);
  }
}
