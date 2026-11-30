// CAPRI — Copyright (c) 2026 Keir. Creado por Keir.
// League of Legends in her chat: what you ask for ("acepta la partida, banea a Leona y pickea a Lulu"), and her lines
// about it. main/lol.js does the work in the client and only reports what really happened.

const NAME = "([\\p{L}][\\p{L}'. ]{1,24}?)";
const END = "(?=\\s*(?:,|;|\\.|!|\\?|$|\\s(?:y|e|and|luego|despu[ée]s|then|cuando|when|en|in|para|for|por|please|ya)\\b))";
// speech-to-text writes "banea" as "vanea" (b and v sound the same in Spanish) and "pickea" as "piquea", "pikea", "pica"…
const BAN = new RegExp(`\\b(?:[bv]ane[aá](?:me|le)?|[bv]anear|[bv]an|bloquea)\\s+(?:a\\s+|al\\s+|to\\s+)?${NAME}${END}`, 'iu');
const PICK = new RegExp(`\\b(?:pi(?:ck|k|qu|c)?ea(?:me)?|pi(?:ck|k|qu)ear|pick|pilla(?:me)?|lockea(?:me)?|lock(?:\\s+in)?|selecciona|ponme|cógeme|cogeme|j[uú]egame|elige|escoge|coge)\\s+(?:a\\s+|al\\s+|con\\s+)?${NAME}${END}`, 'iu');
const ACCEPT = /ac[eé]pt(?:a|ala|alo|ar)?\b.*\b(?:partida|cola|match|game|queue)\b|ac[eé]ptala|ac[eé]ptalo|accept (?:the |it)|accept\b.*\b(?:match|game|queue)\b/iu;
const LEAGUE = /\b(?:lol|league|liga|partida|cola|champ|campe[oó]n|ranked|clasificatoria|normal|aram)\b/iu;
const STOP = /\b(?:cancela|olv[ií]dalo|no (?:la )?aceptes|stop)\b.*\b(?:partida|lol|ban|pick|cola)\b/iu;
const NOT_CHAMPS = new Set(['partida', 'la partida', 'cola', 'el juego', 'it', 'the game', 'match']);

// "van ea", "ban ea", "vane a", "pic ea", "pi quea": the verb split in two by the ears, glued back
const mend = (text) => String(text)
  .replace(/\b([bv])an+e?\s+(?:e\s*)?a\b/giu, 'banea')
  .replace(/\b([bv])ane\s+ar\b/giu, 'banear')
  .replace(/\bpi(?:c|ck|k)?\s+(?:qu|k)?ea\b/giu, 'pickea')
  .replace(/\bpi\s+(?:qu|k)ear\b/giu, 'pickear');

// "enséñame la build", "la build de Seraphine", "qué runas le pongo a Lulu", "show me the Ahri build"
const BUILD = /(?<!\p{L})(?:build|runas|runes|objetos|items)(?!\p{L})/iu;
const BUILD_ASK = /(?<!\p{L})(?:ens[eé][nñ]a(?:me)?|mu[eé]stra(?:me)?|ponme|pon|dame|saca(?:me)?|qu[eé]|cu[aá]l(?:es)?|show|give|what)(?!\p{L})/iu;
// "qué compro contra Zed": a question about the matchup, for her to answer (with her numbers), not the build panel
const AGAINST = /(?<!\p{L})(?:contra|vs|versus|against|frente a)(?!\p{L})/iu;
const BUILD_OF = new RegExp(`\\b(?:de|del|para|a|of|for|on)\\s+${NAME}${END}`, 'iu');
const NOT_BUILD = new Set(['la partida', 'partida', 'el', 'la', 'mi', 'my', 'this', 'esta', 'este', 'ella', 'él', 'el lol', 'lol', 'it', 'me', 'ti', 'you']);

// { kind: 'lolBuild', champion, role } (champion null: your pick; role null: its usual lane) or null
export function buildAsked(raw) {
  const text = String(raw);
  if (!BUILD.test(text) || !BUILD_ASK.test(text) || AGAINST.test(text)) return null;
  const role = laneOf(text);
  const clean = text.replace(new RegExp(LANE.source, 'giu'), ' ').replace(/\s+/g, ' ');
  const name = BUILD_OF.exec(clean.slice(clean.search(BUILD)))?.[1]?.trim();
  return { kind: 'lolBuild', champion: name && !NOT_BUILD.has(name.toLowerCase()) ? name : null, role };
}

// ---------- a lane: "Capri, Seraphine top", "me voy a jugar a Seraphine en top", "ponme runas de top" ----------

