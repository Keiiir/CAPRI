// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
'use strict';

// Her updates, in the installed app: a look at the repository's Releases on GitHub when she starts and
// every few hours. A newer version is only offered (she asks, you choose); it downloads once you say so,
// with its progress, and goes in when you restart her or the next time she closes. Your settings, keys
// and what she knows about you stay where they are. Nothing about you is sent: it's a plain request to
// GitHub for the latest release. Off in her menu ("Tell me about new versions").

const { app } = require('electron');

const EVERY = 6 * 60 * 60 * 1000; // a look every 6 hours
const FIRST = 30 * 1000;          // and one half a minute after she starts

let updater = null;  // electron-updater's autoUpdater, loaded only in the installed app
let tell = () => {}; // ({ step, ... }) => void: to her window (main.js)
let timer = null;
let manual = false;  // the look under way was asked for in her menu: say something even if there's nothing
let state = 'idle';  // 'idle' | 'checking' | 'available' | 'downloading' | 'ready'

function load() {
  if (updater || !app.isPackaged) return updater;
  try {
    ({ autoUpdater: updater } = require('electron-updater'));
  } catch (err) {
    console.warn('[capri] updates unavailable:', err.message);
    return null;
  }
  updater.autoDownload = false;          // she asks first
  updater.autoInstallOnAppQuit = true;   // downloaded: in at the next close if you didn't restart
  updater.allowPrerelease = false;
  updater.logger = null;

  updater.on('update-available', (info) => {
    state = 'available';
    tell({ step: 'available', version: info.version, asked: manual });
  });
  updater.on('update-not-available', (info) => {
    state = 'idle';
    if (manual) tell({ step: 'none', version: info?.version || app.getVersion() });
  });
  updater.on('download-progress', (p) => {
    tell({ step: 'progress', percent: Math.floor(p.percent || 0), done: p.transferred || 0, total: p.total || 0 });
  });
  updater.on('update-downloaded', (info) => {
    state = 'ready';
    tell({ step: 'ready', version: info.version });
  });
  updater.on('error', (err) => {
    const was = state;
    state = 'idle';
    console.warn('[capri] update:', err?.message || err);
    // quiet on the automatic looks (no internet, GitHub busy): only when you asked, or mid-download
    if (manual || was === 'downloading') tell({ step: 'error' });
  });
  return updater;
}

async function check(asked = false) {
  if (!app.isPackaged) {
    if (asked) tell({ step: 'dev' });
    return;
  }
  if (!load() || state === 'checking' || state === 'downloading') return;
  if (state === 'ready') return asked && tell({ step: 'ready', version: updater.currentVersion?.version });
  manual = asked;
  state = 'checking';
  try {
    await updater.checkForUpdates();
  } catch {
    // the 'error' event has it
  } finally {
    if (state === 'checking') state = 'idle';
  }
}

// start({ send, enabled }): the looks begin (enabled() false: none, until turned back on)
function start({ send, enabled }) {
  tell = send;
  const tick = () => enabled() && check(false);
  clearTimeout(timer);
  timer = setTimeout(function again() {
    tick();
    timer = setTimeout(again, EVERY);
  }, FIRST);
}

async function download() {
  if (!load() || state !== 'available') return false;
  state = 'downloading';
  try {
    await updater.downloadUpdate();
    return true;
  } catch {
    return false;
  }
}

// In now: she closes, the installer runs without asking anything and opens her again.
function install() {
  if (state !== 'ready' || !updater) return false;
  setImmediate(() => updater.quitAndInstall(true, true));
  return true;
}

module.exports = { start, check, download, install, version: () => app.getVersion() };
