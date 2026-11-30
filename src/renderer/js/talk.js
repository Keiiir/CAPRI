// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// Talking to her out loud: Ctrl+Alt+Space (or her menu) and you speak; she stops listening when you go
// quiet (or press it again), hears you on your PC (speech.js), answers in her chat as usual, and says
// it out loud, sentence by sentence as it comes in. Press it while she talks and she stops to listen.
// Ctrl+Alt+M leaves the mic open instead: you just talk, she answers, and she listens again once she's
// done (she doesn't listen while she talks, so she never hears herself). Ctrl+Alt+M again closes it.

const SAMPLE_RATE = 16000;
const FRAME = 2048;               // samples per mic frame (128 ms)
const QUIET_AFTER_MS = 1300;      // this long without your voice after you spoke: you're done (a short pause to think doesn't cut you)
const NOTHING_AFTER_MS = 8000;    // nothing said at all in this long: she gives up
const LONGEST_MS = 30000;         // a single turn never runs longer
const PREROLL = 7;                // frames kept from before you start talking, mic left open (~0.9 s)
const RESUME_AFTER_MS = 400;      // she's done talking: this long, then she listens again
const WARM_MS = 20000;            // after you spoke, the mic stays ready this long, so the next press is instant
const WAKE_QUIET_MS = 600;        // waiting for her name: a phrase ends after this much quiet
const WAKE_LONGEST_MS = 9000;     // a phrase is cut here and heard anyway ("Oye Capri, acepta, banea a… y pickea a…")
const TALK_IDLE_MS = 30000;       // called by her name: this long without you saying anything, she goes back to waiting for it
// "oye Capri", "hey Capri", "ok Capri", "eh Capri", "Capri" (and what the ears make of both), then maybe the ask.
// Heard without accents or capitals; one stray word before is fine ("bueno, oye Capri").
const CALL = '(?:oye|oie|olle|oyes|hoy|oi|oiga|hey|ei|ey|eh|ok|okay|okey|oke|hola|vale|venga)';
const NAME = '(?:capri|kapri|capry|kapry|cabri|kabri|gabri|capi|kapi|capre|capris|caprii|cappri|kepri|capriz)';
const WAKE = new RegExp(`^\\W*(?:\\w+\\W+)?(?:${CALL}\\W+)?${NAME}\\b\\W*(.*)$`, 'i');
const BYE = /^\W*(?:ad[ií]os|hasta luego|nos vemos|ya est[aá]|eso es todo|nada m[aá]s|para ya|c[aá]llate un rato|gracias,? capri|bye|that'?s all)\b/i;
const plain = (text) => String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
// in the middle of a phrase (people talking in the room, then "oye Capri…"): only with the call before her name
const WAKE_INSIDE = new RegExp(`\\b${CALL}\\W+${NAME}\\b\\W*(.*)$`, 'i');
const WAKE_AT_ONCE = 2;           // phrases being heard at the same time while waiting for her name
const WAKE_CHECK_MS = 3000;       // "Oye Capri" on but not listening (no mic yet, or it went away): tried again this often
const CUT_IN_FRAMES = 3;          // you talking over her this many frames in a row (~0.4 s) cuts her off
const SENTENCE = /[^.!?¡¿…\n]*[.!?…]+["'»)\]]*(?=\s|$)|[^\n]+\n/g;

const WORDS = {
  es: {
    listening: 'Te escucho… (Ctrl+Alt+Space para enviar)',
    open: 'Micro abierto: habla cuando quieras (Ctrl+Alt+M lo cierra)',
    openOn: 'Micro abierto. Te escucho todo el rato hasta que pulses Ctrl+Alt+M.',
    openOff: 'Micro cerrado.',
    busy: 'Te escucho cuando acabe de hablar…',
    stillPreparing: 'Aún me estoy descargando la voz, dame un momento…',
    hearing: 'Procesando lo que has dicho…',
    nothing: 'No te he oído nada, choom. Prueba otra vez.',
    noMic: 'No puedo abrir tu micrófono:',
    download: (mb) => `Me falta bajar mis oídos y mi voz (${mb} MB, solo una vez). Voy a ello…`,
    downloading: (what, pct) => `Descargando ${what}… ${pct} %`,
    unpacking: (what) => `Instalando ${what}…`,
    ready: 'Lista. Ya puedes hablarme.',
    failed: 'No he podido preparar la voz:',
    engine: 'Falta el motor de voz. Ejecuta "npm install" en la carpeta de CAPRI.',
    ears: 'mis oídos', voice: 'mi voz',
  },
  en: {
    listening: 'Listening… (Ctrl+Alt+Space to send)',
    open: 'Mic open: talk whenever you like (Ctrl+Alt+M closes it)',
    openOn: 'Mic open. I’m listening until you press Ctrl+Alt+M.',
    openOff: 'Mic closed.',
    busy: 'I’ll listen once I’m done talking…',
    stillPreparing: 'Still downloading my voice, give me a moment…',
    hearing: 'Working out what you said…',
    nothing: "Didn't catch a thing, choom. Try again.",
    noMic: "Can't open your mic:",
    download: (mb) => `I need my ears and my voice first (${mb} MB, just once). On it…`,
    downloading: (what, pct) => `Downloading ${what}… ${pct} %`,
    unpacking: (what) => `Installing ${what}…`,
    ready: 'Ready. Talk to me.',
    failed: "Couldn't set up my voice:",
    engine: 'The voice engine is missing. Run "npm install" in the CAPRI folder.',
    ears: 'my ears', voice: 'my voice',
  },
};

export class Talk {
  constructor({ chat, panel, capri, host, brain, voice }) {
    this.chat = chat;
    this.voice = voice; // her sound cues (voice.js): a blip when she's ready to hear you
    this.panel = panel;
    this.capri = capri;
    this.host = host;
    this.brain = brain;
    this.state = 'idle'; // idle, preparing, listening, hearing, waiting (mic open, her turn)
    this.openMode = false; // the mic left open (Ctrl+Alt+M)
    this.doneAt = 0;       // when she last went quiet, mic open
    this.mic = null;     // { stream, ctx, node, source }
    this.frames = [];
    this.out = null;     // her voice: { ctx, analyser, data }
    this.queue = [];     // sentences waiting to be said, in order: Promise<{ samples, sampleRate } | null>
    this.playing = null; // the AudioBufferSourceNode she's saying now
    this.speakingTurn = 0;
    this.spokenUpTo = 0; // how much of the answer coming in has been queued already
    this.level = 0;
    host.onSpeechProgress((p) => this.progress(p));
    // the MIC button in her chat: the mic left open, or closed (same as Ctrl+Alt+M)
    this.micButton = panel.el.querySelector('.panel__mic');
    this.micButton?.addEventListener('click', (e) => {
      e.preventDefault();
      this.toggleOpen();
    });
    chat.onStream = (id, text) => this.onStream(id, text);
    chat.onAnswer = (answer, info) => this.onAnswer(answer, info);
    chat.onClosed = () => {
      this.hush();
      if (this.openMode) this.setOpen(false);
      if (this.state === 'listening' || this.state === 'waiting') {
        this.state = 'idle';
        if (!this.wakeOn) this.closeMic();
        this.panel.el.classList.remove('is-listening');
      }
    };
    requestAnimationFrame(() => this.tick());
    // a timer too, not only frames: waiting for her name never depends on her window being drawn
    this.wakeCheck = setInterval(() => this.keepWaking(), WAKE_CHECK_MS);
  }

  // "Oye Capri" on and nothing going on, but not waiting for it (the mic wasn't there yet, or went away): again
  keepWaking() {
    if (!this.wakeOn || this.openMode || this.state !== 'idle') return;
    if (this.chat.turn || this.playing || this.queue.length) return;
    this.startWake();
  }

  get w() {
    return WORDS[this.brain.lang] || WORDS.en;
  }

  // Ctrl+Alt+M: the mic left open, or closed again
  async toggleOpen() {
    if (this.openMode) {
      this.byName = false;
      this.byeAfter = false;
      this.setOpen(false);
      this.hush();
      this.closeMic();
      this.state = 'idle';
      this.panel.el.classList.remove('is-listening');
      this.restorePlaceholder();
      this.note(this.w.openOff);
      return;
    }
    if (this.state === 'preparing') return this.note(this.w.stillPreparing);
    if (this.state === 'hearing') return;
    if (this.state === 'waking' || this.state === 'wake-hearing') this.state = 'idle';
    this.hush();
    if (!(await this.ready())) return;
    await this.chat.start();
    if (!this.chat.open) return;
    if (this.chat.turn) this.chat.stopTurn();
    this.closeMic();
    this.setOpen(true);
    this.note(this.w.openOn);
    await this.listen();
    if (!this.mic) this.setOpen(false); // no mic after all
  }

  setOpen(on) {
    this.openMode = on;
    this.host.speechOpen?.(on);
    this.micButton?.classList.toggle('is-on', on);
    this.micButton?.setAttribute('aria-pressed', String(on));
  }

  // Ctrl+Alt+Space
  async toggle() {
    if (this.openMode) {
      // mic open: cut her off and listen, or send what you said right now
      if (this.speaking || this.state === 'waiting') {
        this.hush();
        this.chat.stopTurn();
        return this.resume();
      }
      if (this.state === 'listening' && this.spokeAt) return this.finish();
      return undefined;
    }
    if (this.state === 'listening') return this.finish();
    if (this.state === 'waking' || this.state === 'wake-hearing') this.state = 'idle';
    if (this.state === 'preparing') return this.note(this.w.stillPreparing);
    if (this.state === 'hearing') return undefined;
    this.hush(); // she was talking: you cut in
    if (!(await this.ready())) return undefined;
    await this.chat.start();
    if (!this.chat.open) return undefined; // nothing to answer with yet: her setup is up instead
    if (this.chat.turn) this.chat.stopTurn();
    return this.listen();
  }

  // ---------- her ears and her voice, downloaded the first time ----------

  async ready() {
    const status = await this.host.speechStatus();
    if (status.ok) return true;
    const { w } = this;
    await this.chat.start();
    if (!status.engine) {
      this.note(`${w.engine} (${status.engineError})`);
      return false;
    }
    this.state = 'preparing';
    this.note(w.download(Math.round(status.bytes / 1e6)));
    const res = await this.host.speechPrepare();
    this.state = 'idle';
    this.note(res.ok ? w.ready : `${w.failed} ${res.error}`);
    return res.ok; // set up: she listens right away
  }

  progress({ id, step, got, total }) {
    const { w } = this;
    const what = id === 'ears' ? w.ears : w.voice;
    if (step === 'download') this.placeholder(w.downloading(what, total ? Math.floor((got / total) * 100) : '…'));
    else if (step === 'unpack') this.placeholder(w.unpacking(what));
  }

  // ---------- listening ----------

  async listen() {
    clearTimeout(this.coolTimer);
    if (this.mic) {
      this.resume(); // still warm from a moment ago: listening right away
      return;
    }
    if (!(await this.openMic())) return;
    this.resume();
    this.capri.perform?.('curious', this.capri.towardCenter?.() ?? 0);
  }

  // the mic, open and feeding onFrame (whatever she's doing with it); opened once even if asked twice at the same time
  openMic() {
    if (this.mic) return Promise.resolve(true);
    this.opening ??= this.openMicNow().finally(() => { this.opening = null; });
    return this.opening;
  }

  async openMicNow() {
    if (this.mic) return true;
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: false },
      });
    } catch (err) {
      // said once, not every few seconds while she keeps trying to listen for her name
      if (!this.wakeOn || this.micError !== err.message) this.note(`${this.w.noMic} ${err.message}`);
      this.micError = err.message;
      return false;
    }
    this.micError = '';
    // the mic unplugged or changed: closed, and opened again with the new one
    stream.getAudioTracks().forEach((track) => track.addEventListener('ended', () => {
      if (this.mic?.stream !== stream) return;
      this.closeMic();
      if (this.state === 'waking') this.state = 'idle';
    }));
    const ctx = new AudioContext({ sampleRate: SAMPLE_RATE });
    const source = ctx.createMediaStreamSource(stream);
    const node = ctx.createScriptProcessor(FRAME, 1, 1);
    this.frames = [];
    this.started = performance.now();
    this.spokeAt = 0;
    this.lastVoice = 0;
    this.floor = 0.004; // the room's own noise, learned as it goes
    node.onaudioprocess = (e) => this.onFrame(e.inputBuffer.getChannelData(0));
    source.connect(node);
    node.connect(ctx.destination); // a ScriptProcessor only runs while connected (it outputs silence)
    this.mic = { stream, ctx, node, source };
    return true;
  }

  // ---------- "Oye Capri" (her menu): the mic left on, waiting for her name ----------

  async setWake(on) {
    this.wakeOn = Boolean(on);
    if (this.wakeOn) {
      await this.earsForWake();
      if (this.state === 'idle' && !this.openMode) await this.startWake();
    } else if (this.state === 'waking' || this.state === 'wake-hearing') {
      this.state = 'idle';
      this.closeMic();
    }
  }

  // her ears on your PC, there before she waits for her name: downloaded if missing, without asking
  async earsForWake() {
    const status = await this.host.speechStatus().catch(() => null);
    if (!status || status.ok || !status.engine || !status.missing?.includes('ears')) return;
    if (this.state !== 'idle') return;
    this.state = 'preparing';
    this.note(this.w.download(Math.round(status.bytes / 1e6)));
    const res = await this.host.speechPrepare();
    this.state = 'idle';
    this.note(res.ok ? this.w.ready : `${this.w.failed} ${res.error}`);
  }

  async startWake() {
    if (!this.wakeOn || this.openMode || (this.state !== 'idle' && this.state !== 'waking')) return;
    if (!(await this.openMic())) return;
    if (!this.wakeOn || this.openMode || (this.state !== 'idle' && this.state !== 'waking')) return; // changed meanwhile
    clearTimeout(this.coolTimer);
    this.state = 'waking';
    this.frames = [];
    this.wakeSpoke = 0;
    this.wakeQuiet = 0;
  }

  // waiting for her name: a short phrase, then heard to see if it starts with it
  wakeFrame(input, rms) {
    // timed in audio, not on the clock (128 ms a frame), so a busy PC can't stretch or squeeze a phrase
    const loud = rms > Math.max(0.012, this.floor * 3);
    this.frames.push(Float32Array.from(input));
    if (loud) {
      this.wakeSpoke = (this.wakeSpoke || 0) + 1;
      this.wakeQuiet = 0;
    } else {
      this.floor = this.floor * 0.95 + rms * 0.05;
      if (this.wakeSpoke) this.wakeQuiet = (this.wakeQuiet || 0) + 1;
    }
    if (!this.wakeSpoke) {
      if (this.frames.length > PREROLL) this.frames.shift();
      return;
    }
    const frameMs = (FRAME / SAMPLE_RATE) * 1000;
    const long = this.frames.length * frameMs > WAKE_LONGEST_MS;
    if (this.wakeQuiet * frameMs >= WAKE_QUIET_MS || long) {
      const samples = join(this.frames);
      this.frames = [];
      this.wakeSpoke = 0;
      this.wakeQuiet = 0;
      // still listening while it's heard: "Oye Capri" said right after someone else talked isn't lost
      if ((this.wakeHearing || 0) >= WAKE_AT_ONCE) return;
      this.wakeHearing = (this.wakeHearing || 0) + 1;
      this.host.speechHear(samples, 'wake')
        .then((res) => this.woken(res?.ok ? res.text : ''), () => this.woken(''))
        .finally(() => { this.wakeHearing -= 1; });
    }
  }

  async woken(text) {
    if (this.state !== 'waking' || !this.wakeOn || this.openMode) return;
    const said = plain(text);
    const m = WAKE.exec(said) || WAKE_INSIDE.exec(said);
    if (!m) return;
    const rest = (text || '').trim().split(/\s+/).slice(-m[1].split(/\s+/).filter(Boolean).length).join(' ');
    this.state = 'idle';
    this.voice?.play('blip');
    this.reactions?.listening();
    if (!(await this.ready())) return this.startWake();
    await this.chat.start({ spoken: true });
    if (!this.chat.open) return this.startWake();
    if (this.chat.turn) this.chat.stopTurn();
    this.hush();
    // a voice chat now, like Ctrl+Alt+M: you talk, she answers, she listens again, until you say goodbye,
    // press Ctrl+Alt+M, or go quiet for a while
    this.byName = true;
    this.closeMic();
    this.setOpen(true);
    this.byeAfter = false;
    // "Oye Capri, acepta la partida": the ask came with her name
    if (m[1].trim().split(/\s+/).length >= 2) {
      if (!(await this.openMic())) return this.setOpen(false);
      this.state = 'waiting';
      this.doneAt = 0;
      return this.chat.send(rest, { spoken: true });
    }
    await this.listen();
    if (!this.mic) this.setOpen(false);
  }

  // the voice chat started by her name, over: back to waiting for it
  endByName() {
    this.byName = false;
    this.byeAfter = false;
    this.setOpen(false);
    this.state = 'idle';
    this.panel.el.classList.remove('is-listening');
    this.restorePlaceholder();
    this.closeMic();
  }

  // listening (again): a fresh sentence
  resume() {
    this.frames = [];
    this.started = performance.now();
    this.idleSince = this.started;
    this.spokeAt = 0;
    this.lastVoice = 0;
    this.state = 'listening';
    this.loudRun = 0;
    this.panel.el.classList.add('is-listening');
    this.placeholder(this.openMode ? this.w.open : this.w.listening);
    this.voice?.play('blip'); // ready: you can talk now
    this.reactions?.listening();
  }

  onFrame(input) {
    let sum = 0;
    for (let i = 0; i < input.length; i++) sum += input[i] * input[i];
    const rms = Math.sqrt(sum / input.length);
    if (this.state === 'waiting') return this.cutIn(input, rms);
    if (this.state === 'waking') return this.wakeFrame(input, rms);
    if (this.state !== 'listening') return undefined; // mic warm but nobody asked to listen
    this.frames.push(Float32Array.from(input));
    this.level = Math.min(1, rms * 12);
    const now = performance.now();
    const loud = rms > Math.max(0.012, this.floor * 3);
    if (loud) {
      if (!this.spokeAt) this.spokeAt = now;
      this.lastVoice = now;
    } else {
      this.floor = this.floor * 0.95 + rms * 0.05;
    }
    if (this.openMode && !this.spokeAt) {
      // called by her name and you've said nothing more in a while: she goes back to waiting for it
      if (this.byName && now - (this.idleSince || now) > TALK_IDLE_MS) return this.endByName();
      this.lastFrameAt = now;
      // waiting for you to start: only the last moment before you do is kept
      if (this.frames.length > PREROLL) this.frames.shift();
      this.started = now;
      return;
    }
    const elapsed = now - this.started;
    if (this.spokeAt && now - this.lastVoice > QUIET_AFTER_MS) this.finish();
    else if (!this.spokeAt && elapsed > NOTHING_AFTER_MS) this.finish();
    else if (elapsed > LONGEST_MS) this.finish();
    return undefined;
  }

  // Mic open, her turn: you start talking over her (loud, for a moment, louder than her own voice coming
  // back through your speakers would be) and she stops to listen. With headphones she never hears herself.
  cutIn(input, rms) {
    this.recent = (this.recent || []).concat([Float32Array.from(input)]).slice(-CUT_IN_FRAMES - 2);
    const her = this.capri.voiceLevel || 0; // how loud she is right now (0..1)
    const loud = rms > Math.max(0.05, this.floor * 4, her * 0.12);
    this.loudRun = loud ? (this.loudRun || 0) + 1 : 0;
    if (this.loudRun < CUT_IN_FRAMES || !this.speaking) return undefined;
    const heard = this.recent;
    this.hush();
    this.chat.stopTurn();
    this.resume();
    this.frames = heard; // what you'd already said, kept
    this.spokeAt = performance.now();
    this.lastVoice = this.spokeAt;
    return undefined;
  }

  // the mic stays ready a little while, then closes (Windows' mic light goes off)
  coolDown() {
    clearTimeout(this.coolTimer);
    this.coolTimer = setTimeout(() => {
      if (!this.openMode && !this.wakeOn && this.state !== 'listening') this.closeMic();
    }, WARM_MS);
  }

  closeMic() {
    clearTimeout(this.coolTimer);
    const mic = this.mic;
    this.mic = null;
    if (!mic) return;
    mic.node.onaudioprocess = null;
    try { mic.source.disconnect(); mic.node.disconnect(); } catch { /* already gone */ }
    mic.stream.getTracks().forEach((track) => track.stop());
    mic.ctx.close().catch(() => {});
  }

  async finish() {
    if (this.state !== 'listening') return;
    const { w } = this;
    const spoke = Boolean(this.spokeAt);
    const open = this.openMode;
    this.state = 'hearing';
    if (!open) this.coolDown();
    this.level = 0;
    this.panel.el.classList.remove('is-listening');
    const samples = join(this.frames);
    this.frames = [];
    if (!spoke) {
      this.state = 'idle';
      this.restorePlaceholder();
      this.note(w.nothing);
      return;
    }
    this.placeholder(open ? w.busy : w.hearing);
    const res = await this.host.speechHear(samples);
    // her cloud ears (ElevenLabs) failed: told once in a while, she heard you on your PC instead
    if (res?.cloudError && performance.now() - (this.cloudWarnAt || -Infinity) > 10 * 60 * 1000) {
      this.cloudWarnAt = performance.now();
      const line = `El oído de ElevenLabs ha fallado (${res.cloudError}). Te he escuchado con el de tu PC.`;
      if (this.chat.open) this.note(line);
      else this.panel.say({ kind: 'info', face: 'aside', line, hold: 9000 });
    }
    if (open && !this.openMode) return; // closed meanwhile
    if (!open) {
      this.state = 'idle';
      this.restorePlaceholder();
    }
    if (!res.ok || !res.text) {
      if (open) return this.resume(); // nothing worth answering: back to listening
      return this.note(res.ok ? w.nothing : `${w.failed} ${res.error}`);
    }
    if (open) {
      this.state = 'waiting';
      this.doneAt = 0;
      if (this.byName && BYE.test(plain(res.text))) this.byeAfter = true; // she answers, then waits for her name again
    }
    await this.chat.send(res.text, { spoken: true });
    return undefined;
  }

  // ---------- her voice ----------

  // Something she has to tell you on her own (the match accepted, Leona banned…): in her chat if it's open, a panel of
  // hers if not, and out loud.
  announce(text, { quiet = false } = {}) {
    if (!text) return;
    if (this.chat.open) this.panel.stream(text, { done: true });
    else this.panel.say({ kind: 'info', face: 'smug', line: text, hold: 5000 });
    if (!quiet) this.capri.perform?.('hop'); // quiet: her reaction was picked already (reactions.js)
    if (this.speakingTurn !== -1 || !this.playing) this.speakingTurn = -1;
    this.say(text);
  }

  // "Set up ElevenLabs" in her menu: her key and Voice ID, pasted into her panel, then she tries it out loud
  async setupEleven(guide) {
    const es = this.brain.lang === 'es';
    await guide.scene(async () => {
      const key = await guide.askText({
        face: 'look',
        line: es ? 'Pega tu clave de ElevenLabs.' : 'Paste your ElevenLabs key.',
        quote: es ? 'ElevenLabs → Developers → API Keys. Solo se envía lo que digo yo, nunca tu micro.' : 'ElevenLabs → Developers → API Keys. Only what I say is sent, never your mic.',
        secret: true,
        placeholder: 'sk_…',
      });
      if (!key?.text) return;
      const id = await guide.askText({
        face: 'look',
        line: es ? 'Ahora el Voice ID de mi voz.' : 'Now the Voice ID of my voice.',
        quote: es ? 'Voices → My Voices → ⋯ → Copy Voice ID.' : 'Voices → My Voices → ⋯ → Copy Voice ID.',
        placeholder: 'Voice ID',
      });
      if (!id?.text) return;
      const res = await this.host.speechEleven({ key: key.text, voiceId: id.text });
      if (!res.ok) {
        await guide.ask({ face: 'wide', line: es ? 'No ha funcionado.' : "That didn't work.", quote: res.error, actions: [{ id: 'ok', label: 'OK', primary: true }] });
        return;
      }
      this.hush();
      this.speakingTurn = -1;
      this.queue.push({ turn: -1, audio: Promise.resolve(res) });
      this.playNext();
      await guide.ask({ face: 'grin', line: es ? 'Voz nueva puesta.' : 'New voice on.', quote: es ? 'Si no te gusta, cámbiala en Su voz.' : 'Not your thing? Change it under Her voice.', actions: [{ id: 'ok', label: 'OK', primary: true }] });
    });
  }

  // Her answer coming in: each sentence finished so far goes off to be said.
  onStream(id, text) {
    if (!this.chat.spokenTurn || id !== this.chat.turn) return;
    if (this.speakingTurn !== id) {
      this.speakingTurn = id;
      this.spokenUpTo = 0;
      this.lastSaid = '';
    }
    this.queueSentences(text, false);
    this.saidSoFar = text.slice(0, this.spokenUpTo);
  }

  // Her whole answer: whatever's left of it.
  onAnswer(answer, { spoken, id }) {
    if (!spoken) return;
    if (this.speakingTurn !== id) {
      this.speakingTurn = id;
      this.spokenUpTo = 0;
      this.lastSaid = '';
    } else if (this.lastSaid && !answer.startsWith(this.saidSoFar)) {
      // the finished answer was tidied up (a tag cut out…): carry on after the last sentence she said
      const at = answer.indexOf(this.lastSaid);
      this.spokenUpTo = at >= 0 ? at + this.lastSaid.length : answer.length;
    }
    this.queueSentences(answer, true);
  }

  queueSentences(text, done) {
    const rest = text.slice(this.spokenUpTo);
    SENTENCE.lastIndex = 0;
    let used = 0;
    let m;
    while ((m = SENTENCE.exec(rest))) {
      if (!m[0].trim()) {
        SENTENCE.lastIndex++;
        continue;
      }
      this.say(m[0]);
      used = m.index + m[0].length;
    }
    // her first words come sooner: a long first sentence starts at its first comma
    if (!done && this.spokenUpTo === 0 && used === 0) {
      const comma = rest.search(/[,;:]\s/);
      if (comma >= 30) used = this.sayPiece(rest, comma + 1);
    }
    if (done && rest.slice(used).trim()) {
      this.say(rest.slice(used));
      used = rest.length;
    }
    this.spokenUpTo += used;
  }

  sayPiece(rest, end) {
    this.say(rest.slice(0, end));
    return end;
  }

  say(sentence) {
    this.lastSaid = sentence.trim();
    const turn = this.speakingTurn;
    let line = sentence.trim();
    // her voice acts: the first line of an answer said with a "¡…!" (her teasing) comes out laughing
    if (this.chat.voiceTags && turn > 0 && this.laughedTurn !== turn) {
      this.laughedTurn = turn;
      if (/[!¡]/.test(line) && !/\[(?!\[)[\p{L} ]{2,30}\]/u.test(line)) line = `[laughs] ${line}`;
    }
    this.queue.push({ turn, audio: this.host.speechSay(line) });
    if (!this.playing && this.queue.length === 1) this.playNext();
  }

  async playNext() {
    const next = this.queue[0];
    if (!next) return;
    const res = await next.audio;
    if (this.queue[0] !== next) return; // hushed meanwhile
    // her expressive voice failed (she said it in the fast one): told once in a while
    if (res?.voiceError && performance.now() - (this.voiceWarnAt || -Infinity) > 10 * 60 * 1000) {
      this.voiceWarnAt = performance.now();
      const why = String(res.voiceError).split(/[.:]/).slice(0, 2).join(':').slice(0, 80);
      console.warn('[capri] expressive voice failed:', res.voiceError);
      this.panel.say({ kind: 'info', face: 'aside', line: `Mi voz expresiva ha fallado (${why}). Uso la rápida.`, hold: 6000 });
    }
    if (!res?.ok || !res.samples?.length) {
      if (res && !res.ok) console.warn('[capri] voice:', res.error);
      this.queue.shift();
      this.playNext();
      return;
    }
    const out = this.ensureOut();
    if (out.ctx.state === 'suspended') await out.ctx.resume();
    const buffer = out.ctx.createBuffer(1, res.samples.length, res.sampleRate);
    buffer.copyToChannel(Float32Array.from(res.samples), 0);
    const src = out.ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(out.analyser);
    this.playing = src;
    src.onended = () => {
      if (this.playing !== src) return;
      this.playing = null;
      this.queue.shift();
      this.playNext();
    };
    src.start();
    this.reactions?.talking(); // a little nod as each sentence starts
  }

  // Her voice also into your Discord call (through VB-CABLE's "CABLE Input"), or not. false: no VB-CABLE found.
  async setCallOut(on) {
    const out = this.ensureOut();
    if (!on) {
      if (this.callOut) {
        this.callOut.el.pause();
        this.callOut.el.srcObject = null;
        try { out.callGain.disconnect(this.callOut.dest); } catch { /* gone */ }
        this.callOut = null;
      }
      return true;
    }
    if (this.callOut) return true;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cable = devices.find((d) => d.kind === 'audiooutput' && /CABLE Input/i.test(d.label));
      if (!cable) return false;
      const dest = out.ctx.createMediaStreamDestination();
      out.callGain.connect(dest);
      const el = new Audio();
      el.srcObject = dest.stream;
      await el.setSinkId(cable.deviceId);
      await el.play();
      this.callOut = { dest, el };
      return true;
    } catch (err) {
      console.warn('[capri] call out:', err.message);
      return false;
    }
  }

  ensureOut() {
    if (this.out) return this.out;
    const ctx = new AudioContext();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    const gain = ctx.createGain();      // her volume for you
    gain.gain.value = this.volume ?? 1;
    const callGain = ctx.createGain();  // her volume in your Discord call
    callGain.gain.value = this.callVolume ?? 1;
    analyser.connect(gain).connect(ctx.destination);
    analyser.connect(callGain);
    this.out = { ctx, analyser, gain, callGain, data: new Float32Array(analyser.fftSize) };
    return this.out;
  }

  // her volume (0..1), for you and in your Discord call
  setVolume(mine = 1, call = 1) {
    this.volume = mine;
    this.callVolume = call;
    if (this.out) {
      this.out.gain.gain.value = mine;
      this.out.callGain.gain.value = call;
    }
  }

  // She stops talking (you cut in, or her chat closed).
  hush() {
    this.queue = [];
    const src = this.playing;
    this.playing = null;
    if (src) {
      src.onended = null;
      try { src.stop(); } catch { /* not started */ }
    }
    this.speakingTurn = 0;
  }

  get speaking() {
    return Boolean(this.playing);
  }

  // her voice (or yours while she listens) moves her: read every frame
  tick() {
    // "Oye Capri" on, nothing going on: waiting for her name again
    if (this.wakeOn && !this.openMode && this.state === 'idle') {
      const quiet = !this.chat.turn && !this.playing && !this.queue.length;
      if (!quiet) this.wakeAt = 0;
      else if (!this.wakeAt) this.wakeAt = performance.now();
      else if (performance.now() - this.wakeAt > RESUME_AFTER_MS) {
        this.wakeAt = 0;
        this.startWake();
      }
    }
    // mic open, her turn over (answered, and said out loud): listening again
    if (this.openMode && this.state === 'waiting' && this.mic) {
      const quiet = !this.chat.turn && !this.playing && !this.queue.length;
      if (!quiet) this.doneAt = 0;
      else if (!this.doneAt) this.doneAt = performance.now();
      else if (performance.now() - this.doneAt > RESUME_AFTER_MS) {
        if (this.byeAfter) this.endByName();
        else this.resume();
      }
    }
    let level = 0;
    if (this.playing && this.out) {
      const { analyser, data } = this.out;
      analyser.getFloatTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
      level = Math.min(1, Math.sqrt(sum / data.length) * 5);
    } else if (this.state === 'listening') {
      level = this.level * 0.4;
    }
    const was = this.capri.voiceLevel || 0;
    this.capri.voiceLevel = level > was ? level : was * 0.82 + level * 0.18; // quick to open, slower to close
    requestAnimationFrame(() => this.tick());
  }

  // ---------- what the panel shows ----------

  note(line) {
    if (this.chat.open) this.panel.stream(line, { done: true });
    else console.warn('[capri]', line);
  }

  placeholder(text) {
    if (!this.panel.chatInput) return;
    if (this.savedPlaceholder == null) this.savedPlaceholder = this.panel.chatInput.placeholder;
    this.panel.chatInput.placeholder = text;
  }

  restorePlaceholder() {
    if (this.savedPlaceholder == null || !this.panel.chatInput) return;
    this.panel.chatInput.placeholder = this.savedPlaceholder;
    this.savedPlaceholder = null;
  }
}

function join(frames) {
  const total = frames.reduce((n, f) => n + f.length, 0);
  const out = new Float32Array(total);
  let at = 0;
  for (const f of frames) {
    out.set(f, at);
    at += f.length;
  }
  return out;
}