const LANES = [
  ['TOP', 'top\\s*lane|toplane|toplaner|top'],
  ['JUNGLE', 'jungla|jungle|jungler|jungla|jg'],
  ['MIDDLE', 'mid\\s*lane|midlane|mid|medio'],
  ['BOTTOM', 'ad\\s*carry|adc|tirador(?:a)?|bot\\s*lane|botlane|bot'],
  ['UTILITY', 'support|soporte|apoyo|supp'],
];
const LANE = new RegExp(`(?<!\\p{L})(?:(?:en|de|por|a|in|as|on)\\s+)?(?:(?:la|el|the)\\s+)?(?:(?:l[ií]nea|lane|carril|rol|role|posici[oó]n)\\s+(?:de(?:l)?\\s+)?)?(${LANES.map(([, w]) => w).join('|')})(?!\\p{L})`, 'iu');
// the lane said in a sentence: 'TOP', 'JUNGLE'… or null
function laneOf(text) {
  const lane = LANE.exec(text);
  return lane ? LANES.find(([, w]) => new RegExp(`^(?:${w})$`, 'iu').test(lane[1].trim()))?.[0] || null : null;
}
const PLAY = /(?<!\p{L})(?:me\s+voy\s+a\s+jugar|voy\s+a\s+jugar|me\s+la\s+juego|me\s+lo\s+juego|me\s+juego|juego|jugar[eé]|voy\s+a\s+ir|voy\s+con|i'?m\s+playing|i'?ll\s+play|i'?m\s+going|playing)(?!\p{L})/iu;
const PUT = /(?<!\p{L})(?:p[oó]n(?:me|le|las|los|lo)?|c[aá]mbia(?:me|las|lo|le)?|m[eé]te(?:me|le)?|put|set|switch|change)(?!\p{L})/iu;
const KIT = /(?<!\p{L})(?:runas|runes|build|objetos|items|hechizos|spells|invocador)(?!\p{L})/iu;
const NOT_LANE = /(?<!\p{L})(?:[bv]ane\w*|pi(?:ck|k|qu|c)ea\w*|pick|lockea\w*|ac[eé]pta\w*|contra|vs|versus|against|frente)(?!\p{L})/iu;
// what's left once the lane, the verbs and the little words are gone is the champion's name, if anything
const FILLER = new Set(('capri oye ok vale venga hey eh bueno pues porfa porfavor favor por please ahora ya a ver mira ' +
  'me voy jugar juego juegue jugaré jugare la lo le las los el un una al del de en a con para y que qué todo toda ' +
  'pon ponme ponle ponlas ponlos ponlo cambia cámbiame cambiame cámbialas cambialas cambialo cámbialo mete meteme méteme métele ' +
  'runas runes build objetos items hechizos spells invocador set de of the for in on as with my mi mis su sus ' +
  'pero but mejor también tambien aunque luego después despues then so entonces ' +
  'i im i\'m ill i\'ll going to play playing put switch change go con esta este línea linea lane rol role posición posicion ir').split(' '));
const LANE_SHORT = new RegExp(`^\\s*(\\p{L}[\\p{L}'. ]{1,24}?)\\s+(?:(?:en|de)\\s+)?(?:${LANES.map(([, w]) => w).join('|')})\\s*[.!?…]*\\s*$`, 'iu');

// { kind: 'lolLane', champion, role, loose } (champion null: your pick; role null: your lane) or null
export function laneAsked(raw) {
  const text = String(raw).replace(/^\W*(?:(?:oye|ok|hey|eh|vale)\W+)?capri\W+/iu, '');
  if (NOT_LANE.test(text)) return null;
  const role = laneOf(text);
  const play = PLAY.test(text);
  const put = PUT.test(text) && (KIT.test(text) || role);
  const short = !play && !put && role && LANE_SHORT.test(text);
  if (!(role && play) && !put && !short) return null;
  const rest = text.replace(new RegExp(LANE.source, 'giu'), ' ').replace(/[^\p{L}' ]+/gu, ' ').split(/\s+/)
    .filter((w) => w && !FILLER.has(w.toLowerCase()));
  const champion = rest.length && rest.length <= 3 ? rest.join(' ') : null;
  if (short && !champion) return null;
  return { kind: 'lolLane', champion, role, loose: short };
}

// { kind: 'lol', accept, ban, pick } or { kind: 'lol', cancel } or null
export function lolAsked(raw) {
  const text = mend(raw);
  if (STOP.test(text)) return { kind: 'lol', cancel: true };
  const ban = BAN.exec(text)?.[1]?.trim();
  const pick = PICK.exec(text)?.[1]?.trim();
  const accept = ACCEPT.test(text);
  const banName = ban && !NOT_CHAMPS.has(ban.toLowerCase()) ? ban : null;
  const pickName = pick && !NOT_CHAMPS.has(pick.toLowerCase()) ? pick : null;
  // "pick"/"ponme" alone could be about anything: a champion only with LoL in the sentence, or a ban next to it
  const pickOk = pickName && (/\b(?:pi(?:ck|k|qu|c)ea\w*|pick|lockea\w*|lock)\b/iu.test(text) || LEAGUE.test(text) || banName);
  if (!accept && !banName && !pickOk) return null;
  return { kind: 'lol', accept, ban: banName, pick: pickOk ? pickName : null };
}

const LINES = {
  es: {
    client: 'No veo el cliente de LoL abierto. Ábrelo y me lo vuelves a pedir.',
    unknown: (n) => `¿${n}? Ese campeón no existe, y mira que conozco a todos.`,
    acceptNow: 'Partida aceptada.',
    acceptLater: 'En cuanto salte la partida, la acepto yo.',
    banLater: (c) => `${c} va fuera en cuanto nos toque banear.`,
    pickLater: (c) => `Te dejo a ${c} marcada y la fijo en tu turno.`,
    accepted: 'Partida aceptada. Ni se te ocurra esquivar.',
    banned: (c) => `${c} baneada. De nada.`,
    picked: (c) => `${c} fijada. Ahora no me hagas quedar mal.`,
    banFailed: (c, why) => (why === 'time' ? `Se acabó el tiempo y no he podido banear a ${c}.` : why === 'taken' ? `${c} ya está baneada, alguien se me adelantó.` : `No he podido banear a ${c}, el cliente no me ha dejado.`),
    pickFailed: (c, why) => (why === 'time' ? `Se acabó el tiempo para coger a ${c}.` : why === 'taken' ? `${c} está baneada o pillada. Elige otra rápido.` : `No he podido fijar a ${c}, el cliente no me ha dejado.`),
    ingame: 'Dentro. A por ellos.',
    cancelled: 'Vale, ya no toco nada de tu partida.',
  },
  en: {
    client: "I can't see the League client. Open it and ask me again.",
    unknown: (n) => `${n}? That's not a champion, and I know all of them.`,
    acceptNow: 'Match accepted.',
    acceptLater: "The second that match pops, I'm accepting it.",
    banLater: (c) => `${c} is getting banned the moment it's our turn.`,
    pickLater: (c) => `${c} is hovered, I'll lock her in on your turn.`,
    accepted: "Match accepted. Don't you dare dodge.",
    banned: (c) => `${c} banned. You're welcome.`,
    picked: (c) => `${c} locked in. Don't make me look bad.`,
    banFailed: (c, why) => (why === 'time' ? `Ran out of time to ban ${c}.` : why === 'taken' ? `${c} is already banned, someone beat me to it.` : `Couldn't ban ${c}, the client wouldn't let me.`),
    pickFailed: (c, why) => (why === 'time' ? `Ran out of time to pick ${c}.` : why === 'taken' ? `${c} is banned or taken. Pick someone else, quick.` : `Couldn't lock ${c}, the client wouldn't let me.`),
    ingame: "We're in. Go get them.",
    cancelled: "Fine, I'm not touching your match.",
  },
};

const linesFor = (lang) => LINES[lang] || LINES.en;

// what she says right after you ask
export function orderLine(res, lang) {
  const t = linesFor(lang);
  if (!res.ok) return res.error === 'client' ? t.client : `${t.client} (${res.error})`;
  const parts = [];
  for (const n of res.unknown || []) parts.push(t.unknown(n));
  for (const e of res.done || []) parts.push(eventLine(e, lang));
  for (const l of res.later || []) {
    if (l.what === 'accept') parts.push(t.acceptLater);
    if (l.what === 'ban') parts.push(t.banLater(l.champion));
    if (l.what === 'pick') parts.push(t.pickLater(l.champion));
  }
  return parts.filter(Boolean).join(' ') || t.acceptNow;
}

// what she says when it happens
export function eventLine(e, lang) {
  const t = linesFor(lang);
  const say = t[e.what];
  if (typeof say === 'function') return say(e.champion, e.why);
  return say || '';
}

export const cancelledLine = (lang) => linesFor(lang).cancelled;
