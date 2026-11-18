'use strict';

// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.

// Her ears and her voice, on your PC: no key, no account, nothing sent anywhere.
// Ears: NVIDIA Canary 180M Flash for Spanish, English, French and German, told which one you speak so a short
// "Hola, Capri" is never heard as French (CC-BY-4.0); Parakeet TDT 0.6B v3 for her other languages (CC-BY-4.0).
// Voice: Kokoro-82M v1.0 (Apache-2.0), one of its voices speaking her language, or the plainer Piper voices.
// Both run with sherpa-onnx (Apache-2.0). The models are downloaded once, the first time you talk to her,
// from sherpa-onnx's GitHub releases, into her data folder, and each one is checked against its SHA-256 before
// it's unpacked: a file that isn't exactly the expected one is thrown away.

const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { createHash } = require('node:crypto');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');

const RELEASES = 'https://github.com/k2-fsa/sherpa-onnx/releases/download';

const CANARY = {
  id: 'ears',
  kind: 'canary',
  folder: 'sherpa-onnx-nemo-canary-180m-flash-en-es-de-fr-int8',
  url: `${RELEASES}/asr-models/sherpa-onnx-nemo-canary-180m-flash-en-es-de-fr-int8.tar.bz2`,
  size: 153692328,
  sha256: '7a38ed8b13f014ad632b09ff8d22e0c6f1359dd046af9235d281dfae841b9ab9',
  check: 'encoder.int8.onnx',
  langs: ['es', 'en', 'fr', 'de'],
};

const PARAKEET = {
  id: 'ears',
  kind: 'parakeet',
  folder: 'sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8',
  url: `${RELEASES}/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2`,
  size: 487211443,
  sha256: '1495e91b59d7fc53ddca91f3431758ec99f8fa253fdb0e1e851be0f72b14b0f9',
  check: 'encoder.int8.onnx',
  // the same model, already downloaded by the other Capri (lachydotmcg's app): used where it is
  elsewhere: () => process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Capri', 'ears', 'parakeet-tdt-0.6b-v3-int8'),
};

// her voice in each language she can speak out loud; any other language falls back to English
// Kokoro: one model, many voices (speaker ids from its voices.bin), any of them speaking her language
const KOKORO = {
  id: 'voice',
  engine: 'kokoro',
  folder: 'kokoro-multi-lang-v1_0',
  url: `${RELEASES}/tts-models/kokoro-multi-lang-v1_0.tar.bz2`,
  size: 349886476,
  sha256: '60703707bc05ccd48d60e1eb723f38b07d6e474795a0b6a588d7220400e0f7a4',
  check: 'voices.bin',
};
const KOKORO_LANG = { es: 'es', en: 'en-us', fr: 'fr-fr', pt: 'pt-br', it: 'it' };

// the voices to pick from in her menu
const CHOICES = {
  dora: { label: 'Dora', sid: 28 },
  bella: { label: 'Bella', sid: 2 },
  nicole: { label: 'Nicole', sid: 6 },
  sky: { label: 'Sky', sid: 10 },
  alpha: { label: 'Alpha', sid: 37 },
  heart: { label: 'Heart', sid: 3 },
  piper: { label: 'Piper' },
  eleven: { label: 'ElevenLabs', cloud: true },
};
// ElevenLabs (her voice in the cloud): only the text of what she says is sent, never your mic.
// eleven_flash_v2_5: their fast multilingual model. CAPRI_ELEVEN_URL points elsewhere for tests.
const ELEVEN_URL = process.env.CAPRI_ELEVEN_URL || 'https://api.elevenlabs.io';
const ELEVEN_MODEL = 'eleven_flash_v2_5'; // the fast one, and where she falls back to
// her ElevenLabs voices: how each is asked for. Expressive ones understand audio tags ([laughs], [sarcastic]…).
const ELEVEN_MODELS = {
  eleven_flash_v2_5: { expressive: false, settings: { stability: 0.3, similarity_boost: 0.8, style: 0.45, use_speaker_boost: true } },
  eleven_v3: { expressive: true, settings: { stability: 0.5 } },
  eleven_v4: { expressive: true, settings: null },
};
const expressive = (model) => Boolean(ELEVEN_MODELS[model]?.expressive);
// an audio tag: [laughs], [whispers], [sarcastic]… (not her [[open: …]] tags)
const AUDIO_TAG = /\[(?!\[)[\p{L} ]{2,30}\](?!\])/gu;
const ELEVEN_RATE = 24000;
const DEFAULT_VOICE = 'dora';

