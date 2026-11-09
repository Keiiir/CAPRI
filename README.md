# CAPRI

**Una compañera de escritorio que te oye, te habla, juega contigo y vive en tu PC.**

Creada por **Keir**. Copyright (c) 2026 Keir.

CAPRI vive en tu escritorio: se pasea por las ventanas, se sienta en tus iconos y reacciona a lo que haces. Pero sobre todo es alguien con quien hablar. Le hablas en voz alta, te contesta con su propia voz, se ríe de tus jugadas y se mete en tus partidas y en tus llamadas.

---

## Qué hace

### Hablar con ella
- **"Oye Capri"**: siempre escuchando su nombre. La llamas y empieza una conversación por voz, sin tocar el teclado (perfecto si juegas con mando).
- **Conversación seguida**: hablas, te contesta, vuelve a escucharte. Puedes cortarla mientras habla.
- **Su propia voz**, diseñada en ElevenLabs.
- **Te entiende aunque hables raro**: voz baja, gallos, frases a medias o correcciones. Si el dictado sale mal, entiende lo que querías decir.
- **Personalidad propia**: pícara, burlona y de tu lado. Nada de respuestas de asistente.
- **Memoria**: se acuerda de lo que le cuentas.
- Atajos: `Ctrl+Alt+Space` (hablarle), `Ctrl+Alt+M` (micro abierto), `Ctrl+Alt+C` (ocultarla).

### League of Legends
- *"Oye Capri, acepta la partida, banea a Poppy y pickea a Lulu."* Y lo hace, en tu cliente.
- Entiende los nombres aunque el dictado los escriba mal ("van ea Apopi" → banea a Poppy).
- Reacciona a cada momento del draft: rayos al aceptar, cortes al banear, victoria al fijar.

### Apex Legends
- Lee tu vida y tu escudo en pantalla y te avisa **solo cuando de verdad te bajan**, sea por disparos o por la tormenta.
- Se sienta encima de tu HUD y se aparta cuando hace falta.

### Discord
- Sabe **quién está en tu llamada** y saluda a cada uno por su nombre al entrar ("¡Ey, Kiwi! ¿Qué tal te encuentras? Soy Capri").
- Su voz entra en la llamada junto a la tuya (con VB-CABLE).
- Te avisa cuando te silencias. Su volumen se ajusta por separado para ti y para la llamada.

### Tu escritorio
- Se sienta en los iconos del escritorio, en las ventanas y en su rincón.
- Su propio menú al hacer clic derecho, con su estilo.
- Reacciones y animaciones según lo que pasa y lo que le dices.

### Tu privacidad
- **Lo privado va cifrado** con tu cuenta de Windows: tus claves, lo que sabe de ti, tus conversaciones y tus recordatorios. Copiado a otro PC no se puede leer.
- **Atada a tu PC**: una copia de su carpeta llevada a otro ordenador no arranca.
- **Su nombre se escucha solo en tu PC**: mientras espera "Oye Capri", nada sale de tu equipo.
- **Nada se guarda sin avisar**: ni grabaciones de tu voz, ni capturas de pantalla.

---

## Instalación (Windows)

Necesitas [Node.js](https://nodejs.org) y [Ollama](https://ollama.com) (su cerebro en tu PC).

1. Descarga este proyecto en una carpeta (por ejemplo `C:\CAPRI`).
2. Abre PowerShell en esa carpeta y ejecuta:
   ```
   npm install
   ```
3. Crea su acceso directo, con su icono y sin ventana de consola:
   ```
   powershell -NoProfile -ExecutionPolicy Bypass -File crear-acceso-directo.ps1
   ```
4. Ábrela desde el icono del escritorio. La primera vez te ayuda a preparar su cerebro y su voz.

**Opcional:**
- **Su voz y su oído en la nube**: una clave de [ElevenLabs](https://elevenlabs.io), que se pone desde su menú (*Su voz → Configurar ElevenLabs*). Nunca la pegues en ningún chat.
- **Discord**: instala [VB-CABLE](https://vb-audio.com/Cable/) y activa *Discord: Capri en tus llamadas* en su menú.

---

## Créditos

- **CAPRI es de Keir**: el cerebro, la voz, el oído, la conversación, la personalidad, la memoria, la seguridad y toda la interacción con el PC y los juegos (League of Legends, Apex, Discord).
- **Base visual y animaciones**: [capri-desktop](https://github.com/mochiiwuff/capri-desktop), de mochiiwuff, usado bajo la licencia PolyForm Noncommercial 1.0.0. Ver [`LICENSE`](LICENSE) y [`CREDITOS.md`](CREDITOS.md).
- **El personaje**: Capri es un personaje de *Cyberpunk: Edgerunners*. Su arte pertenece a sus respectivos titulares de derechos. Este es un proyecto de fan, no oficial.
- **Motores**: [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) para la voz y el oído en tu PC, [Ollama](https://ollama.com) para su cerebro y [Electron](https://www.electronjs.org).

**Uso no comercial**, como exige la licencia.
