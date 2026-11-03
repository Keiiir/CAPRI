// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// Apex Legends: while it's the game in front, she watches the bottom-left corner of your screen (your health bar and
// shield, apex-hud.js), about four times a second, on this PC only, and reacts: shot, shield cracked, low health,
// healed, a better shield. She sits on the shield cells' slot or on your banner, and "me disparan" sends her into her
// chip in the corner for a minute. She's left out of screen captures meanwhile, so she never reads herself.

import { readHud, hudSeats } from './apex-hud.js';
import { pick } from './util.js';

const EVERY_MS = 250;
const SAY_GAP_MS = 3000;      // between two lines of hers during a fight
const SAME_EVERY_MS = 10000;  // the same kind of line, at most this often
const HIT_POINTS = 5;         // health or shield lost between two steady readings: you're taking damage
const STEADY = 4;             // readings in a row that must agree (one second)
const QUIET_MS = 60000;       // "me disparan": out of the way this long
const LOST_AFTER = 12;        // frames without the bar (a menu, the map, dead): it's looked for again

const LINES = {
  es: {
    on: ['Modo Apex. Yo vigilo tu vida, tú dispara.', 'A ver qué tal se te da hoy. Te cubro la espalda.'],
    hit: ['Te están haciendo daño.', 'Te baja la vida, ojo.', 'Estás perdiendo vida.'],
    shieldHit: ['Te baja el escudo.', 'Te están quitando escudo.', 'Ojo, pierdes escudo.'],
    cracked: ['¡Escudo roto!', 'Sin escudo, ojo.', 'Te han dejado sin escudo.'],
    low: ['¡Cúrate ya!', 'Estás a nada, métete a cubierto.', 'Vida baja, no te asomes.'],
    healed: ['Como nuevo.', 'Mucho mejor.', 'Vale, vuelves a estar entero.'],
    tier: { B: 'Escudo azul. Algo es algo.', P: 'Escudo morado, eso es otra cosa.', G: 'Escudo dorado. Qué lujo.', R: 'Escudo rojo. Ahora sí.' },
    quiet: 'Vale, me quito. Céntrate.',
    back: 'Ya estoy aquí otra vez.',
  },
  en: {
    on: ["Apex mode. I'll watch your health, you shoot.", "Let's see how you do today. I've got your back."],
    hit: ["You're taking damage.", 'Your health is dropping, careful.', "You're losing health."],
    shieldHit: ['Your shield is dropping.', "You're losing shield.", 'Careful, shield going down.'],
    cracked: ['Shield cracked!', 'No shield, careful.', 'They broke your shield.'],
    low: ['Heal up, now!', "You're one shot, get to cover.", "Low health, don't peek."],
    healed: ['Good as new.', 'Much better.', "Okay, you're back in one piece."],
    tier: { B: 'Blue shield. Better than nothing.', P: "Purple shield, now we're talking.", G: 'Gold shield. Fancy.', R: 'Red shield. Now we mean it.' },
    quiet: "Fine, I'm out of the way. Focus.",
    back: "I'm back.",
  },
};
const TIERS = ['W', 'B', 'P', 'G', 'R'];
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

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
    this.best = null;       // the best shield level seen this life (only a better one is news)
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
        this.best = null; // a new life: any shield is news again
      }
      return;
    }
    this.lost = 0;
    if (!this.bar) {
      this.bar = read.bar;
      this.calmUntil = Date.now() + 5000; // the first seconds: she only notes the shield you start with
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

  // A change only counts once it holds: the last few readings agree (a muzzle flash, a hit marker or the scene behind
  // the HUD can throw one reading off). Then it's compared with the last state that held.
  react({ health, shield, tier }) {
    const now = Date.now();
    this.recent = this.recent.filter((r) => now - r.at < 1500).concat([{ health, shield, tier, at: now }]);
    const last = this.recent.slice(-STEADY);
    if (last.length < STEADY) return undefined;
    const spread = (k) => Math.max(...last.map((r) => r[k])) - Math.min(...last.map((r) => r[k]));
    if (spread('health') > 4 || spread('shield') > 6) return undefined; // still moving: wait for it to settle
    const now2 = { health: median(last.map((r) => r.health)), shield: median(last.map((r) => r.shield)) };
    const prev = this.prev;
    this.prev = { ...now2, at: now };
    // the shield's level, once its colour has held a while (2 s) and only if it's better than any this life
    const tiers = this.recent.filter((r) => now - r.at < 1500 && r.shield > 0).map((r) => r.tier);
    const steadyTier = tiers.length >= STEADY && tiers.every((t) => t === tiers[0]) ? tiers[0] : null;
    if (!prev) {
      this.best = steadyTier || this.best || null;
      return undefined;
    }
    // what really went down between two steady readings (whatever did it: a shot, the storm, a fall)
    const lostHealth = prev.health - now2.health;
    const lostShield = prev.shield - now2.shield;
    if (prev.health > 30 && now2.health <= 30 && now2.health > 0) return this.event('low', 'alarm');
    if (lostHealth >= HIT_POINTS) return this.event('hit', 'flinch');
    if (lostShield >= HIT_POINTS) return this.event('shieldHit', 'flinch', null, 'hit');
    if (prev.health < 60 && now2.health >= 98) return this.event('healed', 'hop');
    if (steadyTier && now < (this.calmUntil || 0)) {
      this.best = steadyTier; // the shield you had when she started looking: not news
      return undefined;
    }
    if (steadyTier && steadyTier !== 'W' && (!this.best || TIERS.indexOf(steadyTier) > TIERS.indexOf(this.best))) {
      this.best = steadyTier;
      return this.event('tier', 'victory', this.t.tier[steadyTier]);
    }
    if (steadyTier && !this.best) this.best = steadyTier;
    return undefined;
  }

  event(kind, act, line = null, family = kind) {
    if (this.host.apexSnap && this.canvas) this.host.apexSnap({ kind, png: this.canvas.toDataURL('image/png'), read: this.prev });
    if (this.quiet) return;
    this.reactions?.play(act, { force: true });
    this.say(line || pick(this.t[kind]), { kind: family }); // shield and health damage share one cooldown
  }

  say(line, { force = false, kind = 'other' } = {}) {
    if (!line) return;
    const now = Date.now();
    const urgent = kind === 'low' || kind === 'cracked'; // these don't wait for her last line, only for their own
    if (!force && ((!urgent && now - this.lastSaid < SAY_GAP_MS) || now - (this.saidKind[kind] || 0) < SAME_EVERY_MS)) return;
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