const VOICES = {
  es: {
    id: 'voice-es',
    folder: 'vits-piper-es_ES-sharvard-medium',
    url: `${RELEASES}/tts-models/vits-piper-es_ES-sharvard-medium.tar.bz2`,
    size: 80318184,
    sha256: 'b30a7a83df0518f0ee1c7039506648cade99f1f9b498fc49ed2ced2e2536bb5a',
    model: 'es_ES-sharvard-medium.onnx',
    check: 'es_ES-sharvard-medium.onnx',
    sid: 1, // the female speaker (speaker 0 is male)
  },
  en: {
    id: 'voice-en',
    folder: 'vits-piper-en_US-amy-medium',
    url: `${RELEASES}/tts-models/vits-piper-en_US-amy-medium.tar.bz2`,
    size: 67223746,
    sha256: '9a5d1fc497f85e8022b785bff5f8105203b1e33099ee6265203efc70b0cb0264',
    model: 'en_US-amy-medium.onnx',
    check: 'en_US-amy-medium.onnx',
    sid: 0,
  },
};

let dir = null;
let fetcher = globalThis.fetch;
let sherpa = null;
const ears = new Map();   // model folder -> Promise<OfflineRecognizer>
const voices = new Map(); // lang -> Promise<OfflineTts>
let downloading = null;   // Promise of the download going on, if any

function init(options) {
  dir = options.dir;
  if (options.fetch) fetcher = options.fetch;
}

function engine() {
  if (!sherpa) sherpa = require('sherpa-onnx-node');
  return sherpa;
}

const piperFor = (lang) => VOICES[lang] || VOICES.en;
const choiceOf = (name) => (CHOICES[name] ? name : DEFAULT_VOICE);
const voiceFor = (lang, name) => {
  const choice = choiceOf(name);
  if (CHOICES[choice].cloud) return null; // nothing to download for a voice in the cloud
  return choice === 'piper' ? piperFor(lang) : KOKORO;
};
const earsFor = (lang) => (CANARY.langs.includes(lang) ? CANARY : PARAKEET);
const complete = (folder) => Boolean(folder) && fs.existsSync(path.join(folder, 'tokens.txt'));
function folderOf(model) {
  const own = path.join(dir, model.folder);
  if (complete(own)) return own;
  const other = model.elsewhere?.();
  return complete(other) && fs.existsSync(path.join(other, model.check)) ? other : own;
}
const present = (model) => fs.existsSync(path.join(folderOf(model), model.check)) && complete(folderOf(model));

function status(lang, name) {
  const voice = voiceFor(lang, name);
  let engineOk = true;
  let engineError = null;
  try {
    engine();
  } catch (err) {
    engineOk = false;
    engineError = err.message;
  }
  const missing = [earsFor(lang), voice].filter((m) => m && !present(m));
  return {
    ok: engineOk && !missing.length,
    engine: engineOk,
    engineError,
    missing: missing.map((m) => m.id),
    bytes: missing.reduce((sum, m) => sum + (m.size || 0), 0),
    downloading: Boolean(downloading),
  };
}

// Download what's missing for this language. onProgress({ id, got, total, step }) as it goes.
function prepare(lang, name, onProgress = () => {}) {
  if (downloading) return downloading;
  const missing = [earsFor(lang), voiceFor(lang, name)].filter((m) => m && !present(m));
  downloading = (async () => {
    fs.mkdirSync(dir, { recursive: true });
    for (const model of missing) await fetchModel(model, onProgress);
    return status(lang, name);
  })().finally(() => { downloading = null; });
  return downloading;
}

async function fetchModel(model, onProgress) {
  const archive = path.join(dir, `${model.folder}.tar.bz2`);
  const part = `${archive}.part`;
  const res = await fetcher(model.url);
  if (!res.ok || !res.body) throw new Error(`download failed (${res.status}) ${model.url}`);
  const total = Number(res.headers.get('content-length')) || model.size || 0;
  let got = 0;
  let last = 0;
  const hash = createHash('sha256');
  const body = Readable.fromWeb(res.body);
  body.on('data', (chunk) => {
    got += chunk.length;
    hash.update(chunk);
    const now = Date.now();
    if (now - last > 250) {
      last = now;
      onProgress({ id: model.id, step: 'download', got, total });
    }
  });
  await pipeline(body, fs.createWriteStream(part));
  // only exactly the file expected gets unpacked: a changed or tampered one is thrown away
  const sum = hash.digest('hex');
  if (!model.sha256 || sum !== model.sha256) {
    fs.rmSync(part, { force: true });
    throw new Error(`${model.folder}: the download isn't the expected file (SHA-256 ${sum})`);
  }
  fs.renameSync(part, archive);
  onProgress({ id: model.id, step: 'unpack', got: total, total });
  await untar(archive, dir);
  fs.rmSync(archive, { force: true });
  if (!present(model)) throw new Error(`${model.folder} unpacked without ${model.check}`);
  onProgress({ id: model.id, step: 'done', got: total, total });
}

