'use strict';

// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// Your Discord call: who's in it, read from Discord's window by discord-call.ps1 every few seconds while it's on, and
// told to her window. setup() makes Discord start in a way that lets that be read (discord-setup.ps1).

const path = require('node:path');
const readline = require('node:readline');
const { spawn, execFile } = require('node:child_process');

const unpacked = (name) => path.join(__dirname, name).replace(`app.asar${path.sep}`, `app.asar.unpacked${path.sep}`);
const CALL = unpacked('discord-call.ps1');
const SETUP = unpacked('discord-setup.ps1');
const PS = ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File'];

let child = null;
let wanted = false;
let onUpdate = () => {};
let last = '';

function start(handler) {
  if (process.platform !== 'win32') return;
  onUpdate = handler || onUpdate;
  wanted = true;
  if (child) return;
  child = spawn('powershell.exe', [...PS, CALL, '-EveryMs', '3000'], { windowsHide: true });
  readline.createInterface({ input: child.stdout }).on('line', (line) => {
    if (line === last) return; // nothing changed
    last = line;
    try {
      onUpdate(JSON.parse(line));
    } catch { /* not a line of ours */ }
  });
  child.stderr.on('data', (d) => console.warn('[capri] discord:', String(d).trim().slice(0, 200)));
  child.on('exit', () => {
    child = null;
    last = '';
    if (wanted) setTimeout(() => wanted && start(), 5000); // fell over: again in a moment
  });
}

function stop() {
  wanted = false;
  if (child) child.kill();
  child = null;
  last = '';
  onUpdate({ ok: false, why: 'off' });
}

function setup() {
  if (process.platform !== 'win32') return Promise.resolve({ changed: 0, places: [] });
  return new Promise((resolve) => {
    execFile('powershell.exe', [...PS, SETUP], { windowsHide: true, timeout: 20000 }, (err, stdout) => {
      try {
        resolve(JSON.parse(String(stdout).trim()));
      } catch {
        resolve({ changed: 0, places: [], error: err?.message || 'setup' });
      }
    });
  });
}

module.exports = { start, stop, setup };
