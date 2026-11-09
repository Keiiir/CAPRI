<p align="center">
  <img src="docs/keir/banner.png" alt="CAPRI, tu compañera de escritorio" width="100%">
</p>

<p align="center">
  <b>Una compañera de escritorio que te oye, te habla, juega contigo y vive en tu PC.</b><br>
  Creada por <b>Keir</b> · Copyright (c) 2026 Keir
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-8b4dff?style=flat-square" alt="Windows 10 y 11">
  <img src="https://img.shields.io/badge/Electron-44-ff2f6d?style=flat-square" alt="Electron 44">
  <img src="https://img.shields.io/badge/voz-espa%C3%B1ol-46ff8c?style=flat-square" alt="Voz en español">
  <img src="https://img.shields.io/badge/uso-no%20comercial-1b1028?style=flat-square" alt="Uso no comercial">
</p>

---

CAPRI vive en tu escritorio. Se pasea por encima de tus ventanas, se sienta en tus iconos, se esconde en su rincón y reacciona a lo que haces. Pero sobre todo es **alguien con quien hablar**: la llamas por su nombre, te contesta con su propia voz, se ríe de tus jugadas, te acepta la partida del LoL, te avisa cuando te bajan la vida en Apex y saluda a tus amigos en Discord.

No es un asistente. No te pregunta "¿en qué puedo ayudarte?". Es pícara, burlona, un poco chulita y está siempre de tu lado.

<p align="center">
  <img src="docs/keir/idle.png" alt="Capri en el escritorio" width="380">
  <img src="docs/keir/chat.png" alt="Capri contestando por voz" width="380">
</p>

---

## Índice