// Windows ships bsdtar as tar.exe; Windows 11's reads .tar.bz2 (Windows 10's can't)
function untar(archive, into) {
  const tar = process.platform === 'win32'
    ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe')
    : 'tar';
  return new Promise((resolve, reject) => {
    const child = spawn(tar, ['-xf', archive, '-C', into], { windowsHide: true });
    let err = '';
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`tar exited ${code}: ${err.trim()}`))));
  });
}

function loadEars(lang) {
  const model = earsFor(lang);
  const key = `${model.folder}:${model.kind === 'canary' ? lang : ''}`;
  if (!ears.has(key)) {
    const P = folderOf(model);
    const config = model.kind === 'canary'
      ? {
        featConfig: { sampleRate: 16000, featureDim: 128 },
        modelConfig: {
          canary: { encoder: path.join(P, 'encoder.int8.onnx'), decoder: path.join(P, 'decoder.int8.onnx'), srcLang: lang, tgtLang: lang, usePnc: 1 },
          tokens: path.join(P, 'tokens.txt'),
          numThreads: 4,
          debug: 0,
        },
      }
      : {
        featConfig: { sampleRate: 16000, featureDim: 80 },
        modelConfig: {
          transducer: {
            encoder: path.join(P, 'encoder.int8.onnx'),
            decoder: path.join(P, 'decoder.int8.onnx'),
            joiner: path.join(P, 'joiner.int8.onnx'),
          },
          tokens: path.join(P, 'tokens.txt'),
          numThreads: 4,
          modelType: 'nemo_transducer',
          debug: 0,
        },
      };
    const loading = engine().OfflineRecognizer.createAsync(config);
    loading.catch(() => ears.delete(key));
    ears.set(key, loading);
  }
  return ears.get(key);
}

function loadVoice(lang, name) {
  const voice = voiceFor(lang, name);
  const key = voice.engine === 'kokoro' ? `kokoro:${KOKORO_LANG[lang] || 'en-us'}` : voice.id;
  if (!voices.has(key)) {
    const P = folderOf(voice);
    const model = voice.engine === 'kokoro'
      ? {
        kokoro: {
          model: path.join(P, 'model.onnx'),
          voices: path.join(P, 'voices.bin'),
          tokens: path.join(P, 'tokens.txt'),
          dataDir: path.join(P, 'espeak-ng-data'),
          lexicon: path.join(P, 'lexicon-us-en.txt'),
          lang: KOKORO_LANG[lang] || 'en-us',
        },
        numThreads: 4,
        debug: 0,
      }
      : {
        vits: {
          model: path.join(P, voice.model),
          tokens: path.join(P, 'tokens.txt'),
          dataDir: path.join(P, 'espeak-ng-data'),
        },
        numThreads: 2,
        debug: 0,
      };
    const loading = engine().OfflineTts.createAsync({ model, maxNumSentences: 1 });
    loading.catch(() => voices.delete(key));
    voices.set(key, loading);
  }
  return voices.get(key);
}

// Load both ahead of time, so the first thing you say isn't slow.
async function warm(lang, name) {
  if (!status(lang, name).ok) return false;
  await Promise.all([loadEars(lang), voiceFor(lang, name) && loadVoice(lang, name)]);
  return true;
}

// What you said: 16 kHz mono float samples in, text out. With `eleven` ({ key }), heard by ElevenLabs (much better
// with a low voice, a crack, a correction halfway), and on your PC if that fails.
async function hear(samples, lang, sampleRate = 16000, { eleven = null } = {}) {
  if (eleven?.key) {
    try {
      return named(await elevenHear(samples, lang, sampleRate, eleven.key)); // apart from her voice: one each, within the plan's two
    } catch (err) {
      console.warn('[capri] ElevenLabs ears failed, hearing locally:', err.message);
      lastCloudError = err.message;
    }
  }
  const recognizer = await loadEars(lang);
  const stream = recognizer.createStream();
  stream.acceptWaveform({ samples: Float32Array.from(samples), sampleRate });
  const result = await recognizer.decodeAsync(stream);
  return named((result.text || '').trim());
}

