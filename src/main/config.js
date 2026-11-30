'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { app } = require('electron');

const DEFAULTS = {
  scale: 0.6,        // sprite scale, 0.6 ≈ 250px tall
  muted: false,
  volume: 0.7,
  lang: 'auto',      // 'auto' follows the system language, or 'fr' / 'en'
  displayId: null,   // null = primary display
  wander: true,      // random teleports when idle
  possess: true,     // now and then she dives into the window she sits on and takes it over
  visible: true,
  welcomed: false,   // she has introduced herself (her welcome panel)
  assistant: 'auto', // the coding assistant she watches: 'claude' or 'codex' ('auto': whichever has her hooks)
  linked: false,     // a Claude Code event has reached her at least once
  chatModel: null,   // the model she talks with (null: the provider's first one)
  gameModel: null,   // her smaller brain while you play (null: the smallest on this PC)
  gameBrain: true,
  updates: true,
  lolRunes: true,    // her runes and spells put in when you lock in a champion (lol-auto.js)
  lolItems: true,    // and an item set for the shop
  lolStats: false,   // collecting build statistics with your Riot API key (lol-stats.js)     // tell you when there's a new version on GitHub (updater.js)   // switch to it on her own when a game is in front, and back after
  provider: 'ollama', // who answers her chat: a key of llm.js PROVIDERS
  apiKeys: {},       // { openai: 'sk-...' }, else the provider's env variable
  customUrl: '',     // the 'custom' provider: any OpenAI-compatible base URL (http://host:port/v1)
  claudeCwd: null,   // the folder Claude Code works in (null: your home folder)
  userName: '',      // what she calls you
  persona: '',       // how you want her, in your words (her chat)
  myLines: [],       // lines of yours she says now and then, with hers
  memories: [],      // things you asked her to remember (her chat)
  learned: [],       // things she picked up about you while you talked (her chat, on this PC)
  claudeMode: 'default', // Claude Code's permission mode in her chat: 'default' only reads, 'acceptEdits' edits without asking
  claude: false,     // she watches Claude Code (off, the default here: she's your companion, no word of it)
  voice: 'dora',     // her voice out loud (speech.js CHOICES)
  voiceDigital: false, // her voice with the construct effect
  elevenVoice: '',
  elevenModel: 'eleven_v3', // her ElevenLabs voice model: eleven_flash_v2_5 (fast), eleven_v3 (expressive), eleven_v4 (most)   // the Voice ID of her ElevenLabs voice (its key is in apiKeys.elevenlabs)
  wakeWord: true,
  earsCloud: false,
  voiceVolume: 1,    // her voice's volume for you (0..1)
  callVolume: 0.6,   // her voice's volume in your Discord call (0..1)
  discordCall: false, // Capri in your Discord calls: who's there, greetings, her voice into the call (discord.js)  // what you say to her heard by ElevenLabs (better), not on your PC; her name always on your PC   // "Oye Capri": the mic left on, waiting for her name (talk.js)
  voiceDebug: false, // keep what she heard (captures/voz), to see why she misheard
  companion: false,  // set once she's been switched to companion mode (main.js), so a later choice of yours stands
  rest: 'corner',    // where she rests when nothing's going on: 'corner', or 'taskbar' (sitting on it)
  motion: 'auto',    // her animations: 'auto' (like Windows' animation effects), 'full' or 'reduced'
  motionAsked: false, // she asked once, Windows' animations being off, whether to move anyway
  render: 'auto',   // how her window is drawn: 'auto', 'gl' (OpenGL) or 'software' (no graphics card), for PCs that show it black
  follow: true,      // with several screens, she follows the pointer to the one you're on
  jealous: true,     // she gets jealous when she sees you on another AI (bond.js)
  reminders: [],     // the reminders she keeps: [{ id, at, text, made }] (reminders.js)
  bond: null,        // how close she is to you: { xp, first, last, days, streak, caps } (bond.js)
  pcReact: true,     // she reacts to your PC: the processor at full tilt, the battery, the network, a USB stick, a game (pc.js)
  watchScreen: false, // she looks at your screen now and then and says something about it (look.js)
  lookAsked: false,  // she told you what looking means (where the picture goes) and you said yes
};

let cache = null;
// what's private goes sealed with your Windows account (vault.js), never as plain text
const SECRET = ['apiKeys', 'learned', 'reminders'];
let sealedOnDisk = null; // the sealed part as it is on disk
let locked = false;      // sealed on disk but not opened yet (before the app is up): saved back untouched

function file() {
  return path.join(app.getPath('userData'), 'config.json');
}

function load(fresh = false) {
  if (cache && !fresh) return cache;
  let raw = {};
  try {
    raw = JSON.parse(fs.readFileSync(file(), 'utf8'));
  } catch {}
  let secrets = {};
  sealedOnDisk = raw.sealed || null;
  locked = false;
  delete raw.sealed;
  if (sealedOnDisk) {
    if (vault.ready()) {
      try {
        secrets = vault.open(sealedOnDisk);
      } catch {
        locked = true; // not openable here: kept as it is
      }
    } else {
      locked = true;
    }
  }
  cache = { ...DEFAULTS, ...raw, ...secrets };
  return cache;
}

function save(patch) {
  cache = { ...load(), ...patch };
  const out = { ...cache };
  if (locked) {
    for (const k of SECRET) delete out[k];
    out.sealed = sealedOnDisk;
  } else if (vault.ready()) {
    const secrets = {};
    for (const k of SECRET) {
      secrets[k] = out[k];
      delete out[k];
    }
    out.sealed = sealedOnDisk = vault.seal(secrets);
  }
  try {
    fs.mkdirSync(path.dirname(file()), { recursive: true });
    fs.writeFileSync(file(), JSON.stringify(out, null, 2));
  } catch (err) {
    console.error('[capri] could not save config:', err.message);
  }
  return cache;
}

const vault = require('./vault');

module.exports = { load, save, file, DEFAULTS };
