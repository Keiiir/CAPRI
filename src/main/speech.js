'use strict';

// Her ears and her voice, on your PC: no key, no account, nothing sent anywhere.
// Ears: NVIDIA Parakeet TDT 0.6B v3 (25 European languages, Spanish and English included, CC-BY-4.0).
// Voice: a Piper voice per language (es_ES sharvard, its female speaker, CC-BY-3.0).
// Both run with sherpa-onnx (Apache-2.0). The models are downloaded once, the first time you talk to her,
// from sherpa-onnx's GitHub releases, into her data folder.

const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { Readable } = require('node:stream');
const { pipeline } = require('node:stream/promises');

const RELEASES = 'https://github.com/k2-fsa/sherpa-onnx/releases/download';

const EARS = {
  id: 'ears',
  folder: 'sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8',
  url: `${RELEASES}/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2`,
  size: 487170055,
  check: 'encoder.int8.onnx',
  // the same model, already downloaded by the other Capri (lachydotmcg's app): used where it is
  elsewhere: () => process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Capri', 'ears', 'parakeet-tdt-0.6b-v3-int8'),
};

// her voice in each language she can speak out loud; any other language falls back to English
const VOICES = {
  es: {
    id: 'voice-es',
    folder: 'vits-piper-es_ES-sharvard-medium',
    url: `${RELEASES}/tts-models/vits-piper-es_ES-sharvard-medium.tar.bz2`,
    size: 80318184,
    model: 'es_ES-sharvard-medium.onnx',
    check: 'es_ES-sharvard-medium.onnx',
    sid: 1, // the female speaker (speaker 0 is male)
  },
  en: {
    id: 'voice-en',
    folder: 'vits-piper-en_US-amy-medium',
    url: `${RELEASES}/tts-models/vits-piper-en_US-amy-medium.tar.bz2`,
    size: 67223746,
    model: 'en_US-amy-medium.onnx',
    check: 'en_US-amy-medium.onnx',
    sid: 0,
  },
};

let dir = null;
let fetcher = globalThis.fetch;
let sherpa = null;
let ears = null;       // Promise<OfflineRecognizer>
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

const voiceFor = (lang) => VOICES[lang] || VOICES.en;
const complete = (folder) => Boolean(folder) && fs.existsSync(path.join(folder, 'tokens.txt'));
function folderOf(model) {
  const own = path.join(dir, model.folder);
  if (complete(own)) return own;
  const other = model.elsewhere?.();
  return complete(other) && fs.existsSync(path.join(other, model.check)) ? other : own;
}
const present = (model) => fs.existsSync(path.join(folderOf(model), model.check)) && complete(folderOf(model));

function status(lang) {
  const voice = voiceFor(lang);
  let engineOk = true;
  let engineError = null;
  try {
    engine();
  } catch (err) {
    engineOk = false;
    engineError = err.message;
  }
  const missing = [EARS, voice].filter((m) => !present(m));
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
function prepare(lang, onProgress = () => {}) {
  if (downloading) return downloading;
  const missing = [EARS, voiceFor(lang)].filter((m) => !present(m));
  downloading = (async () => {
    fs.mkdirSync(dir, { recursive: true });
    for (const model of missing) await fetchModel(model, onProgress);
    return status(lang);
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
  const body = Readable.fromWeb(res.body);
  body.on('data', (chunk) => {
    got += chunk.length;
    const now = Date.now();
    if (now - last > 250) {
      last = now;
      onProgress({ id: model.id, step: 'download', got, total });
    }
  });
  await pipeline(body, fs.createWriteStream(part));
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

function loadEars() {
  if (!ears) {
    const P = folderOf(EARS);
    ears = engine().OfflineRecognizer.createAsync({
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
    });
    ears.catch(() => { ears = null; });
  }
  return ears;
}

function loadVoice(lang) {
  const voice = voiceFor(lang);
  const key = voice.id;
  if (!voices.has(key)) {
    const P = folderOf(voice);
    const loading = engine().OfflineTts.createAsync({
      model: {
        vits: {
          model: path.join(P, voice.model),
          tokens: path.join(P, 'tokens.txt'),
          dataDir: path.join(P, 'espeak-ng-data'),
        },
        numThreads: 2,
        debug: 0,
      },
      maxNumSentences: 1,
    });
    loading.catch(() => voices.delete(key));
    voices.set(key, loading);
  }
  return voices.get(key);
}

// Load both ahead of time, so the first thing you say isn't slow.
async function warm(lang) {
  if (!status(lang).ok) return false;
  await Promise.all([loadEars(), loadVoice(lang)]);
  return true;
}

// What you said: 16 kHz mono float samples in, text out.
async function hear(samples, sampleRate = 16000) {
  const recognizer = await loadEars();
  const stream = recognizer.createStream();
  stream.acceptWaveform({ samples: Float32Array.from(samples), sampleRate });
  const result = await recognizer.decodeAsync(stream);
  return (result.text || '').trim();
}

// One sentence of hers, out loud: float samples and their rate.
async function say(text, lang, { speed = 1 } = {}) {
  const spoken = speakable(text);
  if (!spoken) return null;
  const tts = await loadVoice(lang);
  // enableExternalBuffer off: Electron's memory cage refuses buffers made outside V8
  const audio = await tts.generateAsync({ text: spoken, sid: voiceFor(lang).sid, speed, enableExternalBuffer: false });
  return { samples: audio.samples, sampleRate: audio.sampleRate };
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

module.exports = { init, status, prepare, warm, hear, say, speakable, VOICES, EARS };