let lastCloudError = '';
const cloudError = () => lastCloudError;
const clearCloudError = () => { lastCloudError = ''; };

// float samples as a 16-bit mono WAV file
function wav(samples, rate) {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), i * 2);
  const head = Buffer.alloc(44);
  head.write('RIFF', 0); head.writeUInt32LE(36 + data.length, 4); head.write('WAVE', 8);
  head.write('fmt ', 12); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34);
  head.write('data', 36); head.writeUInt32LE(data.length, 40);
  return Buffer.concat([head, data]);
}

// ElevenLabs' speech-to-text (Scribe): the recording sent, the text back
async function elevenHear(samples, lang, rate, key) {
  const boundary = `capri${Date.now().toString(16)}`;
  const field = (name, value) => Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`);
  const body = Buffer.concat([
    field('model_id', 'scribe_v2'),
    ...(lang ? [field('language_code', lang)] : []),
    field('tag_audio_events', 'false'),
    Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="voz.wav"\r\nContent-Type: audio/wav\r\n\r\n`),
    wav(samples, rate),
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ]);
  const res = await fetcher(`${ELEVEN_URL}/v1/speech-to-text`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': `multipart/form-data; boundary=${boundary}` },
    body,
  });
  if (!res.ok) {
    let why = '';
    try {
      const b = await res.json();
      why = b?.detail?.message || b?.detail?.status || JSON.stringify(b.detail || b).slice(0, 160);
    } catch { /* not JSON */ }
    throw new Error(`ElevenLabs dijo ${res.status}${why ? `: ${why}` : ''}`);
  }
  const out = await res.json();
  return String(out.text || '').replace(/\s+/g, ' ').trim();
}

// her name, however it was heard ("Capi", "Cabri", "Gapri", "Caprín"…)
const HEARD_AS = /^(?:capi|cabri|gapri|gabri|kapri|kabri|caprí|caprín|capri|capry|kaprí)$/i;
const named = (text) => text.replace(/[\p{L}]+/gu, (word) => (HEARD_AS.test(word) ? 'Capri' : word));

// Her tone, for a voice that acts: a laugh where she wrote one ("jajaja"), else her usual mischief. Her brain may
// add its own tag; then that one is kept.
const LAUGH = /\b(?:ja){2,}|\b(?:je){2,}|\b(?:ha){2,}|\bjaj\w*/i;
function acted(text) {
  if (AUDIO_TAG.test(text)) { AUDIO_TAG.lastIndex = 0; return text; }
  AUDIO_TAG.lastIndex = 0;
  return `${LAUGH.test(text) ? '[laughs]' : '[mischievously]'} ${text}`;
}

// One sentence of hers, out loud: float samples and their rate.
async function say(text, lang, { voice: name, digital = false, speed = 1, eleven = null } = {}) {
  const choice = choiceOf(name);
  const tags = CHOICES[choice].cloud && expressive(eleven?.model);
  // audio tags only for a voice that acts them out; read aloud by any other, so taken out
  const spoken = speakable(tags ? text : String(text || '').replace(AUDIO_TAG, ' '));
  if (!spoken || !spoken.replace(AUDIO_TAG, '').trim()) return null;
  if (CHOICES[choice].cloud) {
    const samples = await elevenSay(tags ? acted(spoken) : spoken, lang, eleven || {});
    return { samples: digital ? construct(samples, ELEVEN_RATE) : samples, sampleRate: ELEVEN_RATE };
  }
  const tts = await loadVoice(lang, name);
  const sid = choice === 'piper' ? piperFor(lang).sid : CHOICES[choice].sid;
  // enableExternalBuffer off: Electron's memory cage refuses buffers made outside V8
  const audio = await tts.generateAsync({ text: spoken, sid, speed, enableExternalBuffer: false });
  const samples = digital ? construct(audio.samples, audio.sampleRate) : audio.samples;
  return { samples, sampleRate: audio.sampleRate };
}

