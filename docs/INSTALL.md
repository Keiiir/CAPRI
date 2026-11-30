<p align="center">
  <img src="keir/banner-en.jpg" alt="CAPRI" width="100%">
</p>

# Install guide

Every step to get CAPRI working on your PC from scratch, from the download to your first match, and how she stays up to date. No coding or command line needed. Anything marked optional can be skipped: Capri works without it, just with her offline voice and hearing.

**[Español](INSTALACION.md)** · **[Back to the README](../README.en.md)**

<p align="center">
  <img src="keir/install-steps.png" alt="Download, install, her brain, talk and update" width="100%">
</p>

## New to CAPRI?

CAPRI is a companion who lives on your desktop: you call her by name, she answers with her voice and plays with you. By the end of this guide she'll be installed like any other app, with her icon on your desktop, and she'll update herself when a new version comes out.

Allow about 30 minutes, mostly waiting for downloads.

Four words you'll see here:

| Word | What it is |
|---|---|
| **Releases** | The part of this repository where each CAPRI version is published with its installer. It's in the right-hand column of the main page. |
| **Ollama** | A free program that runs her brain on your PC, without sending anything to the internet. She installs it for you. |
| **Model** | The brain itself: a big file Ollama loads onto your graphics card. CAPRI uses two. |
| **ElevenLabs** | An optional online service that gives her a more natural voice and helps her understand you better. |

## Contents

