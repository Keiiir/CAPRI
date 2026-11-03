// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// Apex Legends' HUD, read from a picture of the screen (only the bottom-left corner): your health bar and the shield
// segments above it. The bar is found by itself (the longest white or red stripe down there), so it works at any
// resolution or HUD scale; everything else is measured against the bar's length. No text or numbers are read.

const isWhite = (r, g, b) => r > 200 && g > 200 && b > 200;
const isRed = (r, g, b) => r > 140 && g < 75 && b < 85;
// the shield's colours: white/grey, blue, purple, gold or red, all bright; the empty segments are dark
const isShield = (r, g, b) => Math.max(r, g, b) > 120 && !(r < 90 && g < 90 && b < 90);

// the shield's level from the colour of its last lit segment: W white, B blue, P purple, G gold, R red (evo)
function tierOf(r, g, b) {
  if (b > r + 40 && b > g + 20) return r > 120 ? 'P' : 'B';
  if (r > 180 && g > 140 && b < 110) return 'G';
  if (r > 170 && g < 100) return 'R';
  return 'W';
}

// img: { width, height, data } (RGBA, like a canvas' ImageData), covering the whole screen or its bottom-left part.
// from: where that part sits on the screen ({ x, y }), and screenH: the screen's height, to search the right place.
// Returns { health, shield, bar } (health and shield in points: 0-100 and 0-125) or null if there's no bar.
export function readHud(img, { from = { x: 0, y: 0 }, screenH = img.height, bar: known = null } = {}) {
  const { width, height, data } = img;
  const px = (x, y) => {
    const i = (y * width + x) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  };
  let bar = known;
  if (!bar) {
    // the longest white-or-red stripe in the bottom fifth, left half of the picture
    // the longest thick white-or-red stripe in the bottom part, left side of the picture (thin lines of the scene or
    // the HUD's frames don't count: the bar is at least 3 % of its length thick)
    const minLen = screenH * 0.18;
    const stripe = (x, y) => isWhite(...px(x, y)) || isRed(...px(x, y));
    let best = null;
    const tried = new Set();
    for (let y = Math.floor(height * 0.55); y < height; y++) {
      let start = -1;
      for (let x = 0; x <= Math.floor(width * 0.6); x++) {
        const on = x < width && stripe(x, y);
        if (on && start < 0) start = x;
        if (!on && start >= 0) {
          const len = x - start;
          const key = `${start}:${len >> 3}`;
          if (len >= minLen && (!best || len > best.len + 2) && !tried.has(key)) {
            tried.add(key);
            const long = (yy) => {
              let n = 0;
              for (let xx = start; xx < x; xx++) if (stripe(xx, yy)) n++;
              return n > len * 0.85;
            };
            let top = y;
            let bottom = y;
            while (top > 0 && long(top - 1)) top--;
            while (bottom < height - 1 && long(bottom + 1)) bottom++;
            if (bottom - top + 1 >= len * 0.03) best = { len, x0: start, x1: x - 1, top, bottom };
          }
          start = -1;
        }
      }
    }
    if (!best) return null;
    bar = { x0: best.x0 + from.x, x1: best.x1 + from.x, y: Math.round((best.top + best.bottom) / 2) + from.y, len: best.len, thick: best.bottom - best.top + 1 };
  }
  const local = { x0: bar.x0 - from.x, y: bar.y - from.y };
  if (local.y < 0 || local.y >= height || local.x0 < 0 || local.x0 + bar.len > width) return null;
  // health: the white part of the bar's middle row
  let white = 0;
  let red = 0;
  for (let x = local.x0; x < local.x0 + bar.len; x++) {
    const c = px(x, local.y);
    if (isWhite(...c)) white++;
    else if (isRed(...c)) red++;
  }
  if (white + red < bar.len * 0.6) return null; // not the bar any more (a menu, the map, a death screen)
  // shield: the lit segments in the row above the bar
  // shield: five segments of 25 above the bar, each lit or not (counted per segment over three rows, so stray
  // pixels of the scene showing through don't count), the last one maybe partly lit
  const sy = Math.round(local.y - bar.len * 0.0546);
  const slot = bar.len / 5;
  let shieldPoints = 0;
  let lastColours = [];
  for (let i = 0; i < 5; i++) {
    const from = Math.round(local.x0 + i * slot + slot * 0.08);
    const to = Math.round(local.x0 + (i + 1) * slot - slot * 0.12);
    let on = 0;
    let all = 0;
    const colours = [];
    for (const dy of [-1, 0, 1]) {
      const y = sy + dy;
      if (y < 0 || y >= height) continue;
      for (let x = from; x < to; x++) {
        all++;
        const c = px(x, y);
        if (isShield(...c)) {
          on++;
          colours.push(c);
        }
      }
    }
    const lit = all ? on / all : 0;
    if (lit < 0.2) continue; // dark: empty (or not a shield at all)
    shieldPoints += Math.min(1, (lit - 0.1) / 0.75) * 25;
    lastColours = colours;
  }
  // its level: the colour most of the last lit segment's pixels have
  const votes = {};
  for (const c of lastColours) {
    const k = tierOf(...c);
    votes[k] = (votes[k] || 0) + 1;
  }
  const last = Object.keys(votes).sort((a, b) => votes[b] - votes[a])[0] || null;
  return {
    health: Math.round((white / bar.len) * 100),
    shield: Math.round(shieldPoints),
    tier: last,
    bar,
  };
}

// Where she can sit on the HUD, from the bar (screen coordinates): the shield cell's slot to the right of it, and the
// top of your banner over it.
export function hudSeats(bar) {
  const L = bar.len;
  return {
    cells: { x: Math.round(bar.x0 + 1.147 * L), y: Math.round(bar.y - 0.172 * L), w: Math.round(0.412 * L), h: Math.round(0.25 * L) },
    banner: { x: Math.round(bar.x0 - 0.1 * L), y: Math.round(bar.y - 0.235 * L), w: Math.round(1.1 * L), h: Math.round(0.3 * L) },
  };
}
