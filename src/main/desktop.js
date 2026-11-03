'use strict';

// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.

// The icons on your desktop (icons.ps1, Windows only), in the overlay's coordinates, so she can sit on one.
// Read now and then, and never more often than every few seconds.

const path = require('node:path');
const { execFile } = require('node:child_process');
const { screen } = require('electron');

const SCRIPT = path.join(__dirname, 'icons.ps1').replace(`app.asar${path.sep}`, `app.asar.unpacked${path.sep}`);
const FRESH_MS = 8000;

let cache = { at: 0, icons: [] };
let running = null;

function read() {
  if (process.platform !== 'win32') return Promise.resolve([]);
  return new Promise((resolve) => {
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', SCRIPT],
      { windowsHide: true, timeout: 15000, maxBuffer: 1 << 20 }, (err, stdout) => {
        if (err) return resolve([]);
        try {
          const list = JSON.parse(String(stdout).trim() || '[]');
          resolve(Array.isArray(list) ? list : [list]);
        } catch {
          resolve([]);
        }
      });
  });
}

// [{ id, name, x, y, w, h }] as seen from her window (bounds: the overlay's)
async function icons(bounds) {
  if (Date.now() - cache.at > FRESH_MS) {
    running ??= read().then((list) => { cache = { at: Date.now(), icons: list }; }).finally(() => { running = null; });
    await running;
  }
  return cache.icons.map((icon, i) => {
    const dip = screen.screenToDipRect(null, { x: icon.x, y: icon.y, width: icon.w, height: icon.h });
    return { id: `icon:${i}:${icon.name}`, name: icon.name, x: dip.x - bounds.x, y: dip.y - bounds.y, w: dip.width, h: dip.height, icon: true, max: false };
  }).filter((d) => d.x >= 0 && d.y >= 0 && d.x + d.w <= bounds.width && d.y + d.h <= bounds.height);
}

module.exports = { icons };