1. [What you need](#1-what-you-need)
2. [Download](#2-download)
3. [Install](#3-install)
4. [First start: her brain](#4-first-start-her-brain)
5. [Talking to her](#5-talking-to-her)
6. [ElevenLabs voice and hearing (optional)](#6-elevenlabs-voice-and-hearing-optional)
7. [Discord (optional)](#7-discord-optional)
8. [Games](#8-games)
9. [Checking everything works](#9-checking-everything-works)
10. [Updating](#10-updating)
11. [Uninstalling](#11-uninstalling)
12. [Troubleshooting](#12-troubleshooting)

## 1. What you need

| | Minimum | Recommended |
|---|---|---|
| System | 64-bit Windows 10 or 11 | Windows 11 |
| Graphics card | Any (slow without one) | NVIDIA with 8 GB or more |
| RAM | 8 GB | 16 GB |
| Free disk | 10 GB | 20 GB |
| Other | A mic, and internet the first time | Headphones, so she doesn't hear herself |

Most of the space is her brain: the two models she uses take about 14 GB. Her offline hearing and voice, about 1 GB.

## 2. Download

1. Go to [Releases](https://github.com/Keiiir/CAPRI/releases) and open the latest version.
2. Scroll down to **Assets** and download `CAPRI-Setup-x.y.z.exe` (`x.y.z` is the version number, for example `1.1.0`).

**Checking the download (optional).** The installer is built by GitHub from the repository's code, and next to it is `SHA256.txt` with its fingerprint. In PowerShell, in your downloads folder:

```
Get-FileHash .\CAPRI-Setup-x.y.z.exe
```

If the number matches the one in `SHA256.txt`, the file is exactly the one GitHub built.

## 3. Install

1. Open `CAPRI-Setup-x.y.z.exe`.
2. Windows may show **"Windows protected your PC"**. That's because the installer isn't signed with a paid certificate, not because anything is wrong with it. Click **More info → Run anyway**.
3. Read and accept the license. In short: it's free, you must credit Keir and mochiiwuff, and you can't make money with it.
4. Pick a folder (the default is fine) and click **Install**. No administrator rights needed.
5. She opens when it's done. There's a shortcut on the desktop and in the Start menu.

## 4. First start: her brain

Capri thinks on your PC with [Ollama](https://ollama.com). The first time, she walks you through it with buttons, no typing:

1. When she asks where to think, pick **On my PC**.
2. If you don't have Ollama, click **Install** and she installs it with Windows' package manager. If your Windows doesn't have it, she opens Ollama's website: download it, install it and open Capri again.
3. Pick her brain:
   - **gemma4:12b**, if you have a graphics card with 8 GB or more. She then also downloads **gemma4:e4b**, the light one she uses while you play.
   - **gemma4:e4b** alone, if your PC is tighter.
4. Wait for the download. It's about 14 GB for both, with a progress bar. You can keep using your PC meanwhile.
5. The first time you talk to her, she also downloads her offline hearing and voice (about 1 GB).

From then on, if Ollama is asleep when you open her, she wakes it up.

**If you'd rather do it by hand**, install Ollama from its website and in PowerShell:

```
ollama pull gemma4:12b
ollama pull gemma4:e4b
```

## 5. Talking to her

- Say **"Oye Capri"** (or "Hey Capri"), wait for the beep and talk. It's a normal conversation until you say goodbye, press `Ctrl+Alt+M` or stay quiet for half a minute.
- Or press `Ctrl+Alt+Space`, say one sentence and press again (or just stop talking).
- `Ctrl+Alt+C` hides her or brings her back.
- Right-click her for her menu.

Everything she hears while waiting for her name is processed on your PC. Nothing leaves it until you call her.

## 6. ElevenLabs voice and hearing (optional)

Without it she speaks with offline voices (Kokoro or Piper) and understands you with offline hearing. With ElevenLabs her voice is more natural and expressive, and she understands you better.

1. Create an account at [ElevenLabs](https://elevenlabs.io).
2. Pick or design a voice and copy its **ID**.
3. Create an **API key** in your ElevenLabs profile.
4. In Capri's menu: **Her voice → Set up ElevenLabs**. Paste the key and the ID when she asks.
5. Under **Her voice**, pick **Expressive (v3)**: she laughs and teases. **Fast (Flash)** costs less and answers sooner.
6. Turn on **Cloud ears** so she understands you better.

The key is stored encrypted with your Windows account. Don't paste it anywhere else; if it leaks, delete it in ElevenLabs and create another.

What leaves your PC with ElevenLabs: what you say once you've called her (to understand it) and what she answers (to voice it). Nothing else.

## 7. Discord (optional)

Capri can join your calls, greet people and talk through your mic. She needs [VB-CABLE](https://vb-audio.com/Cable/), a free virtual mic.

1. Download VB-CABLE, unzip it, run the installer **as administrator** and restart your PC.
2. In **Settings → System → Sound**, check your headphones and mic are still the defaults.
3. Press `Win+R`, type `mmsys.cpl` and press Enter. Under **Recording**, open your mic → **Listen** tab → tick **Listen to this device** → choose **CABLE Input** → OK.
4. In Discord, **User Settings → Voice & Video → Input Device: CABLE Output**.
5. In Capri's menu, turn on **Discord: Capri in your calls**.
6. Quit Discord completely (icon by the clock → Quit) and open it again. Capri adjusts its shortcuts so she can see who's in the call.
7. Under **Her volume** you can set separately how loud she is for you and for the others.

Let your friends know she's in the call.

## 8. Games

**League of Legends.** With the client open you can ask her to "accept the match", "ban Leona" or "pick Lulu". She only does what you ask; she never plays for you.

**League builds (optional).** For her to put in runes, spells and items when you lock in a champion, and show you the build, she needs your Riot API key:

1. Sign in at [developer.riotgames.com](https://developer.riotgames.com) with your Riot account.
2. Your dashboard shows a **Development API Key** (it starts with `RGAPI-`). Copy it. It expires every 24 hours; for one that doesn't, register a **Personal API Key** product and wait for Riot to approve it.
3. In Capri's menu: **League of Legends → Riot key…** and paste it. She checks it with Riot and keeps it encrypted on your PC.
4. She starts collecting Diamond+ matches in EUW. The first builds take a while; **League of Legends** in her menu shows how many matches she has.

While you play, she stops collecting. Don't paste the key anywhere else: if it leaks, generate a new one on Riot's site.

**Apex Legends.** Nothing to set up either. She turns on by herself when she detects the game (if she misses it, say "modo Apex") and watches your health and shield corner to react to what happens.

**Her brain mid-match.** When a game is in front she switches by herself to gemma4:e4b, which takes less of the graphics card, so the game doesn't lose FPS. Five minutes after you leave, she goes back to the big one. You can turn this off or change it in **AI model → Lighter brain while gaming**.

## 9. Checking everything works

- **She answers:** say "Oye Capri, what's up?".
- **Her brain:** with a game open, `ollama ps` in PowerShell should show only `gemma4:e4b`. With no game, `gemma4:12b`.
- **Discord:** join a call; she should greet whoever's there.

## 10. Updating

Capri checks for a new version by herself when she opens and every few hours. When there is one, she tells you with two buttons:

1. **Update**: downloads the new version with a progress bar.
2. When it's done, **Restart now** installs it and opens her again. With **When I close**, it goes in the next time you close her.

She never updates without asking, and keeps your settings, your keys and what she knows about you.

Her menu also has **Check for updates**, which shows your version, and **Tell me about new versions**, in case you'd rather turn the notice off. To check, she looks at the GitHub Releases; nothing about you is sent.

You can also update by hand: download the new version's installer and open it, it installs on top.

## 11. Uninstalling

1. **Settings → Apps → CAPRI → Uninstall.**
2. Her settings and what she knows about you stay, in case you install her again. To remove everything, also delete the `%APPDATA%\CAPRI Desktop` folder.
3. Her brains belong to Ollama. To get the space back: `ollama rm gemma4:12b` and `ollama rm gemma4:e4b`, or uninstall Ollama.

## 12. Troubleshooting

**Your antivirus flags the installer.** It sometimes happens with unsigned installers. Compare the fingerprint with `SHA256.txt` (step 2): if it matches, it's GitHub's.

**She says she needs an AI, or that Ollama is asleep.** Click "On my PC" in the notice, or open Ollama from the Start menu.

**The first answer takes a while.** She's loading her brain onto the graphics card; the next ones are quick.

**She doesn't answer "Oye Capri".** Check **Listen for "Hey Capri"** is on in her menu, wait a few seconds after opening her, and use headphones.

**She doesn't understand me well.** Turn on **Cloud ears** (needs ElevenLabs).

**She says this copy belongs to another PC.** Capri is tied to the PC where she's first opened. If you've reinstalled Windows or changed PCs, delete the hidden `.vinculo` file in `%APPDATA%\CAPRI Desktop` and add your ElevenLabs key again.

**Discord.** See the [README's troubleshooting](../README.en.md#troubleshooting).
