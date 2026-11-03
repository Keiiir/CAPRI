'use strict';

// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// Her safe: what's private (your keys, what she learned about you, your chats, your reminders) is sealed with your
// Windows account (DPAPI, through Electron's safeStorage). Only your user on this PC can open it: copied anywhere
// else, it's unreadable. And CAPRI is tied to this PC: a copy of her folder taken to another one won't start.

const fs = require('node:fs');
const path = require('node:path');
const { app, safeStorage } = require('electron');

const TAG = 'capri1:';

// sealing works on Windows, once the app is up
function ready() {
  return process.platform === 'win32' && app.isReady() && safeStorage.isEncryptionAvailable();
}

function seal(value) {
  return TAG + safeStorage.encryptString(JSON.stringify(value)).toString('base64');
}

// throws if it can't be opened (another PC, another Windows user, or tampered with)
function open(text) {
  if (typeof text !== 'string' || !text.startsWith(TAG)) throw new Error('not sealed');
  return JSON.parse(safeStorage.decryptString(Buffer.from(text.slice(TAG.length), 'base64')));
}

// The tie to this PC: a sealed mark in her folder. 'ok' (this PC), 'new' (just tied) or 'other' (a copy from elsewhere).
function bind(root) {
  if (!ready()) return 'ok';
  const mark = path.join(root, '.vinculo');
  if (fs.existsSync(mark)) {
    try {
      return open(fs.readFileSync(mark, 'utf8')).capri === 'Keir' ? 'ok' : 'other';
    } catch {
      return 'other';
    }
  }
  try {
    fs.writeFileSync(mark, seal({ capri: 'Keir', since: new Date().toISOString() }));
    try {
      require('node:child_process').execFile('attrib', ['+h', mark], { windowsHide: true }, () => {});
    } catch {}
  } catch (err) {
    console.error('[capri] could not tie her to this PC:', err.message);
  }
  return 'new';
}

module.exports = { ready, seal, open, bind };
