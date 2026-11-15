<p align="center">
  <img src="docs/keir/banner.png" alt="CAPRI" width="100%">
</p>

<p align="center">
  A desktop companion that hears you, talks back, plays with you and lives on your PC.<br>
  Made by Keir, for the chooms.
</p>

<p align="center">
  <a href="docs/INSTALL.md"><img src="docs/keir/button-install.png" alt="Install guide" height="60"></a>
  <a href="https://github.com/Keiiir/CAPRI/releases/latest"><img src="docs/keir/button-download.png" alt="Download" height="60"></a>
  <a href="docs/PROCESS.md"><img src="docs/keir/button-process.png" alt="The process" height="60"></a>
  <a href="README.md"><img src="docs/keir/button-spanish.png" alt="Español" height="60"></a>
</p>

<p align="center">
  <img src="docs/keir/at-a-glance.png" alt="Voice, League of Legends, Apex, Discord, two brains and privacy" width="100%">
</p>

---

## A personal project

CAPRI is a personal project: I'm building it to learn and to have fun while I make my own Capri. No corpo behind it, just a choom with a PC.

So keep one thing in mind: her voice and her reasoning aren't on the level of other Capris. I'm a cybersecurity student (a netrunner in training, let's say) and, in something that listens to your mic, sees your screen and knows things about you, what matters most to me is security and privacy. That's why her brain runs locally, on your own PC, without depending on the cloud. The exception, for now, is the ElevenLabs voice and hearing, which are optional and which I still need to review.

## Why another Capri

I know making a Capri isn't anything new; there are plenty of them floating around the Net lately. But I wanted to make my own, my way and in my style. I built on the work of people like mochiiwuff, who made the visual base and the animations, and from there I kept building my Capri: one that talks, understands me, plays with me and has a personality of her own. It's been a process where I've learned a lot, and I keep learning with everything I add to her.

The whole journey, with what was tried, what broke and how it was fixed, is in **[How CAPRI was built](docs/PROCESS.md)**.

---

CAPRI lives on your desktop. She wanders over your windows, sits on your icons, hides in her corner when you don't need her and reacts to what you do. But the whole point of this project is that she's someone to talk to: you call her by name, she answers in her own voice, laughs at your plays, accepts your League match, warns you when you're losing health in Apex and says hi to your chooms on Discord.

She isn't an assistant. She won't ask how she can help you. She's the Capri from the show: capricious, mischievous, a bit smug and on your side. And if you're being a gonk, she'll tell you.

<p align="center">
  <img src="docs/keir/idle.png" alt="Capri on the desktop" width="380">
  <img src="docs/keir/chat.png" alt="Capri answering out loud" width="380">
</p>

> CAPRI talks in Spanish by default, so the screenshots and examples below are in Spanish. Her language can be changed in her settings.

## Night City slang

Around here we talk like in Night City. If a word sounds like gibberish:

| Word | What it means |
|---|---|
| **choom** / **chooms** | Friend, buddy. You, basically. |
| **preem** | Top-notch, great. |
| **nova** | Cool. |
| **gonk** | Idiot. What Capri calls you when you mess up. |
| **eddies** | Money. |
| **chrome** | Implants and tech. |
| **flatline** | To die. If you're *flatlined*, you're dead. |
| **netrunner** | Someone who dives into the Net and its systems. |
| **corpo** | Corporation people. Nobody wants a corpo holding their data. |
| **ripperdoc** | The doctor who fixes your chrome. |
| **ICE** | A system's defences. |

## Contents

| With her | Games and PC | Install and more |
|---|---|---|
| [Talking to her](#talking-to-her) | [League of Legends](#league-of-legends) | [Install](#install) |
| [Things you can say](#things-you-can-say) | [Apex Legends](#apex-legends) | [Troubleshooting](#troubleshooting) |
| [Her menu](#her-menu) | [Discord](#discord) | [How she's built](#how-shes-built) |
| [Privacy](#privacy) | [On the desktop](#on-the-desktop) | [To do](#to-do) · [Credits and license](#credits-and-license) |
| [Night City slang](#night-city-slang) | | |

## Talking to her

### "Oye Capri"

From the moment you open her, she's waiting for her name, so you never need the keyboard. Great if you play with a controller.

Say "Oye Capri" ("Hey Capri" works too), she beeps, and from there it's a normal conversation: you talk, she answers, she listens again. You can also say everything in one go ("Oye Capri, acepta la partida y banea a Leona").

She recognises her name in several forms, even when speech-to-text spells it "Kapri" or "Cabri". The conversation ends when you say goodbye ("adiós", "ya está", "gracias, Capri"), press `Ctrl+Alt+M`, or stay quiet for about half a minute. Then she goes back to waiting for her name.

Starting a voice conversation doesn't steal focus from your game, so Apex or League stays in front.

While she waits for her name, everything is processed on your PC. Nothing leaves it until you call her.

<p align="center">
  <img src="docs/keir/diagrama-voz.png" alt="How a conversation flows" width="100%">
</p>

### How she hears you

She has two ways of understanding you:

- **ElevenLabs Scribe**, in the cloud. She uses it for what you say if you have an ElevenLabs key, because it's the most accurate: it copes with a quiet voice, a voice crack, or correcting yourself mid-sentence.
- **Canary**, on your PC. Always used to listen for her name, and for everything else if you have no key or no internet.

If the transcription comes out odd, she tries to work out what you meant instead of getting stuck on the misheard word. You can also pause to think without being cut off.

### Her voice

She has her own voice, designed in ElevenLabs. She also ships with offline voices (Kokoro and Piper) for when there's no connection. Her body moves with what she says, and if you start talking over her she stops and listens.

### Her personality

She's the Capri from the show: capricious, mischievous, bored fast and changing mood in a second. She isn't an assistant, she's a friend living in your PC. She teases you because she likes you: laughs at your plays and your excuses, gets smug when she's right, plays innocent when she's not and swears when it fits. If she calls you a gonk, you probably earned it. She keeps it short, like someone talking out loud. When things are serious (you're feeling down, or it's about security) she drops the jokes and talks straight.

She also keeps notes on what you tell her about yourself and remembers them across conversations. That's stored encrypted.

### Her two brains

She thinks on your PC with Ollama, and has two brains:

- **For chatting, gemma4:12b**, the best Spanish speaker of the ones I tested.
- **For gaming, gemma4:e4b**, lighter, so the game doesn't lose FPS.

All on your own chrome, without spending a single eddie on the cloud.

When a game is in front she switches to the light one on her own, and goes back to the big one 5 minutes after you leave. You can turn it off or change it in the menu, under AI model. The full test is in the [process document](docs/PROCESS.md#17-two-brains).

### Shortcuts

| Shortcut | What it does |
|---|---|
| `Ctrl+Alt+Space` | Say one sentence. Press again to send, or just stop talking. |
| `Ctrl+Alt+M` | Open mic: keep talking until you press it again. |
| `Ctrl+Alt+C` | Hide or show her. |

## League of Legends

CAPRI talks to the League client through the local connection the client itself opens on your PC. She doesn't touch the game or read its memory: she does what you'd do with the mouse. No hacks, choom.

You can ask her things like:

- "Acepta la partida" (accept the match): she accepts as soon as it pops.
- "Banea a Poppy" (ban Poppy): she bans when it's your turn.
- "Pickea a Lulu" (pick Lulu): she hovers Lulu and locks her in on your turn.
- All of it at once: "Acepta la partida, banea a Leona y pickea a Lulu".
- "Cancela" (cancel): she stops touching your match.

Speech-to-text often mangles champion names, so she matches them by how they sound. "van ea Apopi" becomes a Poppy ban, "Bex" is Vex, "Sigs" is Ziggs, "Caile" is Kayle.

She knows which phase the draft is in. If you ask for a ban during planning she waits until bans actually start, checks the client really did it and retries if not. If she still can't, she tells you why: time ran out, someone already banned it, or the client refused.

Every moment gets its own scene:

<p align="center">
  <img src="docs/keir/lol-accept.png" alt="Match accepted" width="260">
  <img src="docs/keir/lol-ban.png" alt="Ban" width="260">
  <img src="docs/keir/lol-pick.png" alt="Pick locked" width="260">
</p>
<p align="center"><sub>Match accepted · Ban · Pick locked in</sub></p>

## Apex Legends

While you play Apex she watches the bottom-left corner of the screen, where your health and shield are.

She only looks at the bars, never at numbers or text, so resolution and HUD size don't matter. She warns you only when your health or shield really drops, from gunfire or the storm, and waits for a steady reading first so a flash on screen doesn't set her off. She also tells you when you're very low, when you're fully healed and when your shield gets better (white, blue, purple, gold or red). The idea is you don't get flatlined without noticing.

She sits on top of your HUD. Say "me disparan" or "apártate" (I'm being shot / move) and she gets out of the way for a while. While she's watching the screen she hides from screen captures so she never reads herself.

<p align="center">
  <img src="docs/keir/apex.png" alt="Capri in Apex" width="380">
</p>

She switches on by herself when she spots Apex, including when it's launched from the EA app. If she misses it, say "modo Apex".

## Discord

CAPRI can join your Discord calls and talk through your mic.

She reads the Discord window to see who's in the call (only that list, never your messages). When you join she greets everyone by name ("¡Ey, NeonRat, Glitchy22 y Byte! Soy Capri.") and greets anyone who arrives later on their own. Sometimes she says goodbye to whoever leaves, and when you mute yourself she says so. It works in server channels and in one-to-one calls.

She also knows who's listening, so you can ask her to say hi to someone in particular.

<p align="center">
  <img src="docs/keir/discord.png" alt="Capri on Discord" width="420">
</p>

Her voice reaches the call through VB-CABLE, a free virtual microphone. Your voice and hers are mixed before they reach Discord:

<p align="center">
  <img src="docs/keir/diagrama-discord.png" alt="How her voice reaches Discord" width="100%">
</p>

Under "Su volumen" in her menu you can set separately how loud she is for you and in the call (60 % by default).

If you use this, let your chooms know she's in the call.

## On the desktop

She walks around, teleports, peeks in from the edges and sits on windows and desktop icons. You can ask her to sit on a specific one ("siéntate en la papelera", sit on the recycle bin). She has a corner, left or right, where she stays out of your way.

She reacts to what you say: something nice makes her hop, an insult gets you a glare, losing a match makes her dizzy with you. She falls asleep if you ignore her and wakes up when you hover over her. You can also pick her up and throw her.

## Her menu

Right-click her and she opens her own menu:

<p align="center">
  <img src="docs/keir/menu.png" alt="Right-click menu" width="360">
  <img src="docs/keir/menu-main.png" alt="Main menu" width="360">
</p>

"Menú principal" shows every option inside the same box (submenus open with › and you go back with Atrás). "Ocultar a Capri" hides her until you press `Ctrl+Alt+C`, and "Cerrar Capri" closes her.

From the main menu you pick her voice, her volume, her brain, whether she listens for "Oye Capri", whether she uses cloud hearing, whether she joins your Discord calls, reminders, and a few things to make her yours.

## Privacy

She sees your screen, hears your mic and knows things about you, so she's built so none of that ends up in some corpo's hands.

| What | How it's stored |
|---|---|
| Keys (ElevenLabs and others) | Encrypted |
| What she knows about you | Encrypted |
| Conversations | Encrypted |
| Reminders | Encrypted |
| Regular settings | Plain text |
| Screenshots, windows, icons, what she sees in Apex | Never stored, memory only |
| Recordings of your voice | Only if you turn on "Guardar grabaciones", deleted when you turn it off |

Encryption is tied to your Windows account, so only your user on your PC can open it. And if someone copies her folder to another computer, she won't start. She leaves no ports open on your PC, and her window is sandboxed from the system.

To know if there's a new version, the installed app checks the GitHub Releases when it opens and every few hours. Nothing about you is sent, and you can turn it off in her menu.

The only things that leave your PC, and only with an ElevenLabs key, are what you say once you've called her (to understand it) and what she answers (to voice it). Her brain, her name, your screen and your games stay on your PC.

No program is fully safe from malware that's already on your computer. Your best ICE: a strong Windows password, an active antivirus, everything up to date and nothing pirated.

## Install

### With the installer

<p align="center">
  <img src="docs/keir/install-steps.png" alt="Download, install, her brain, talk and update" width="100%">
</p>

The easy way, for most chooms:

1. In [Releases](https://github.com/Keiiir/CAPRI/releases), download `CAPRI-Setup-x.y.z.exe` from the latest version.
2. Open it. If Windows says "Windows protected your PC", click More info → Run anyway (it shows because the installer isn't signed with a paid certificate).
3. Once open, Capri walks you through setting up her brain.
4. When a new version comes out, she tells you and updates with one click.

Every step, from the download to having her working with ElevenLabs, Discord and games, is in the **[install guide](docs/INSTALL.md)**.

The installer is built by GitHub from this code every time a version comes out, and comes with its SHA-256 fingerprint so you can check it.

### From the code

For the netrunners who want to get their hands on the code. You need:

- Windows 10 or 11.
- [Node.js](https://nodejs.org), the LTS version.
- [Ollama](https://ollama.com), her brain. Works best with a decent graphics card.
- Optional: an [ElevenLabs](https://elevenlabs.io) account for her voice and better hearing.
- Optional: [VB-CABLE](https://vb-audio.com/Cable/) for Discord.
- Headphones, so she doesn't hear herself.

Steps:

1. Download the project (Code → Download ZIP) and unzip it, for example to `C:\CAPRI`.
2. Open PowerShell in that folder and run `npm install`.
3. Create her shortcut, with her icon and no console window:
   ```
   powershell -NoProfile -ExecutionPolicy Bypass -File crear-acceso-directo.ps1
   ```
4. Open her from the desktop icon. The first time, she helps you set up her brain (installs Ollama if needed and downloads a model, for example `gemma4:12b` and `gemma4:e4b`) and downloads her offline hearing and voice. From then on, if Ollama is asleep when she starts, she wakes it up.

For her ElevenLabs voice: create an account, design or pick a voice, then in her menu go to Su voz → Configurar ElevenLabs and paste your key and voice ID. Don't paste the key anywhere else. If it ever leaks, delete it in ElevenLabs and make a new one.

For Discord:

1. Install VB-CABLE as administrator and restart.
2. Check in Settings → Sound that your headphones and mic are still the defaults.
3. Win+R → `mmsys.cpl` → Recording → your mic → Listen → "Listen to this device" → CABLE Input.
4. In Discord, under Voice & Video, set the input to CABLE Output.
5. In her menu, turn on "Discord: Capri en tus llamadas".
6. Quit Discord completely (tray icon → Quit) and open it again.

## Things you can say

| To | Say |
|---|---|
| Call her | "Oye Capri" |
| Say goodbye | "Adiós", "ya está", "gracias, Capri" |
| Accept a match | "Acepta la partida" |
| Ban | "Banea a Poppy" |
| Pick | "Pickea a Lulu" |
| Leave League alone | "Cancela" |
| Apex mode | "Modo Apex" |
| Make her move | "Me disparan", "apártate" |
| Sit on an icon | "Siéntate en la papelera" |
| Music | "Pon Starboy en Spotify" |
| Open something | "Abre Discord" |
| Screenshot | "Haz una captura de pantalla" |
| Find a file | "Busca mi PDF de redes" |

And for anything else, just talk, choom.

## Troubleshooting

Before you call a ripperdoc, check here.

**She says she needs an AI, or Ollama is asleep.** Press "En mi PC" on her notice, or start Ollama from the Start menu.

**She doesn't answer to "Oye Capri".** Check "Escuchar «Oye Capri»" is on in her menu, wait a few seconds after opening her and use headphones. If it still fails, turn on "Guardar grabaciones" under Su voz, try a couple of times and check what she heard.

**She doesn't understand me.** Turn on "Oído en la nube" (needs an ElevenLabs key).

**On Discord she can't see who's there.** Quit Discord completely and open it again from your usual shortcut.

**My friends can't hear her.** Check Discord's input is CABLE Output. If her voice cuts out, turn off Krisp noise suppression.

**My friends can't hear me.** You're missing "Listen to this device" on your mic.

**She's too loud.** Menu → Su volumen.

**I reinstalled Windows or changed PC.** The encrypted data was tied to your old Windows, so she starts fresh. Delete the hidden `.vinculo` file (in her folder, or in `%APPDATA%\CAPRI Desktop` if you used the installer) and add your ElevenLabs key again.

## How she's built

She's an [Electron](https://www.electronjs.org) app in two parts: the main process, which talks to Windows, the games and the voice engines, and a transparent window covering the screen, which is where she lives.

<p align="center">
  <img src="docs/keir/diagrama-partes.png" alt="CAPRI's parts" width="100%">
</p>

| File | What it does |
|---|---|
| `src/main/main.js` | Window, menu, shortcuts and wiring |
| `src/main/speech.js` | Hearing and voice, offline and with ElevenLabs |
| `src/main/lol.js` | League of Legends client |
| `src/main/discord.js`, `discord-call.ps1` | Who's in your Discord call |
| `src/main/desktop.js`, `icons.ps1` | Desktop icons |
| `src/main/vault.js` | Encryption and the tie to your PC |
| `src/renderer/js/talk.js` | "Oye Capri", conversation and interruptions |
| `src/renderer/js/chat.js` | Her personality and what she understands |
| `src/renderer/js/reactions.js` | Scenes and effects |
| `src/renderer/js/apex.js`, `apex-hud.js` | Health and shield in Apex |
| `src/renderer/js/discord.js` | Greetings in the call |
| `src/renderer/js/capri-menu.js` | Right-click menu |
| `src/renderer/js/capri.js` | Her body, movement and where she sits |

It uses [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) for offline hearing and voice, [Ollama](https://ollama.com) as her brain, ElevenLabs for her own voice, Windows UI Automation to read desktop icons and Discord, and the League client's local API.

## To do

- [ ] Discord, part two: hearing the others and answering when they call her.
- [ ] A music player of her own, with her sitting on top.
- [ ] More scenes and reactions.
- [ ] A better AI: voice and reasoning.
- [ ] Bring her to mobile.

## Credits and license

CAPRI is by Keir: the brain, voice, hearing, conversation, personality, memory, security, and everything to do with games and the PC (League of Legends, Apex and Discord).

The visual base and animations come from [capri-desktop](https://github.com/mochiiwuff/capri-desktop) by mochiiwuff: the desktop app Capri lives in, how she's drawn and her original animations. That base also came with a few desktop features, like opening apps, playing music, taking screenshots and finding files.

Capri is a character from *Cyberpunk: Edgerunners* and her artwork belongs to its respective rights holders. This is an unofficial fan project.

### License

PolyForm Noncommercial 1.0.0 (see [`LICENSE`](LICENSE)). You can use, change and share it for free, but:

- Credit is mandatory. If you share CAPRI or any part of it, as is or modified, you must include the license and every line starting with `Required Notice:` in the `LICENSE` file, both Keir's and mochiiwuff's.
- It can't be sold or used to make money (no keys, subscriptions, paid access or paid commissions).

The lines you must keep:

```
Required Notice: Copyright (c) 2026 mochiiwuff (https://github.com/mochiiwuff/capri-desktop)
Required Notice: Copyright (c) 2026 Keir (https://github.com/Keiiir/CAPRI)
Required Notice: CAPRI, creado por Keir: voz, oído, conversación, personalidad, memoria, «Oye Capri», League of Legends, Apex, Discord, reacciones, escritorio, menú, seguridad y lanzador.
```