1. [Hablar con ella](#-hablar-con-ella)
2. [League of Legends](#-league-of-legends)
3. [Apex Legends](#-apex-legends)
4. [Discord](#-discord)
5. [Tu escritorio](#-tu-escritorio)
6. [Su menú](#-su-menú)
7. [Privacidad y seguridad](#-privacidad-y-seguridad)
8. [Instalación paso a paso](#-instalación-paso-a-paso)
9. [Todo lo que le puedes decir](#-todo-lo-que-le-puedes-decir)
10. [Problemas comunes](#-problemas-comunes)
11. [Cómo está hecha por dentro](#-cómo-está-hecha-por-dentro)
12. [Lo que viene](#-lo-que-viene)
13. [Créditos y licencia](#-créditos-y-licencia)

---

## 🎙️ Hablar con ella

### "Oye Capri"

CAPRI está **siempre escuchando su nombre**, desde que la abres. No hace falta tocar el teclado, así que es perfecta si juegas con mando.

- Le dices **"Oye Capri"**, suena un pitido y empieza una **conversación por voz**.
- A partir de ahí hablas normal: tú dices algo, ella contesta, y vuelve a escucharte sola.
- Puedes pedirle las cosas de golpe: *"Oye Capri, acepta la partida y banea a Leona"*.
- Entiende su nombre de muchas formas: "Oye Capri", "Hey Capri", "Ok Capri", "Hola Capri" o "Capri" a secas, aunque el oído lo escriba "Kapri", "Cabri" o "Caprí".
- La conversación termina cuando dices **"adiós"**, **"ya está"** o **"gracias, Capri"**, cuando pulsas `Ctrl+Alt+M`, o cuando te quedas unos 30 segundos callado. Después vuelve a esperar su nombre.
- Abrir la conversación por voz **no le quita el teclado al juego**: Apex o el LoL siguen en primer plano.

> Mientras espera su nombre, **todo se escucha en tu PC**. Nada sale de tu equipo hasta que la llamas.

### Cómo funciona una conversación

<p align="center">
  <img src="docs/keir/diagrama-voz.png" alt="Cómo funciona una conversación con Capri" width="100%">
</p>

### Su oído

Tiene dos oídos y elige el mejor que tenga:

| Oído | Dónde | Cuándo se usa |
|---|---|---|
| **ElevenLabs Scribe** | En la nube | Para lo que le dices, si tienes clave de ElevenLabs. Es el más preciso: aguanta voz baja, gallos, frases a medias y correcciones. |
| **Canary (sherpa-onnx)** | En tu PC | Para escuchar su nombre, siempre. Y para todo si no tienes clave o no hay internet. |

Si el dictado sale raro, **entiende lo que querías decir** en vez de comentarlo. Puedes hacer pausas para pensar: espera un poco antes de cortarte.

### Su voz

Tiene **su propia voz**, diseñada en ElevenLabs. También tiene voces que funcionan sin internet (Kokoro y Piper) por si algún día no tienes conexión. Mientras habla, su cuerpo se mueve al ritmo de la voz, asiente y suelta sus glifos de datos.

Puedes **interrumpirla**: si empiezas a hablar mientras ella habla, se calla y te escucha.

### Su personalidad

- **Pícara y burlona**: se mete contigo porque le caes bien. Se ríe de tus jugadas y de tus excusas, se pone chulita cuando acierta y se hace la inocente cuando no.
- **Nada de respuestas de IA**: sin explicaciones, sin "¿en qué puedo ayudarte?", sin ser amable por compromiso.
- **Corta y natural**: contesta como alguien que habla en voz alta, en una o dos frases.
- **Lo serio va en serio**: si estás de bajón, o es algo de seguridad, deja las bromas y te habla claro.
- **Memoria**: va apuntando lo que le cuentas de ti y se acuerda en otras conversaciones. Esa memoria va cifrada.

### Atajos de teclado

| Atajo | Qué hace |
|---|---|
| `Ctrl+Alt+Space` | Hablarle una frase. Púlsalo otra vez para enviar, o espera a que te calles. |
| `Ctrl+Alt+M` | Micro abierto: conversación seguida hasta que lo vuelvas a pulsar. |
| `Ctrl+Alt+C` | Ocultarla o sacarla. |

---

## ⚔️ League of Legends

CAPRI habla directamente con tu cliente de LoL, a través de la conexión local que el propio cliente abre en tu PC. No toca el juego ni lee la memoria: solo hace lo mismo que harías tú con el ratón.

### Lo que le puedes pedir

| Le dices | Qué hace |
|---|---|
| *"Acepta la partida"* | Acepta en cuanto salte la cola. |
| *"Banea a Poppy"* | La banea cuando os toque banear. |
| *"Pickea a Lulu"* | La deja marcada y la fija en tu turno. |
| *"Acepta la partida, banea a Leona y pickea a Lulu"* | Todo de una vez, en orden. |
| *"Cancela"* / *"No aceptes la partida"* | Deja de tocar tu partida. |

### Entiende los nombres aunque salgan mal

El dictado a veces escribe cosas raras. CAPRI compara **cómo suena** lo que dijiste con los nombres de todos los campeones:

| El dictado escribe | Ella entiende |
|---|---|
| "van ea Apopi" | banea a **Poppy** |
| "pi quea a Lulú" | pickea a **Lulu** |
| "banea a Bex" | banea a **Vex** |
| "banea a Sigs" | banea a **Ziggs** |
| "pickea a Caile" | pickea a **Kayle** |

### El draft, paso a paso

- Sabe en qué fase está el draft: planificación, baneos, selección y cuenta atrás final.
- Si le pides banear durante la planificación, espera a que de verdad os toque.
- Comprueba que el cliente ha hecho caso y, si no, lo reintenta.
- Si no puede, te dice por qué: se acabó el tiempo, alguien ya baneó a ese campeón o el cliente no la dejó.

### Y reacciona a cada momento

<p align="center">
  <img src="docs/keir/lol-accept.png" alt="Partida aceptada: un rayo al cielo" width="260">
  <img src="docs/keir/lol-ban.png" alt="Baneo: cortes y todos sus ojos" width="260">
  <img src="docs/keir/lol-pick.png" alt="Pick fijado: su victoria" width="260">
</p>
<p align="center"><i>Partida aceptada: carga y lanza un rayo al cielo · Baneo: corta el aire y aparecen todos sus ojos · Pick fijado: su pose de victoria</i></p>

---

## 🎯 Apex Legends

Cuando juegas a Apex, CAPRI mira la esquina inferior izquierda de tu pantalla, donde están tu vida y tu escudo.

- **Solo mira las barras**, no lee números ni texto. Funciona con cualquier resolución y tamaño de HUD.
- **Te avisa solo cuando de verdad te bajan** la vida o el escudo, sea por disparos o por la tormenta. Nunca al azar.
- Antes de avisar espera a que la lectura sea estable, para no saltar por un destello de la pantalla.
- Avisa también cuando estás muy bajo de vida y cuando te has curado del todo.
- Reconoce el **color de tu escudo** (blanco, azul, morado, dorado o rojo) y te lo dice cuando mejora.
- **Se sienta encima de tu HUD**. Si le dices *"me disparan"* o *"apártate"*, se quita un rato.
- Mientras está activa, se esconde de las capturas de pantalla para no leerse a sí misma.

<p align="center">
  <img src="docs/keir/apex.png" alt="Capri avisando en Apex" width="380">
</p>

Se activa sola cuando detecta Apex (también si lo abres desde la app de EA). Si no lo detecta, dile *"modo Apex"*.

---

## 📞 Discord

CAPRI puede estar en tus llamadas de Discord, hablando por tu micro.

- Sabe **quién está en la llamada** leyendo la ventana de Discord. Solo mira la lista de la llamada, nunca tus mensajes.
- Al entrar, **saluda a todos por su nombre**: *"¡Ey, NeonRat, Glitchy22 y Byte! Soy Capri. ¿Qué tal estáis?"*
- Cuando llega alguien nuevo, **lo saluda solo a él**: *"¡Ey, Kiwi! ¿Qué tal te encuentras? Soy Capri."*
- A veces se despide de quien se va.
- Cuando **te silencias**, dice *"Keir, silenciado"*, y al volver, *"Keir, ya se te oye"*.
- Funciona en canales de servidor y en llamadas con una sola persona.
- Su chat sabe quién os escucha, así que le puedes decir *"Oye Capri, saluda a Rook"*.

<p align="center">
  <img src="docs/keir/discord.png" alt="Capri saludando en Discord" width="420">
</p>

### Cómo llega su voz a la llamada

Con **VB-CABLE**, un micro virtual gratuito, tu voz y la suya se juntan antes de llegar a Discord:

<p align="center">
  <img src="docs/keir/diagrama-discord.png" alt="Cómo llega la voz de Capri a Discord" width="100%">
</p>

### Su volumen

Su volumen se ajusta por separado en **Su volumen**, dentro de su menú:

- **Para ti**: cómo la oyes tú.
- **En la llamada de Discord**: cómo la oyen tus amigos. Por defecto, al 60 %.

> Si usas esto, **avisa a tus amigos** de que Capri está en la llamada.

---

## 🖥️ Tu escritorio

- **Se pasea por tu escritorio**: anda, se teletransporta, se asoma por los bordes y se sienta en las ventanas.
- **Se sienta en tus iconos del escritorio**. Puedes pedírselo: *"siéntate en la papelera"*, *"súbete al icono de Steam"*.
- **Tiene su rincón** (derecha o izquierda) para descansar, sin taparte nada.
- **Reacciona a lo que pasa**: si le dices algo bonito da un salto, si la insultas te mira mal, si pierdes la partida se marea contigo y si se ríe saca su primer plano.
- **Se duerme** cuando no le haces caso y se despierta cuando pasas el ratón por encima.
- La puedes **coger y lanzar** con el ratón.

---

## 📋 Su menú

Al hacer **clic derecho sobre ella** sale su propio menú, con su estilo:

<p align="center">
  <img src="docs/keir/menu.png" alt="Su menú del clic derecho" width="360">
  <img src="docs/keir/menu-main.png" alt="Su menú principal" width="360">
</p>

- **Menú principal**: todas sus opciones dentro de la misma caja. Los submenús se abren con › y se vuelve con "Atrás". Los interruptores se marcan sin cerrar el menú.
- **Ocultar a Capri**: la esconde. Vuelve con `Ctrl+Alt+C`.
- **Cerrar Capri**: la cierra del todo.

Opciones que encontrarás en el menú principal:

| Opción | Para qué sirve |
|---|---|
| Hablar con ella / por voz | Abrir su chat o hablarle en voz alta. |
| Oído en la nube | Usar ElevenLabs para entenderte mejor. |
| Escuchar «Oye Capri» | Que esté siempre esperando su nombre. |
| Conversación continua | Micro abierto, como `Ctrl+Alt+M`. |
| Su voz | Elegir su voz, configurar ElevenLabs, efecto digital. |
| Su volumen | Su volumen para ti y en la llamada. |
| Discord: Capri en tus llamadas | Activar lo de Discord. |
| Modelo de IA | Elegir su cerebro. |
| Recordatorios | Que te recuerde cosas. |
| Personalizarla | Cambiarle detalles. |

---

## 🔒 Privacidad y seguridad

CAPRI ve tu pantalla, oye tu micro y sabe cosas de ti, así que está pensada para que **nada de eso se quede tirado por ahí**.

### Qué guarda y cómo

| Qué | Dónde | Cómo |
|---|---|---|
| Tus claves (ElevenLabs y otras) | Tu usuario de Windows | 🔐 Cifradas |
| Lo que sabe de ti | Tu usuario de Windows | 🔐 Cifrado |
| Tus conversaciones | Tu usuario de Windows | 🔐 Cifradas |
| Tus recordatorios | Tu usuario de Windows | 🔐 Cifrados |
| Ajustes normales (volumen, voz…) | Tu usuario de Windows | Texto normal |
| Capturas de pantalla, ventanas, iconos, lo que ve en Apex | Solo en memoria | Nunca se guardan |
| Grabaciones de tu voz | Solo si activas "Guardar grabaciones" | Se borran en cuanto lo apagas y la vuelves a abrir |

### Cómo se protege

- **Cifrado con tu cuenta de Windows**: lo privado solo lo puede abrir tu usuario en tu PC. Copiado a otro sitio, no se puede leer.
- **Atada a tu PC**: si alguien copia su carpeta a otro ordenador, no arranca.
- **Nada sale mientras espera**: su nombre se escucha solo en tu PC.
- **Su ventana va aislada** del resto del sistema y no puede leer tus archivos por su cuenta.
- **Sin puertas abiertas**: no deja ningún puerto escuchando en tu PC.

### Qué sale de tu PC

Solo si tienes clave de ElevenLabs: **lo que le dices** cuando ya la has llamado, para entenderlo, y **lo que ella dice**, para ponerle voz. Todo lo demás (su cerebro, su nombre, tu pantalla, tus juegos) se queda en tu PC.

> Ningún programa puede protegerse del todo de un virus que ya esté en tu PC. Lo que más te protege es tu Windows: contraseña fuerte, Windows Defender activo, Windows actualizado, nada pirateado y BitLocker en tus discos.

---

## 🛠️ Instalación paso a paso

### Lo que necesitas

| Qué | Para qué | ¿Obligatorio? |
|---|---|---|
| Windows 10 u 11 | Donde vive | Sí |
| [Node.js](https://nodejs.org) (versión LTS) | Instalarla | Sí |
| [Ollama](https://ollama.com) | Su cerebro, en tu PC | Sí (o otro cerebro con clave) |
| Una tarjeta gráfica decente | Que su cerebro vaya rápido | Recomendado |
| Cuenta de [ElevenLabs](https://elevenlabs.io) | Su voz y su mejor oído | Opcional |
| [VB-CABLE](https://vb-audio.com/Cable/) | Hablar en Discord | Solo para Discord |
| Cascos | Que no se oiga a sí misma | Muy recomendado |

### 1. Descargarla

Descarga este proyecto (botón verde **Code → Download ZIP**) y descomprímelo en una carpeta, por ejemplo `C:\CAPRI`.

### 2. Instalar lo que necesita

Abre PowerShell en esa carpeta y ejecuta:

```
npm install
```

### 3. Crear su acceso directo

```
powershell -NoProfile -ExecutionPolicy Bypass -File crear-acceso-directo.ps1
```

Crea un icono de CAPRI en el escritorio y en el menú Inicio, con su logo y sin ventana negra de consola. Se abre siempre desde esa carpeta, así que cualquier cambio se nota la próxima vez que la abras.

### 4. Abrirla por primera vez

Ábrela desde el icono. La primera vez:

1. Te ayuda a preparar **su cerebro**: si Ollama no está instalado, lo instala, y descarga un modelo (por ejemplo `gemma3:12b`).
2. Descarga **su oído y su voz** locales, solo una vez.
3. Se vincula a tu PC.

A partir de ahí, si Ollama está dormido al abrirla, lo despierta ella sola.

### 5. Su voz de ElevenLabs (opcional)

1. Crea una cuenta en ElevenLabs y diseña o elige una voz.
2. Copia tu **clave API** y el **ID de la voz**.
3. En su menú: **Su voz → Configurar ElevenLabs…**, y pega ahí la clave y el ID.

> **Nunca pegues tu clave en ningún chat**, ni en este ni en otro. Solo en su menú. Si alguna vez se te escapa, bórrala en ElevenLabs y crea otra.

### 6. Discord (opcional)

1. Instala **VB-CABLE** (como administrador) y reinicia.
2. Comprueba en **Configuración → Sonido** que tus cascos y tu micro siguen siendo los predeterminados.
3. Win+R → `mmsys.cpl` → **Grabar** → tu micro → **Escuchar** → marca "Escuchar este dispositivo" → **CABLE Input**.
4. En Discord: **Voz y vídeo → Dispositivo de entrada → CABLE Output**.
5. En su menú: activa **Discord: Capri en tus llamadas**.
6. Cierra Discord del todo (junto al reloj → Salir) y ábrelo otra vez.

---

## 🗣️ Todo lo que le puedes decir

| Para… | Dile… |
|---|---|
| Llamarla | "Oye Capri" |
| Despedirte | "Adiós", "ya está", "gracias, Capri" |
| Aceptar partida | "Acepta la partida" |
| Banear | "Banea a Poppy" |
| Pickear | "Pickea a Lulu" |
| Todo junto | "Acepta, banea a Leona y pickea a Lulu" |
| Dejar el LoL | "Cancela" |
| Activar Apex | "Modo Apex" |
| Que se aparte en Apex | "Me disparan", "apártate" |
| Sentarse en un icono | "Siéntate en la papelera" |
| Saludar en Discord | "Saluda a Rook" |
| Poner música | "Pon Starboy en Spotify" |
| Abrir algo | "Abre Discord" |
| Captura de pantalla | "Haz una captura de pantalla" |
| Buscar un archivo | "Busca mi PDF de redes" |
| Charlar | Lo que quieras |

---

## 🩹 Problemas comunes

<details>
<summary><b>Dice que necesita una IA / que Ollama está dormido</b></summary>

Su cerebro está apagado. Pulsa **"En mi PC"** en su aviso, o abre Ollama desde el menú Inicio. Normalmente lo despierta ella sola al abrirse.
</details>

<details>
<summary><b>No responde a "Oye Capri"</b></summary>

- Comprueba en su menú que **Escuchar «Oye Capri»** está activado.
- Espera unos segundos después de abrirla.
- Usa cascos, para que no se oiga a sí misma.
- Si sigue sin ir, activa **Guardar grabaciones** en *Su voz*, pruébalo un par de veces y mira qué ha entendido.
</details>

<details>
<summary><b>No me entiende bien</b></summary>

Activa **Oído en la nube** en su menú (necesitas clave de ElevenLabs). Es mucho más preciso que el oído local.
</details>

<details>
<summary><b>En Discord no ve quién está en la llamada</b></summary>

Discord tiene que abrirse en un modo especial que ella prepara al activar la opción. Cierra Discord **del todo** (junto al reloj → Salir) y ábrelo otra vez desde tu acceso directo.
</details>

<details>
<summary><b>Mis amigos no la oyen en Discord</b></summary>

- Comprueba que tu entrada en Discord es **CABLE Output**.
- Comprueba que VB-CABLE está instalado (te avisará si no lo encuentra).
- Si se le corta la voz, desactiva la **supresión de ruido de Krisp** en Discord.
</details>

<details>
<summary><b>Mis amigos no me oyen a mí</b></summary>

Falta lo de **"Escuchar este dispositivo"** en tu micro (paso 3 de Discord). Si cierras Capri, tu voz sigue llegando por ese camino.
</details>

<details>
<summary><b>Se oye demasiado alta</b></summary>

Menú → **Su volumen**. Hay un ajuste para ti y otro para la llamada.
</details>

<details>
<summary><b>He formateado / cambiado de PC</b></summary>

Su memoria y sus claves estaban cifradas con tu Windows anterior, así que empieza de cero. Borra el archivo oculto `.vinculo` de su carpeta y vuelve a poner tu clave de ElevenLabs.
</details>

---

## 🧩 Cómo está hecha por dentro

CAPRI es una app de [Electron](https://www.electronjs.org): un proceso principal que habla con Windows, con tus juegos y con sus motores, y una ventana transparente que ocupa la pantalla y donde vive ella.

<p align="center">
  <img src="docs/keir/diagrama-partes.png" alt="Las partes de Capri" width="100%">
</p>

### Archivos principales

| Archivo | Qué hace |
|---|---|
| `src/main/main.js` | El centro de todo: su ventana, su menú, atajos y conexiones. |
| `src/main/speech.js` | Su oído y su voz, en tu PC y en ElevenLabs. |
| `src/main/lol.js` | Habla con el cliente de League of Legends. |
| `src/main/discord.js` · `discord-call.ps1` | Lee quién está en tu llamada de Discord. |
| `src/main/desktop.js` · `icons.ps1` | Encuentra los iconos de tu escritorio. |
| `src/main/vault.js` | Su caja fuerte: cifra lo privado y la ata a tu PC. |
| `src/renderer/js/talk.js` | Escuchar y hablar: "Oye Capri", conversación e interrupciones. |
| `src/renderer/js/chat.js` | Su personalidad y lo que entiende de lo que le dices. |
| `src/renderer/js/reactions.js` | Sus escenas: rayos, cortes, victorias… |
| `src/renderer/js/apex.js` · `apex-hud.js` | Leer tu vida y tu escudo en Apex. |
| `src/renderer/js/discord.js` | Saludar en tu llamada. |
| `src/renderer/js/capri-menu.js` | Su menú del clic derecho. |
| `src/renderer/js/capri.js` | Su cuerpo, sus movimientos y dónde se sienta. |

### Motores que usa

| Motor | Para qué |
|---|---|
| [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) | Oído y voz en tu PC (Canary, Parakeet, Kokoro y Piper). |
| [Ollama](https://ollama.com) | Su cerebro en tu PC. |
| [ElevenLabs](https://elevenlabs.io) | Su voz propia y su oído más preciso (opcional). |
| Windows UI Automation | Leer los iconos del escritorio y la llamada de Discord. |
| API local del cliente de LoL | Aceptar, banear y pickear. |

---

## 🚀 Lo que viene

- [ ] **Discord, parte 2**: que oiga a tus amigos y les conteste cuando la llamen.
- [ ] **Reproductor de música propio**, con su estilo y ella sentada encima.
- [ ] **Minecraft**: que se siente en tu inventario y reaccione a lo que pasa.
- [ ] Más escenas y reacciones.

---

## 📜 Créditos y licencia

### Autor

**CAPRI es de Keir.** El cerebro, la voz, el oído, la conversación, la personalidad, la memoria, la seguridad y toda la interacción con el PC y los juegos (League of Legends, Apex y Discord).

### Base

La base visual y las animaciones vienen de [capri-desktop](https://github.com/mochiiwuff/capri-desktop), de **mochiiwuff**: la app de escritorio donde vive Capri, cómo se dibuja en pantalla y sus animaciones originales. También traía de serie algunas funciones de escritorio, como abrir apps, poner música, hacer capturas o buscar archivos. Se usa bajo la licencia **PolyForm Noncommercial 1.0.0**, que obliga a mantener su aviso. Ver [`LICENSE`](LICENSE) y [`CREDITOS.md`](CREDITOS.md).

### El personaje

Capri es un personaje de *Cyberpunk: Edgerunners*. Su arte pertenece a sus respectivos titulares de derechos. **Este es un proyecto de fan, no oficial**, y la Capri de este proyecto es una versión hecha con IA, no la del original.

### Licencia

CAPRI usa la licencia **PolyForm Noncommercial 1.0.0** ([`LICENSE`](LICENSE)). En resumen:

- ✅ **Puedes** usarla, cambiarla y compartirla gratis.
- ⚠️ **Tienes que dar crédito, obligatoriamente.** Si compartes CAPRI o cualquier parte de ella, tal cual o modificada, tienes que incluir la licencia y **todas las líneas que empiezan por `Required Notice:`** del archivo [`LICENSE`](LICENSE): las de **Keir** y las de **mochiiwuff**.
- ❌ **No puedes** venderla ni ganar dinero con ella: ni claves, ni suscripciones, ni acceso de pago, ni encargos pagados.

Las líneas que hay que mantener son estas:

```
Required Notice: Copyright (c) 2026 mochiiwuff (https://github.com/mochiiwuff/capri-desktop)
Required Notice: Copyright (c) 2026 Keir (https://github.com/Keiiir/CAPRI)
Required Notice: CAPRI, creado por Keir: voz, oído, conversación, personalidad, memoria, «Oye Capri», League of Legends, Apex, Discord, reacciones, escritorio, menú, seguridad y lanzador.
```

<p align="center"><br><b>CAPRI</b> · hecha por Keir · 2026</p>