// A sentence in her ElevenLabs voice: raw 16-bit PCM at 24 kHz, turned into float samples.
// ElevenLabs lets a plan run only a couple of requests at once: hers wait their turn, one at a time
let elevenBusy = Promise.resolve();
function oneAtATime(job) {
  const run = elevenBusy.then(job, job);
  elevenBusy = run.catch(() => {});
  return run;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let lastVoiceError = '';
const voiceError = () => lastVoiceError;

async function elevenSay(text, lang, opts) {
  return oneAtATime(() => elevenSayNow(text, lang, opts));
}

async function elevenSayNow(text, lang, { key, voiceId, model = ELEVEN_MODEL }) {
  if (model !== ELEVEN_MODEL && ELEVEN_MODELS[model]) {
    try {
      return await elevenAsk(text, lang, { key, voiceId, model });
    } catch (err) {
      // her expressive voice failed: this sentence in the fast one, and it's said why
      lastVoiceError = err.message;
      console.warn('[capri] expressive voice failed, fast one instead:', err.message);
      return elevenAsk(text.replace(AUDIO_TAG, ' ').replace(/\s+/g, ' ').trim(), lang, { key, voiceId, model: ELEVEN_MODEL });
    }
  }
  return elevenAsk(text, lang, { key, voiceId, model: ELEVEN_MODEL });
}

// one request, tried again a few times if ElevenLabs says it's busy (429) before giving up
async function elevenAsk(text, lang, opts) {
  for (let i = 0; ; i++) {
    try {
      return await elevenAskOnce(text, lang, opts);
    } catch (err) {
      if (!/ 429/.test(err.message) || i >= 3) throw err;
      await sleep(700 * (i + 1));
    }
  }
}

async function elevenAskOnce(text, lang, { key, voiceId, model }) {
  if (!key) throw new Error('falta la clave de ElevenLabs (menú: Su voz → Configurar ElevenLabs)');
  if (!voiceId) throw new Error('falta el ID de la voz de ElevenLabs (menú: Su voz → Configurar ElevenLabs)');
  const res = await fetcher(`${ELEVEN_URL}/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=pcm_${ELEVEN_RATE}`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/pcm' },
    body: JSON.stringify({
      text,
      model_id: model,
      ...(lang && !expressive(model) && { language_code: lang }),
      ...(ELEVEN_MODELS[model]?.settings && { voice_settings: ELEVEN_MODELS[model].settings }),
    }),
  });
  if (!res.ok) {
    let why = '';
    try {
      const body = await res.json();
      why = body?.detail?.message || body?.detail?.status || JSON.stringify(body.detail || body).slice(0, 160);
    } catch { /* not JSON */ }
    throw new Error(`ElevenLabs dijo ${res.status}${why ? `: ${why}` : ''}`);
  }
  const bytes = Buffer.from(await res.arrayBuffer());
  const samples = new Float32Array(Math.floor(bytes.length / 2));
  for (let i = 0; i < samples.length; i++) samples[i] = bytes.readInt16LE(i * 2) / 32768;
  return samples;
}

// Her "construct" sound: a second, higher voice under hers, a short slapback, a little bit-crush and a
// ring-modulated shimmer. Many minds in one.
function construct(x, rate) {
  const n = x.length;
  const out = new Float32Array(n);
  const delay = Math.round(rate * 0.018);
  const ratio = 1.12;
  let peak = 0;
  for (let i = 0; i < n; i++) {
    const at = i * ratio;
    const j = Math.floor(at);
    const higher = j + 1 < n ? x[j] + (x[j + 1] - x[j]) * (at - j) : 0;
    const echo = i >= delay ? x[i - delay] : 0;
    const crushed = Math.round(x[i] * 48) / 48;
    const ring = x[i] * Math.sin((2 * Math.PI * 55 * i) / rate);
    const v = 0.75 * x[i] + 0.22 * higher + 0.25 * echo + 0.12 * (crushed - x[i]) + 0.1 * ring;
    out[i] = v;
    if (Math.abs(v) > peak) peak = Math.abs(v);
  }
  const gain = peak > 0 ? 0.9 / peak : 1;
  for (let i = 0; i < n; i++) out[i] *= gain;
  return out;
}

// What reads well out loud: no tags, links, markdown or emoji.
function speakable(text) {
  return String(text || '')
    .replace(/\[\[[^\]]*\]\]/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[*_`#>~|]/g, ' ')
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

module.exports = { init, status, prepare, warm, hear, cloudError, clearCloudError, voiceError, expressive, ELEVEN_MODELS, wav, say, speakable, named, construct, CHOICES, DEFAULT_VOICE, VOICES, KOKORO, CANARY, PARAKEET };
