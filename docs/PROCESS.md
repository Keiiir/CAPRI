# How CAPRI was built

[Español](PROCESO.md) · English

This document tells how CAPRI grew from the original base to the current version: what was tried, what broke, why it broke and how it was fixed. The [README](../README.en.md) explains what she does today; this is the road that led there. It will keep growing with every big change.

## Contents

1. [The starting point](#1-the-starting-point)
2. [Making her talk](#2-making-her-talk)
3. [Her voice](#3-her-voice)
4. [Understanding you](#4-understanding-you)
5. [Conversation](#5-conversation)
6. [Her brain and personality](#6-her-brain-and-personality)
7. [League of Legends](#7-league-of-legends)
8. [More expressive](#8-more-expressive)
9. [The desktop](#9-the-desktop)
10. [One launcher](#10-one-launcher)
11. [Apex Legends](#11-apex-legends)
12. ["Oye Capri"](#12-oye-capri)
13. [Security](#13-security)
14. [Her own menu](#14-her-own-menu)
15. [Discord](#15-discord)
16. [Repository, authorship and license](#16-repository-authorship-and-license)
17. [Two brains](#17-two-brains)
18. [Truer to the show](#18-truer-to-the-show)
19. [Installer and updates](#19-installer-and-updates)
20. [What's next](#20-whats-next)
21. [Bug summary](#21-bug-summary)

## 1. The starting point

The base is [capri-desktop](https://github.com/mochiiwuff/capri-desktop) by mochiiwuff: an Electron app with Capri drawn in a transparent window over the desktop, her animations and a few desktop features. That base was built to keep a coding assistant company and comment on what it was doing.

At first I ended up installing another version of Capri that's going around online, but it wasn't what I wanted: I didn't want to install someone else's, I wanted to give mine a voice. So I uninstalled it and started from mochiiwuff's base, in my own folder.

The idea from day one: a companion to talk to by voice in Spanish, expressive, able to interact with the PC and my games, and getting smarter over time.

## 2. Making her talk

The first goal was for her to hear me and answer out loud, all on my PC. That's done with **sherpa-onnx**, an engine for offline speech recognition and speech synthesis.

- First version: press `Ctrl+Alt+Space`, speak, and she transcribes it, answers in her chat and reads it out.
- The models (hearing and voice) download themselves the first time.

**Problems:**

- **sherpa-onnx 2.0 dropped the component the Spanish voices needed.** Pinned to version 1.13.8, which still has it.
- **Inside Electron, her voice crashed with a memory error.** Electron doesn't accept memory allocated outside its engine. Fixed by asking sherpa-onnx to hand over the audio differently.

## 3. Her voice

Her voice changed several times, because it's the first thing you notice.

1. **Piper:** the first one. Worked offline but sounded very robotic.
2. **Kokoro:** more natural, with several voices to pick from. Better, but still not her.
3. **Digital effect:** a second, higher voice underneath and a short echo, so she'd sound like "many minds in one". Interesting, but it didn't fix the main issue.
4. **ElevenLabs:** a voice designed from a description of the character. That's the one she uses now.

**Decisions and problems:**

- No real person's voice was copied. A new voice was designed to fit the character.
- **At first the ElevenLabs voice didn't work even with the right key.** The function making the web requests dropped the headers on the way, and the key with them. Once fixed, it worked first time.
- **Security lesson:** an API key is never pasted into any chat or document, only into Capri's menu. If it leaks, delete it and make a new one.

## 4. Understanding you

One of the hardest parts: getting her to understand what I say.

1. **Parakeet:** the first ear. It guessed the language by itself and sometimes got it wrong: Spanish sentences ended up transcribed as if they were French.
2. **Canary:** with the language fixed to Spanish. In tests it understood better than other offline options of the same size. A fix for her own name was added too, since it came out as "Capi", "Cabri" or "Gapri".
3. **ElevenLabs Scribe:** for what you say once you've called her, much more accurate with a quiet voice, a voice crack or half-finished sentences. The offline ear stays on duty for her name, so nothing leaves the PC while she waits.

She was also taught to work out what you meant when the transcription comes out wrong, instead of answering the misheard word.

**To do:** check on the real PC that cloud hearing is actually being used, since it has only been tested with a simulation.

## 5. Conversation

- **Open mic (`Ctrl+Alt+M`):** you talk, she answers and listens again, no key per sentence. A MIC button was added to her chat too.
- **Interrupting her:** if you talk while she's talking, she stops and listens.
- **Shorter answers:** at first she talked too much and sometimes made no sense. Spoken answers were capped and her way of talking adjusted.
- **Pauses:** she waits a bit longer so a pause to think doesn't cut you off.

## 6. Her brain and personality

At first her brain was **gemma3:12b** on Ollama, running locally (now there are two, see chapter 17).

- **The coding-assistant part removed.** The base commented on what a coding assistant was doing; it was changed into a companion that never mentions any of that.
- **A bug that broke the chat:** while rewriting her personality, a function that built her instructions was deleted by accident and the chat stopped answering. League still worked because it takes a different path, which was a bit misleading. The function was restored from an earlier version.
- **Memory:** every few turns she notes things you tell her about yourself and remembers them in later conversations.
- **Real facts:** for factual questions she can check Wikipedia before answering.
- **Cheeky and teasing:** her personality was rewritten so she teases you, gets smug and never sounds like an assistant.
- **No filler notes:** a note under her chat was removed.

**Next step:** two brains, a light one while gaming and a smarter one when no game is open. See chapter 17.

## 7. League of Legends

Capri connects to the League client through the local connection the client itself opens.

1. **First version:** accept the match, ban and pick by voice, confirming in the client before saying it's done.
2. **The draft failed:** bans didn't apply during the planning phase, and sometimes the client was slow to confirm. Added reading the draft phase, waiting for the client's confirmation and retrying on the right turn.
3. **Failure reasons:** if she can't, she says why (time ran out, already banned, or the client refused).
4. **Speech-to-text mangled the verbs:** "vanea" instead of "banea", "piquea" instead of "pickea". Those forms were accepted.
5. **Names by sound:** "van ea Apopi" ended up as a Poppy ban. Split verbs are glued back and names are compared by how they sound.

## 8. More expressive

Scenes were built by combining her animations, effects and sounds: a lightning bolt when the match is accepted, slices and all her eyes on a ban, her victory pose on a pick, dizziness when something goes wrong, hops when you say something nice, glares when you insult her.

**Problem:** some effects had to follow her head while she moved and stayed stuck where they started. They now get her position every frame instead of a fixed one.

## 9. The desktop

- **Sitting on icons:** the first attempt read the icons through Windows accessibility, but on Windows 11 it returned zero icons. Switched to asking the desktop's icon list directly.
- **A clashing name in the script:** in PowerShell, a variable collided with a parameter of the same name and broke the reading. Renamed.
- **Lost teleports:** if she was busy, a pending jump was dropped. A queue now does it as soon as she's free.
- **The taskbar:** she used to rest sitting on the taskbar, but with auto-hide on she got cut in half. Replaced by a corner on the right or left.

## 10. One launcher

A single shortcut with her icon opens CAPRI without a console window and always with the latest version of the folder.

**Problem:** an attempt to build an installer failed because the command ran from the Windows folder instead of the project's. In the end the shortcut was more practical than an installer.

## 11. Apex Legends

1. **First version:** capture the bottom-left corner of the screen, find the health bar and read health and shield from the bars alone, no numbers. She sits on the HUD and moves if you say you're being shot. While she watches the screen she excludes herself from captures so she never reads herself.
2. **The game wasn't detected:** launched from the EA app, the game's path didn't match. Added detection by the game's process name and the "modo Apex" command.
3. **Pointless warnings:** she kept saying you were being shot and announced the shield colour several times. Readings were smoothed (four matching in a row before trusting them), the shield is read by segments, the colour is announced once and there's a calm period at the start.
4. **What to warn about:** in the end she only warns when health or shield really drop, from gunfire or the storm, with neutral phrases.

## 12. "Oye Capri"

So I could talk to her while playing with a controller, no keyboard.

1. **Stretched phrases:** pauses were first timed with the clock, and with a busy PC phrases got stretched or cut. Switched to counting chunks of audio.
2. **Garbled audio:** the mic was being opened twice at once and the sound came in mixed. The double opening was prevented.
3. **No answer:** it came switched off in the menu and threw away long phrases. Now it's always on, opens a continuous conversation like `Ctrl+Alt+M`, doesn't steal focus from the game, recognises more ways of saying her name and goes back to waiting after a goodbye or half a minute of silence.

## 13. Security

With a stable base, everything she stored and left open was reviewed.

- **Keys in plain text:** the ElevenLabs key sat in an unencrypted settings file. Keys, memory, conversations and reminders are now encrypted with the Windows account.
- **Tied to the PC:** if someone copies her folder to another computer, she won't start. A mode to carry her on a USB stick was tried first, but removed because it didn't fit with this.
- **Recordings:** diagnostic recordings are deleted when that option is off.
- **Closed port:** the base left a local port open for the coding assistant. It's no longer used, so it was closed.
***REMOVED***

Honest conclusion of the review: if the PC already has malware, no program is completely safe. What protects you most is Windows itself.

## 14. Her own menu

Right-click opened the grey Windows menu. She got her own menu in her style, with "Menú principal" (every option in the same box), "Ocultar a Capri" and "Cerrar Capri".

**Problem:** once, the menu got stuck on screen and couldn't be clicked. Windows had made the window click-through again with the menu open, so clicks went straight through it. Now, while the menu is open, the window asks for clicks again every second.

## 15. Discord

The idea: Capri in my calls, knowing who's there and talking through my mic.

1. **Reading who's there:** the first attempt found nothing. Discord only showed seven empty boxes because its accessibility is off. Opening it with a special option shows everything, so Capri adjusts Discord's shortcuts to always open it that way.
2. **Clean names:** the call duration and the channel's activity showed up next to the people. They're filtered out.
3. **Her voice in the call:** through VB-CABLE, a virtual mic. My voice goes into the cable via Windows' "Listen to this device" option, and hers is sent to the same cable.
4. **Muting isn't arriving:** when I muted myself, Capri greeted me as if someone new had joined. She now recognises it and says I muted myself.
5. **Volume:** she was too loud. She now has separate volumes for me and for the call.
6. **One-to-one calls:** they work too, not just server channels.

Along the way: if her brain (Ollama) is asleep when CAPRI opens, she now starts it herself.

## 16. Repository, authorship and license

- Backup in my own GitHub repository.
- A README of its own, in Spanish and English, with screenshots and diagrams.
- The license keeps mochiiwuff's required notice and adds mine: anyone using CAPRI must credit both and can't make money from it.
- The repository and its history contain no personal data or other people's names.

## 17. Two brains

With gemma3:12b loaded and Apex open, it didn't all fit on the graphics card and the game lost FPS. So Capri now has two brains and switches between them on her own.

1. **Measuring the card:** a script of my own measured how much memory Apex and League use in a match. Apex takes about 4 GB and leaves about 3.5–4 GB free; League uses about 3 GB.
2. **Testing brains:** another script asks several models the same six questions in Spanish (teasing, small talk, good news, a maths problem, an explanation and a down day) and measures how fast they start, how fast they write and how much they take up.

| Model | Speed | Spanish | Maths | Verdict |
|---|---|---|---|---|
| gemma4:12b | 99 | Most natural | Right | For chatting |
| qwen3.5:9b | 93 | Good, but rambles | Right | Second choice |
| gemma4:e4b | 145 | Good and short | Wrong | For gaming |
| qwen3.5:4b | 140 | Broken | Wrong | Dropped |
| gemma3:12b | 72 | Good | Right | Retired: slow and heavy |

3. **Switching on her own:** when a game is in front, she takes the big brain (about 7 GB) off the card and loads the light one (about 3 GB). After you leave the game she waits 5 minutes, so a peek at Discord mid-match doesn't count, and goes back to the big one.
4. **No thinking out loud:** Gemma 4 reasons in writing before answering and took ages. Now it answers straight away.

In the menu, under AI model, you can turn the switch off or pick another gaming brain.

## 18. Truer to the show

Everything out there about Capri in Edgerunners 2 (reviews, transcripts, her English voice actress) was gathered so she feels like the one in the show and nothing like an assistant.

- **Capricious, like her name (Capricorn):** mischievous, childish, bored fast and changing mood in a second. She laughs at chaos, snaps "shut up!" and sulks if you ignore her.
- **A friend, not an assistant:** ask her what she is and she answers as a construct, a ghost on a chip made of many minds.
- **Swears freely** when it fits.
- **Teasing nicknames**, like the "Blue" she gives D. Sweet ones are still out.

## 19. Installer and updates

So anyone can use CAPRI without knowing how to code, she now installs like a normal app and updates herself.

1. **The installer.** Built with electron-builder, which already came with the project. It shows the license to accept (so the credits appear on install), lets you pick a folder, needs no administrator rights and creates the shortcuts and the uninstaller.
2. **Built by GitHub, not my PC.** Every time I publish a release, GitHub Actions builds the installer from the repository's code and uploads it to that release with its SHA-256 fingerprint. Anyone can check the file is the one built from the code, and nothing from my PC can slip in. Before calling it good I checked what goes inside: only the code, images and sounds.
3. **Unsigned, on purpose.** Signing the installer would remove Windows' blue warning, but it requires verifying a real identity and the certificate would show it to everyone who installs. The guide explains what to do about the warning and how to check the fingerprint.
4. **Fixes for the installed version.** The tie to the PC was saved inside the app package, which can't be written to; it now lives with her settings and survives updates. Her first-start helper offered old models; it now offers gemma4:12b and, when done, also downloads gemma4:e4b for gaming.
5. **Updates.** With electron-updater, the installed version checks the Releases when it opens and every 6 hours. If there's a new version, Capri says so in her own way with two buttons (Update or Later). It downloads only what changed, with a progress bar, and goes in when you restart her or the next time she closes. It never updates without asking, and can be turned off in her menu. It only asks GitHub; nothing about the user is sent.
6. **Install guide** in both languages, for someone who just found the repository: what you need, download, install, her brain, ElevenLabs, Discord, games, checking, updating and uninstalling.
7. **Clean dependencies.** GitHub flagged a flaw in a library used only by the build tools. It didn't affect Capri, but its fixed version was forced and there are no warnings now.

## 20. What's next

- More personality: richer vocabulary, more style and more conversation memory.
- Discord, part two: hearing the others and answering them.
- A music player of her own.
- Minecraft.

## 21. Bug summary

| Bug | Cause | Fix |
|---|---|---|
| Spanish voices didn't load | sherpa-onnx 2.0 dropped a component | Pin version 1.13.8 |
| Her voice crashed inside Electron | Electron rejects memory allocated outside its engine | Hand over the audio differently |
| Spanish transcribed as French | The ear guessed the language | Canary with the language fixed |
| The ElevenLabs voice was silent | The key got lost in the request | Pass the headers through properly |
| The chat stopped answering | A function was deleted while rewriting her personality | Restore it from an earlier version |
| Bans failed in draft | It tried during the planning phase | Read the phase, wait for confirmation, retry |
| Couldn't see the icons | Windows 11 accessibility returned zero | Ask the icon list directly |
| Cut in half | Auto-hide taskbar | Rest in a corner |
| Apex not detected | Different path from the EA app | Detect by the game's process |
| False Apex warnings | Single readings and repeated colour | Smooth, read by segments, warn only on real drops |
| "Oye Capri" cut badly | Pauses timed by the clock | Count chunks of audio |
| Garbled audio | The mic opened twice | Prevent the double opening |
| Stuck menu | Windows made the window click-through | Ask for clicks every second |
| Discord showed nothing | Accessibility off in Discord | Open Discord with the special option |
| Greeted me when I muted | Muting changed my name in the list | Recognise muting separately |
| Apex lost FPS with Capri open | Her brain and the game didn't fit on the card together | Two brains, switching on their own |
| Gemma 4 took ages to answer | It thought in writing before replying | Ask it to answer straight away |
| The tie to the PC wasn't saved in the installed version | It was written inside the app package | Save it with her settings |
| A GitHub script didn't create an issue | PowerShell 5 breaks double quotes when passing them to another program | Use «» quotes in the title |
| Security warning in the dependencies | An old library in the build tools | Force its fixed version |
