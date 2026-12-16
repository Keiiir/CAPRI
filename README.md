<p align="center">
  <img src="docs/keir/banner.jpg" alt="CAPRI" width="100%">
</p>

<p align="center">
  Una compañera de escritorio que te oye, te habla, juega contigo y vive en tu PC.<br>
  Hecha por Keir, para los chooms.
</p>

<p align="center">
  <a href="docs/INSTALACION.md"><img src="docs/keir/boton-manual.png" alt="Manual de instalación" height="58"></a>
  <a href="https://github.com/Keiiir/CAPRI/releases/latest"><img src="docs/keir/boton-descargar.png" alt="Descargar" height="58"></a>
  <a href="docs/PROCESO.md"><img src="docs/keir/boton-proceso.png" alt="El proceso" height="58"></a>
  <a href="README.en.md"><img src="docs/keir/boton-english.png" alt="English" height="58"></a>
</p>

> **En desarrollo.** Capri funciona, pero sigo trabajando en ella: hay cosas a medias y el instalador de la próxima versión todavía no está publicado. Lo que falta está en [Pendiente](#pendiente).

<p align="center">
  <img src="docs/keir/vistazo.png" alt="Voz, League of Legends, Apex, Discord, dos cerebros y privacidad" width="100%">
</p>

---

## Un proyecto personal

CAPRI es un proyecto personal: lo hago para aprender y para pasármelo bien mientras creo a mi Capri. Ninguna corpo detrás, solo un choom con su PC.

Por eso, una cosa a tener en cuenta: su voz y su razonamiento no están al nivel de otras Capris. Soy estudiante de ciberseguridad (netrunner en prácticas, digamos) y, en algo que escucha tu micro, ve tu pantalla y sabe cosas de ti, lo que más me importa es la seguridad y la privacidad. Así que su cerebro funciona en local, en tu propio PC, sin depender de la nube. La excepción, de momento, son la voz y el oído de ElevenLabs, que son opcionales y que tengo pendiente de revisar.

## Por qué otra Capri

Sé que hacer una Capri no es nada nuevo; últimamente hay muchas rondando por la Red. Pero quería hacer la mía, a mi manera y con mi estilo. Me he apoyado en el trabajo de gente como mochiiwuff, que hizo la base visual y las animaciones, y a partir de ahí he ido construyendo mi Capri: que hable, que me entienda, que juegue conmigo y que tenga su propia personalidad. Ha sido un proceso en el que he aprendido muchísimo, y sigo aprendiendo con cada cosa que le añado.

Todo ese camino, con lo que se ha probado, lo que ha fallado y cómo se ha arreglado, está en **[El proceso de CAPRI](docs/PROCESO.md)**.

---

CAPRI vive en tu escritorio. Se pasea por encima de las ventanas, se sienta en los iconos, se esconde en su rincón cuando no la necesitas y reacciona a lo que haces. Pero la idea de este proyecto es que sea alguien con quien hablar: la llamas por su nombre, te contesta con su voz, se ríe de tus jugadas, te acepta la partida del LoL, te avisa cuando te bajan la vida en Apex y saluda a tus chooms en Discord.

No es un asistente. No te va a preguntar en qué te puede ayudar. Es la Capri de la serie: caprichosa, traviesa, un poco chulita y de tu lado. Y si haces el gonk, te lo va a decir.

<p align="center">
  <img src="docs/keir/idle.png" alt="Capri en el escritorio" width="380">
  <img src="docs/keir/chat.png" alt="Capri contestando por voz" width="380">
</p>

## Contenido

| Con ella | Juegos y PC | Para instalar y saber más |
|---|---|---|
| [Hablar con ella](#hablar-con-ella) | [League of Legends](#league-of-legends) | [Instalación](#instalación-tu-capri-en-dos-clics) |
| [Qué le puedes decir](#qué-le-puedes-decir) | [Apex Legends](#apex-legends) | [Si algo falla](#si-algo-falla) |
| [Su menú](#su-menú) | [Discord](#discord) | [Cómo está hecha](#cómo-está-hecha-su-chrome-por-dentro) |
| [Privacidad](#privacidad-ninguna-corpo-mete-las-narices) | [En el escritorio](#en-el-escritorio) | [Pendiente](#pendiente) · [Créditos y licencia](#créditos-y-licencia) |

## Hablar con ella

### "Oye Capri"

Desde que la abres está esperando a que digas su nombre, así que no hace falta tocar el teclado. Va muy bien si juegas con mando.

Le dices "Oye Capri", suena un pitido y a partir de ahí es una conversación normal: hablas, te contesta y vuelve a escucharte. Si quieres, se lo puedes pedir todo de golpe ("Oye Capri, acepta la partida y banea a Leona").

Entiende su nombre de varias formas ("Oye Capri", "Hey Capri", "Ok Capri" o solo "Capri"), aunque el dictado lo escriba como "Kapri" o "Cabri". La conversación se acaba cuando le dices "adiós", "ya está" o "gracias, Capri", cuando pulsas `Ctrl+Alt+M` o cuando te quedas callado medio minuto. Luego vuelve a esperar su nombre.

Abrir la conversación por voz no le quita el foco al juego, así que Apex o el LoL siguen delante.

Mientras espera su nombre, todo se procesa en tu PC. No sale nada hasta que la llamas.

<p align="center">
  <img src="docs/keir/diagrama-voz.png" alt="Cómo va una conversación" width="100%">
</p>

### Cómo te oye

Tiene dos formas de entenderte:

- **ElevenLabs Scribe**, en la nube. Es la que usa para lo que le dices si tienes clave de ElevenLabs, porque es la más precisa: aguanta que hables bajo, que te salga un gallo o que te corrijas a mitad de frase.
- **Canary**, en tu PC. La usa siempre para escuchar su nombre, y para todo lo demás si no tienes clave o te quedas sin internet.

Si el dictado sale raro, intenta entender lo que querías decir en vez de quedarse con la palabra mal escrita. Y puedes hacer pausas para pensar sin que te corte.

### Su voz

Tiene voz propia, diseñada en ElevenLabs. También trae voces que funcionan sin internet (Kokoro y Piper) por si un día no hay conexión. Mientras habla se mueve al ritmo de lo que dice, y si empiezas a hablar por encima de ella se calla y te escucha.

### Su forma de ser

Es la Capri de la serie: caprichosa, traviesa, se aburre rápido y cambia de humor en un segundo. No es una asistente, es una amiga que vive en tu PC. Se mete contigo porque le caes bien: se ríe de tus jugadas y de tus excusas, se pone chula cuando acierta, se hace la inocente cuando no y suelta algún taco cuando pega. Si te llama gonk, probablemente te lo has ganado. Contesta corto, como alguien que habla en voz alta. Cuando la cosa va en serio (estás de bajón, o es algo de seguridad) deja las bromas y te habla claro.

También va apuntando cosas que le cuentas sobre ti y se acuerda en otras conversaciones. Eso se guarda cifrado.

### Sus dos cerebros, cero eddies en la nube

Piensa en tu PC con Ollama, y tiene dos cerebros:

- **Para charlar, gemma4:12b**, el que mejor habla español de los que probé.
- **Para jugar, gemma4:e4b**, más ligero, para que el juego no pierda FPS.

Todo en tu chrome, sin gastar ni un eddie en la nube.

Cuando pones un juego delante cambia sola al ligero, y al salir (5 minutos después) vuelve al grande. Se puede apagar o cambiar desde el menú, en Modelo de IA. En el [proceso](docs/PROCESO.md#17-dos-cerebros) está la prueba completa.

### Atajos

| Atajo | Qué hace |
|---|---|
| `Ctrl+Alt+Space` | Le dices una frase. Pulsa otra vez para enviar, o simplemente cállate. |
| `Ctrl+Alt+M` | Micro abierto, conversación seguida hasta que lo vuelvas a pulsar. |
| `Ctrl+Alt+C` | Ocultarla o sacarla. |

## League of Legends

CAPRI habla con el cliente de LoL a través de la conexión local que abre el propio cliente. No toca el juego ni lee la memoria: hace lo mismo que harías tú con el ratón. Nada de hacks, choom.

Le puedes decir cosas como:

- "Acepta la partida": la acepta en cuanto salte.
- "Banea a Poppy": la banea cuando os toque banear.
- "Pickea a Lulu": la deja marcada y la fija en tu turno.
- "Acepta la partida, banea a Leona y pickea a Lulu": todo seguido.
- "Cancela": deja de tocar tu partida.

El dictado a veces escribe los nombres fatal, así que los compara por cómo suenan. "van ea Apopi" lo entiende como banear a Poppy, "pi quea a Lulú" como pickear a Lulu, "Bex" es Vex, "Sigs" es Ziggs y "Caile" es Kayle.

Sabe en qué fase del draft estás. Si le pides banear durante la planificación espera a que de verdad toque, comprueba que el cliente le ha hecho caso y, si no, lo vuelve a intentar. Si al final no puede, te dice por qué: se acabó el tiempo, alguien ya lo había baneado o el cliente no la dejó.

Y cada momento tiene su escena:

<p align="center">
  <img src="docs/keir/lol-accept.png" alt="Partida aceptada" width="260">
  <img src="docs/keir/lol-ban.png" alt="Baneo" width="260">
  <img src="docs/keir/lol-pick.png" alt="Pick fijado" width="260">
</p>
<p align="center"><sub>Partida aceptada · Baneo · Pick fijado</sub></p>

### Builds, como OP.GG

Cuando fijas un campeón, Capri te pone sola su página de runas y los dos hechizos (el Destello se queda en la tecla donde lo tengas) y te crea un set de objetos para la tienda. A la vez te enseña la build en un panel: hechizos, objetos iniciales, botas, objeto de apoyo, objetos clave, objeto 4 y 5, runas, orden de habilidades y cómo le va contra tu rival de línea, con su porcentaje de victoria (WR) y de uso (PR).

<p align="center">
  <img src="docs/keir/lol-build.png" alt="Build de Seraphine en el panel de Capri" width="560">
</p>
<p align="center"><sub>El panel, con datos de prueba</sub></p>

Los números son suyos: con tu clave de la API de Riot va leyendo partidas clasificatorias de Diamante para arriba en EUW, del parche actual, y las cuenta por campeón y rol, igual que hacen OP.GG o u.gg. Al principio de cada parche, mientras no tiene bastantes partidas, usa las del anterior. Mientras juegas deja de recoger.

También le puedes preguntar: "enséñame la build de Lulu", "¿cómo juego contra Nautilus?" o, ya en partida, "¿qué me compro si su Zed va 7/0?". En la selección sabe quién está en cada equipo, y en partida, el nivel, la KDA y los objetos de cada uno; contesta con sus números y te dice cuándo algo es solo intuición suya.

Todo esto se hace antes de la partida o como consejo, que es lo que permite Riot: no juega ni compra por ti. Se puede apagar en su menú, en League of Legends. Para conseguir la clave, mira el [manual de instalación](docs/INSTALACION.md#8-juegos).

## Apex Legends

Cuando juegas a Apex mira la esquina de abajo a la izquierda, donde están la vida y el escudo.

Solo mira las barras, sin leer números ni texto, así que da igual la resolución o el tamaño del HUD. Te avisa únicamente cuando de verdad te bajan la vida o el escudo, sea por disparos o por la tormenta, y antes de avisar espera a que la lectura sea estable para no saltar por un destello. También te dice cuando estás muy bajo, cuando te has curado del todo y cuando mejoras de escudo (blanco, azul, morado, dorado o rojo). La idea es que no acabes flatlined sin enterarte.

Se sienta encima del HUD. Si le dices "me disparan" o "apártate", se quita un rato. Mientras está mirando la pantalla se oculta de las capturas para no leerse a sí misma.

<p align="center">
  <img src="docs/keir/apex.png" alt="Capri en Apex" width="380">
</p>

Se activa sola al detectar Apex, también si lo abres desde la app de EA. Si no lo pilla, dile "modo Apex".

## Discord

CAPRI puede estar en tus llamadas de Discord, hablando por tu micro.

Lee la ventana de Discord para saber quién está en la llamada (solo esa lista, nunca los mensajes). Al entrar saluda a todos por su nombre ("¡Ey, NeonRat, Glitchy22 y Byte! Soy Capri. ¿Qué tal estáis?") y, si llega alguien después, lo saluda solo a él. A veces se despide de quien se va, y cuando te silencias dice "Keir, silenciado". Funciona tanto en canales de servidor como en llamadas con una persona.

Además sabe quién está escuchando, así que le puedes pedir cosas como "Oye Capri, saluda a Rook".

<p align="center">
  <img src="docs/keir/discord.png" alt="Capri en Discord" width="420">
</p>

Su voz llega a la llamada con VB-CABLE, un micro virtual gratuito. Tu voz y la suya se juntan antes de entrar en Discord:

<p align="center">
  <img src="docs/keir/diagrama-discord.png" alt="Cómo llega su voz a Discord" width="100%">
</p>

En el menú, en "Su volumen", puedes ajustar por separado cómo la oyes tú y cómo la oyen en la llamada (por defecto al 60 %).

Si lo usas, avisa a tus chooms de que está en la llamada.

## En el escritorio

Anda por el escritorio, se teletransporta, se asoma por los bordes y se sienta encima de las ventanas y de los iconos. Le puedes pedir que se siente en uno concreto ("siéntate en la papelera"). Tiene un rincón, a la derecha o a la izquierda, para quedarse sin taparte nada.

Reacciona a lo que le dices: si le dices algo bonito da un salto, si la insultas te mira mal, si pierdes la partida se marea contigo. Se duerme si no le haces caso y se despierta al pasar el ratón por encima. También la puedes coger y lanzar.

## Su menú

Al hacer clic derecho sobre ella sale su propio menú:

<p align="center">
  <img src="docs/keir/menu.png" alt="Menú del clic derecho" width="360">
  <img src="docs/keir/menu-main.png" alt="Menú principal" width="360">
</p>

"Menú principal" abre todas las opciones dentro de la misma caja (los submenús se abren con › y se vuelve con Atrás). "Ocultar a Capri" la esconde hasta que pulses `Ctrl+Alt+C`, y "Cerrar Capri" la cierra.

Desde el menú principal se elige su voz, su volumen, su cerebro, si escucha "Oye Capri", si usa el oído en la nube, si entra en tus llamadas de Discord, los recordatorios y algunos detalles para personalizarla.

## Privacidad: ninguna corpo mete las narices

Ve tu pantalla, oye tu micro y sabe cosas de ti, así que está hecha para que nada de eso acabe en manos de ninguna corpo.

| Qué | Cómo se guarda |
|---|---|
| Claves (ElevenLabs y otras) | Cifradas |
| Lo que sabe de ti | Cifrado |
| Conversaciones | Cifradas |
| Recordatorios | Cifrados |
| Ajustes normales | Texto normal |
| Capturas de pantalla, ventanas, iconos, lo que ve en Apex | No se guardan, solo están en memoria |
| Grabaciones de tu voz | Solo si activas "Guardar grabaciones", y se borran al quitarlo |

Lo cifrado va con tu cuenta de Windows, así que solo se puede abrir con tu usuario en tu PC. Además, si alguien copia su carpeta a otro ordenador, no arranca. No abre puertos hacia fuera: el único servidor local (el de los conectores de la base original) viene apagado y, si lo enciendes, solo escucha en tu propio PC. Su ventana va aislada del sistema.

Para saber si hay versión nueva, la versión instalada consulta las Releases de GitHub al abrirse y cada pocas horas. No envía nada tuyo y se puede apagar en su menú.

Si pones tu clave de Riot, las estadísticas del LoL se piden a la API de Riot con ella. De esas partidas solo guarda recuentos (campeones, objetos, runas), nunca nombres ni identificadores de jugadores.

Qué sale de tu PC, y cuándo:

- **Con su cerebro en tu PC** (Ollama, lo recomendado), la conversación, lo que sabe de ti y tu pantalla no salen.
- **Si eliges una IA online** (la gratuita sin clave, Pollinations, o una con tu clave: OpenAI, Gemini, Groq…), lo que le dices y lo que sabe de ti van a esa empresa. Si le pides que mire tu pantalla, la captura también, y antes de la primera vez te avisa de adónde va.
- **Con clave de ElevenLabs**, lo que le dices una vez la has llamado (para entenderlo) y lo que ella contesta (para ponerle voz).
- **Cuando le preguntas por algo que no sabe** (una persona, un sitio, un juego), busca ese tema en Wikipedia.
- **Cuando le pides música o un juego de Roblox**, busca el nombre en YouTube o en Roblox para abrir el correcto.
- **Lo que descarga sin mandar nada tuyo:** sus modelos de voz y oído, los datos del LoL y las actualizaciones.

Si encuentras un fallo de seguridad, no lo publiques en un issue: en [SECURITY.md](SECURITY.md) está cómo avisarme en privado.

Ningún programa se libra del todo de un virus que ya esté en tu ordenador. Tu mejor ICE: una contraseña fuerte en Windows, el antivirus activo, todo actualizado y nada pirata.

## Instalación: tu Capri en dos clics

### Con el instalador

<p align="center">
  <img src="docs/keir/pasos-instalacion.png" alt="Descargar, instalar, su cerebro, hablar y actualizar" width="100%">
</p>

Para la mayoría de chooms, lo más fácil:

1. En [Releases](https://github.com/Keiiir/CAPRI/releases), descarga `CAPRI-Setup-x.y.z.exe` de la última versión.
2. Ábrelo. Si Windows dice "Windows protegió su PC", pulsa Más información → Ejecutar de todas formas (sale porque el instalador no está firmado con un certificado de pago).
3. Al abrirse, Capri te guía para preparar su cerebro.
4. Cuando salga una versión nueva, te avisa ella y se actualiza con un botón.

Todos los pasos, de la descarga a tenerla funcionando con ElevenLabs, Discord y los juegos, están en el **[manual de instalación](docs/INSTALACION.md)**.

El instalador lo construye GitHub a partir de este código cada vez que sale una versión, y va acompañado de su huella SHA-256 para que puedas comprobarlo.

### Desde el código

Para los netrunners que quieran meterle mano al código. Necesitas:

- Windows 10 u 11.
- [Node.js](https://nodejs.org), la versión LTS.
- [Ollama](https://ollama.com), que es su cerebro. Mejor con una tarjeta gráfica decente.
- Opcional: una cuenta de [ElevenLabs](https://elevenlabs.io) para su voz y su mejor oído.
- Opcional: [VB-CABLE](https://vb-audio.com/Cable/) para Discord.
- Cascos, para que no se oiga a sí misma.

Pasos:

1. Descarga el proyecto (Code → Download ZIP) y descomprímelo, por ejemplo en `C:\CAPRI`.
2. Abre PowerShell en esa carpeta y ejecuta `npm install`.
3. Crea el acceso directo, con su icono y sin ventana de consola:
   ```
   powershell -NoProfile -ExecutionPolicy Bypass -File crear-acceso-directo.ps1
   ```
4. Ábrela desde el icono del escritorio. La primera vez te ayuda a preparar el cerebro (instala Ollama si hace falta y descarga un modelo, por ejemplo `gemma4:12b` y `gemma4:e4b`) y descarga su oído y su voz locales. A partir de ahí, si Ollama está dormido al abrirla, lo despierta ella.

Para su voz de ElevenLabs: crea una cuenta, diseña o elige una voz, y en su menú ve a Su voz → Configurar ElevenLabs para pegar la clave y el ID de la voz. La clave no la pegues en ningún otro sitio. Si se te escapa, bórrala en ElevenLabs y crea otra.

Para Discord:

1. Instala VB-CABLE como administrador y reinicia.
2. Comprueba en Configuración → Sonido que tus cascos y tu micro siguen siendo los predeterminados.
3. Win+R → `mmsys.cpl` → Grabar → tu micro → Escuchar → "Escuchar este dispositivo" → CABLE Input.
4. En Discord, en Voz y vídeo, pon como entrada CABLE Output.
5. En su menú, activa "Discord: Capri en tus llamadas".
6. Cierra Discord del todo (icono junto al reloj → Salir) y vuelve a abrirlo.

## Qué le puedes decir

| Para | Dile |
|---|---|
| Llamarla | "Oye Capri" |
| Despedirte | "Adiós", "ya está", "gracias, Capri" |
| Aceptar partida | "Acepta la partida" |
| Banear | "Banea a Poppy" |
| Pickear | "Pickea a Lulu" |
| Dejar el LoL | "Cancela" |
| Ver una build | "Enséñame la build de Lulu" |
| Preguntar el matchup | "¿Cómo juego contra Nautilus?" |
| Activar Apex | "Modo Apex" |
| Que se aparte | "Me disparan", "apártate" |
| Sentarse en un icono | "Siéntate en la papelera" |
| Saludar en Discord | "Saluda a Rook" |
| Música | "Pon Starboy en Spotify" |
| Abrir algo | "Abre Discord" |
| Captura | "Haz una captura de pantalla" |
| Buscar un archivo | "Busca mi PDF de redes" |

Y para charlar, lo que quieras, choom.

## Si algo falla

Antes de llamar a un ripperdoc, mira aquí.

**Dice que necesita una IA o que Ollama está dormido.** Pulsa "En mi PC" en el aviso o abre Ollama desde el menú Inicio.

**No responde a "Oye Capri".** Mira que "Escuchar «Oye Capri»" esté activado en su menú, espera unos segundos después de abrirla y usa cascos. Si sigue sin ir, activa "Guardar grabaciones" en Su voz, pruébalo un par de veces y mira qué ha entendido.

**No me entiende bien.** Activa "Oído en la nube" (necesitas clave de ElevenLabs).

**En Discord no ve quién está.** Cierra Discord del todo y vuelve a abrirlo desde tu acceso directo de siempre.

**No la oyen en Discord.** Revisa que la entrada de Discord sea CABLE Output. Si se le corta la voz, quita la supresión de ruido de Krisp.

**No me oyen a mí en Discord.** Falta lo de "Escuchar este dispositivo" en tu micro.

**Se oye muy alta.** Menú → Su volumen.

**He formateado o cambiado de PC.** Lo cifrado iba con tu Windows anterior, así que empieza de cero. Borra el archivo oculto `.vinculo` (en su carpeta, o en `%APPDATA%\CAPRI Desktop` si la instalaste con el instalador) y vuelve a poner la clave de ElevenLabs.

## Cómo está hecha: su chrome por dentro

Es una app de [Electron](https://www.electronjs.org) con dos partes: el proceso principal, que habla con Windows, con los juegos y con los motores de voz, y una ventana transparente que ocupa la pantalla, que es donde vive ella.

<p align="center">
  <img src="docs/keir/diagrama-partes.png" alt="Las partes de CAPRI" width="100%">
</p>

| Archivo | Qué hace |
|---|---|
| `src/main/main.js` | Ventana, menú, atajos y conexiones |
| `src/main/speech.js` | Oído y voz, en local y con ElevenLabs |
| `src/main/lol.js` | Cliente de League of Legends |
| `src/main/discord.js`, `discord-call.ps1` | Quién está en la llamada de Discord |
| `src/main/desktop.js`, `icons.ps1` | Iconos del escritorio |
| `src/main/vault.js` | Cifrado y vínculo con el PC |
| `src/renderer/js/talk.js` | "Oye Capri", conversación e interrupciones |
| `src/renderer/js/chat.js` | Su personalidad y lo que entiende |
| `src/renderer/js/reactions.js` | Escenas y efectos |
| `src/renderer/js/apex.js`, `apex-hud.js` | Vida y escudo en Apex |
| `src/renderer/js/discord.js` | Saludos en la llamada |
| `src/renderer/js/capri-menu.js` | Menú del clic derecho |
| `src/renderer/js/capri.js` | Su cuerpo, movimientos y dónde se sienta |

Usa [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) para el oído y la voz en local, [Ollama](https://ollama.com) como cerebro, ElevenLabs para la voz propia, la automatización de interfaz de Windows para leer los iconos y Discord, y la API local del cliente de LoL.

## Pendiente

- [ ] Discord, segunda parte: que oiga a los demás y les conteste cuando la llamen.
- [ ] Un reproductor de música propio, con ella sentada encima.
- [ ] Más escenas y reacciones.
- [ ] Mejorar la IA: voz y razonamiento.
- [ ] Llevarla al móvil.

## Créditos y licencia

CAPRI es de Keir: el cerebro, la voz, el oído, la conversación, la personalidad, la memoria, la seguridad y la parte de juegos y PC (League of Legends, Apex y Discord).

La base visual y las animaciones vienen de [capri-desktop](https://github.com/mochiiwuff/capri-desktop), de mochiiwuff: la app de escritorio donde vive Capri, cómo se dibuja y sus animaciones originales. Esa base también traía algunas funciones de escritorio, como abrir apps, poner música, hacer capturas o buscar archivos.

Capri es un personaje de *Cyberpunk: Edgerunners* y su arte pertenece a sus titulares de derechos. Esto es un proyecto de fan, no oficial.

CAPRI no está respaldada por Riot Games y no refleja las opiniones de Riot Games ni de nadie implicado oficialmente en producir o gestionar League of Legends. League of Legends y Riot Games son marcas comerciales o marcas registradas de Riot Games, Inc.

### Licencia

PolyForm Noncommercial 1.0.0 (ver [`LICENSE`](LICENSE)). Puedes usarla, cambiarla y compartirla gratis, pero:

- Dar crédito es obligatorio. Si compartes CAPRI o cualquier parte, tal cual o modificada, tienes que incluir la licencia y todas las líneas que empiezan por `Required Notice:` del archivo `LICENSE`, las de Keir y las de mochiiwuff.
- No se puede vender ni usar para ganar dinero (ni claves, ni suscripciones, ni acceso de pago, ni encargos pagados).

Las líneas que hay que mantener:

```
Required Notice: Copyright (c) 2026 mochiiwuff (https://github.com/mochiiwuff/capri-desktop)
Required Notice: Copyright (c) 2026 Keir (https://github.com/Keiiir/CAPRI)
Required Notice: CAPRI, creado por Keir: voz, oído, conversación, personalidad, memoria, «Oye Capri», League of Legends, Apex, Discord, reacciones, escritorio, menú, seguridad y lanzador.
```
