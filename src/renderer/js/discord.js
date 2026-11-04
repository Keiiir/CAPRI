// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// Your Discord call (main/discord.js reads who's in it): she greets everyone by name when you join, and whoever comes
// in after, out loud, and her voice also goes into the call through VB-CABLE (talk.js). Her chat knows who's there.

import { pick } from './util.js';

const GREET_GAP_MS = 4000; // between two greetings of hers
const HELLO_ONE = [
  (n) => `¡Ey, ${n}! ¿Qué tal te encuentras? Soy Capri.`,
  (n) => `Mira quién ha llegado. Hola, ${n}, soy Capri.`,
  (n) => `¡${n}! Hola, soy Capri. Llegas tarde, por cierto.`,
  (n) => `Hola, ${n}. Soy Capri, la que de verdad manda en esta llamada.`,
];
const HELLO_ALL = [
  (l) => `¡Ey, ${l}! Soy Capri. ¿Qué tal estáis?`,
  (l) => `Hola, ${l}. Soy Capri. Portaos bien, que os estoy escuchando.`,
];
const BYE = [
  (n) => `${n} se ha ido. Uno menos para perder.`,
  (n) => `Adiós, ${n}.`,
];

// a name as she says it out loud ("Keir" → "Keir")
const spoken = (name) => String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const list = (names) => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} y ${names.at(-1)}`);

export class DiscordCall {
  constructor({ talk, panel }) {
    this.talk = talk;
    this.panel = panel;
    this.on = false;
    this.call = null;
    this.people = [];
    this.me = null;
    this.lastGreet = 0;
    this.waiting = [];  // people to greet once the gap since the last greeting is over
    this.blindSaid = false;
    this.meMuted = null;
    setInterval(() => this.flush(), 1000);
  }

  setOn(on) {
    this.on = Boolean(on);
    this.talk.setCallOut(this.on).then((ok) => {
      if (this.on && !ok) this.note('No encuentro VB-CABLE: sin él, en la llamada no se me oye. Instálalo y reinicia el PC.');
    });
    if (!this.on) {
      this.call = null;
      this.people = [];
      this.waiting = [];
      this.blindSaid = false;
    }
  }

  note(line) {
    this.panel.say({ kind: 'info', face: 'aside', line, hold: 9000 });
  }

  update(state) {
    if (!this.on) return;
    if (!state?.ok) {
      if (state?.why === 'blind' && !this.blindSaid) {
        this.blindSaid = true;
        this.note('No veo quién está en tu llamada. Cierra Discord del todo (junto al reloj → Salir) y ábrelo otra vez.');
      }
      return;
    }
    this.blindSaid = false;
    this.me = state.me || this.me;
    const people = (state.people || []).filter((n) => n && n !== this.me);
    // you muted or unmuted yourself: said as that, never as someone arriving
    const meMuted = Boolean(state.meMuted);
    if (state.call && this.call === state.call && this.meMuted !== null && meMuted !== this.meMuted) {
      this.say(meMuted ? `${spoken(this.me) || 'Tú'}, silenciado.` : `${spoken(this.me) || 'Tú'}, ya se te oye.`);
    }
    this.meMuted = state.call ? meMuted : null;
    this.dm = Boolean(state.dm);
    if (!state.call) {
      this.call = null;
      this.people = [];
      this.waiting = [];
      return;
    }
    if (state.call !== this.call) {
      // just joined (or she just started watching): everyone at once
      this.call = state.call;
      this.people = people;
      this.waiting = [];
      if (people.length === 1) this.say(pick(HELLO_ONE)(spoken(people[0])));
      else if (people.length) this.say(pick(HELLO_ALL)(list(people.map(spoken))));
      return;
    }
    const came = people.filter((n) => !this.people.includes(n));
    const went = this.people.filter((n) => !people.includes(n));
    this.people = people;
    this.waiting.push(...came.filter((n) => !this.waiting.includes(n)));
    this.waiting = this.waiting.filter((n) => people.includes(n));
    if (went.length === 1 && !came.length && Math.random() < 0.4) this.say(pick(BYE)(spoken(went[0])));
  }

  flush() {
    if (!this.waiting.length || performance.now() - this.lastGreet < GREET_GAP_MS) return;
    if (this.talk.speaking) return;
    const names = this.waiting.splice(0);
    this.say(names.length === 1 ? pick(HELLO_ONE)(spoken(names[0])) : pick(HELLO_ALL)(list(names.map(spoken))));
  }

  say(text) {
    this.lastGreet = performance.now();
    this.talk.announce(text);
  }

  // for her chat: who's listening
  context() {
    if (!this.on || !this.call) return '';
    const who = this.people.length ? this.people.join(', ') : 'nobody else yet';
    return `You are in the user's Discord voice call "${this.call}" with: ${who}. Everything you say out loud is heard by everyone in the call, so you can talk to them by name. For now you only hear the user, not the others.`;
  }
}
