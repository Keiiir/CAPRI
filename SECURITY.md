# Seguridad

**[English below](#security-policy)**

CAPRI oye tu micro, ve tu pantalla y sabe cosas de ti, así que la seguridad va primero. Si encuentras un fallo, gracias por avisar.

## Versiones con arreglos

Solo la última versión publicada en [Releases](https://github.com/Keiiir/CAPRI/releases). Si usas una anterior, actualiza antes de avisar: puede que ya esté arreglado.

## Cómo avisar

**No abras un issue público.** Usa el aviso privado de GitHub: pestaña **Security → Report a vulnerability**. Solo lo vemos tú y yo hasta que esté arreglado.

Cuéntame:

- Qué pasa y qué podría hacer alguien con ello.
- Cómo reproducirlo, paso a paso.
- La versión de CAPRI y de Windows.

## Qué puedes esperar

- Te contesto en unos 7 días. Es un proyecto personal, así que puede tardar un poco más en época de exámenes.
- Si se confirma, lo arreglo, saco una versión nueva y publico el aviso cuando ya esté disponible.
- Si quieres, te doy crédito en el aviso y en las notas de la versión.

## Qué entra

- El código de este repositorio: la app, el instalador, el actualizador y los scripts.
- Cómo guarda tus datos: claves, memoria, conversaciones y grabaciones.

No entran los fallos de programas y servicios de terceros (Windows, Ollama, ElevenLabs, Discord, el cliente de League of Legends, los modelos de IA). Esos, mejor a sus autores.

## Cómo está protegida

- **Su cerebro funciona en tu PC** con Ollama, y entonces la conversación y tu pantalla no salen. Si eliges una IA online, van a esa empresa; con clave de ElevenLabs, lo que le dices después de llamarla y lo que contesta, para la voz y el oído. También busca en Wikipedia, YouTube y Roblox los temas o nombres que le pides. El detalle está en el [README](README.md#privacidad-ninguna-corpo-mete-las-narices).
- **Tu clave de Riot** (para las builds del LoL) va cifrada con las demás y solo se manda a la API de Riot, en su cabecera y por HTTPS. De las partidas que lee solo guarda recuentos, sin nombres ni identificadores de jugadores, y respeta los límites de peticiones de Riot.
- **Claves, memoria, conversaciones y recordatorios van cifrados** con tu cuenta de Windows (DPAPI), y quedan vinculados a tu PC.
- **Su ventana va aislada**: sin acceso a Node, en sandbox, con una política de contenido estricta, sin poder ir a otras páginas ni abrir ventanas, y solo con los permisos que usa (micrófono, captura de pantalla para Apex y salida de audio para Discord).
- **No abre puertos en tu PC.** El único servidor local es el de los conectores de la base original, que viene apagado; si se enciende, solo escucha en `127.0.0.1` y rechaza peticiones de páginas web.
- **Lo que descarga se comprueba**: los modelos de voz y oído se verifican con su SHA-256 antes de usarse, y el instalador se publica con su huella.
- **El instalador lo construye GitHub** a partir de este código, con las acciones fijadas a versiones exactas y solo los permisos necesarios.
- **Las actualizaciones nunca se instalan sin preguntarte.** Se descargan de las Releases de este repositorio.

Lo que todavía no tiene: el instalador no está firmado con un certificado de código, así que Windows avisa al instalarlo. Para comprobar que es el auténtico, compara su huella con `SHA256.txt` (lo explica el [manual de instalación](docs/INSTALACION.md)).

---

# Security policy

CAPRI hears your mic, sees your screen and knows things about you, so security comes first. If you find a flaw, thanks for reporting it.

## Supported versions

Only the latest version in [Releases](https://github.com/Keiiir/CAPRI/releases). If you're on an older one, update before reporting: it may already be fixed.

## How to report

**Don't open a public issue.** Use GitHub's private report: **Security → Report a vulnerability**. Only you and I see it until it's fixed.

Tell me:

- What happens and what someone could do with it.
- How to reproduce it, step by step.
- Your CAPRI and Windows versions.

## What to expect

- I'll reply within about 7 days. It's a personal project, so it may take a little longer during exams.
- If it's confirmed, I'll fix it, release a new version and publish the advisory once the fix is out.
- If you'd like, I'll credit you in the advisory and the release notes.

## In scope

- The code in this repository: the app, the installer, the updater and the scripts.
- How it stores your data: keys, memory, conversations and recordings.

Flaws in third-party software and services (Windows, Ollama, ElevenLabs, Discord, the League of Legends client, the AI models) are out of scope. Please report those to their authors.

## How she's protected

- **Her brain runs on your PC** with Ollama, and then the conversation and your screen stay there. If you pick an online AI, they go to that company; with an ElevenLabs key, what you say after calling her and what she answers, for her voice and hearing. She also looks up on Wikipedia, YouTube and Roblox the topics or names you ask for. The details are in the [README](README.en.md#privacy-no-corpo-pokes-around).
- **Your Riot key** (for League builds) is encrypted with the others and only sent to the Riot API, in its header and over HTTPS. From the matches it reads it keeps only counts, with no players' names or ids, and it respects Riot's rate limits.
- **Keys, memory, conversations and reminders are encrypted** with your Windows account (DPAPI) and tied to your PC.
- **Her window is isolated**: no Node access, sandboxed, a strict content policy, unable to navigate elsewhere or open windows, and only the permissions she uses (mic, screen capture for Apex and audio output for Discord).
- **No ports open on your PC.** The only local server belongs to the original base's connectors and is off by default; when on, it listens on `127.0.0.1` only and rejects requests from web pages.
- **Downloads are checked**: the voice and hearing models are verified against their SHA-256 before use, and the installer is published with its fingerprint.
- **The installer is built by GitHub** from this code, with actions pinned to exact versions and only the permissions it needs.
- **Updates never install without asking you.** They come from this repository's Releases.

What it doesn't have yet: the installer isn't signed with a code-signing certificate, so Windows warns when installing it. To check it's genuine, compare its fingerprint with `SHA256.txt` (the [install guide](docs/INSTALL.md) explains how).
