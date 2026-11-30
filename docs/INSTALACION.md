<p align="center">
  <img src="keir/banner.jpg" alt="CAPRI" width="100%">
</p>

# Manual de instalación

Todos los pasos para tener CAPRI funcionando en tu PC desde cero, de la descarga a la primera partida, y cómo se mantiene actualizada. No hace falta saber programar ni usar la consola. Lo marcado como opcional se puede saltar: sin ello Capri funciona igual, solo que con su voz y su oído locales.

**[English](INSTALL.md)** · **[Volver al README](../README.md)**

<p align="center">
  <img src="keir/pasos-instalacion.png" alt="Descargar, instalar, su cerebro, hablar y actualizar" width="100%">
</p>

## Si acabas de descubrir CAPRI

CAPRI es una compañera que vive en tu escritorio: la llamas por su nombre, te contesta con su voz y juega contigo. Al acabar este manual la tendrás instalada como cualquier otra app, con su icono en el escritorio, y se actualizará sola cuando salga una versión nueva.

Calcula unos 30 minutos, casi todos esperando descargas.

Cuatro palabras que salen en el manual:

| Palabra | Qué es |
|---|---|
| **Releases** | La sección de este repositorio donde se publica cada versión de CAPRI con su instalador. Está en la columna de la derecha de la página principal. |
| **Ollama** | Un programa gratuito que hace funcionar su cerebro en tu PC, sin enviar nada a internet. Te lo instala ella. |
| **Modelo** | El cerebro en sí: un archivo grande que Ollama carga en tu tarjeta gráfica. CAPRI usa dos. |
| **ElevenLabs** | Un servicio online, opcional, que le da una voz más natural y la ayuda a entenderte mejor. |

## Contenido

1. [Qué necesitas](#1-qué-necesitas)
2. [Descargar](#2-descargar)
3. [Instalar](#3-instalar)
4. [Primer arranque: su cerebro](#4-primer-arranque-su-cerebro)
5. [Hablar con ella](#5-hablar-con-ella)
6. [Su voz y su oído de ElevenLabs (opcional)](#6-su-voz-y-su-oído-de-elevenlabs-opcional)
7. [Discord (opcional)](#7-discord-opcional)
8. [Juegos](#8-juegos)
9. [Comprobar que todo va bien](#9-comprobar-que-todo-va-bien)
10. [Actualizar](#10-actualizar)
11. [Desinstalar](#11-desinstalar)
12. [Si algo falla](#12-si-algo-falla)

## 1. Qué necesitas

| | Mínimo | Recomendado |
|---|---|---|
| Sistema | Windows 10 u 11 de 64 bits | Windows 11 |
| Tarjeta gráfica | Cualquiera (sin gráfica va lenta) | NVIDIA con 8 GB o más |
| Memoria RAM | 8 GB | 16 GB |
| Disco libre | 10 GB | 20 GB |
| Otros | Micro e internet para la primera vez | Cascos, para que no se oiga a sí misma |

El espacio es casi todo para su cerebro: los dos modelos que usa ocupan unos 14 GB. Su oído y su voz locales, alrededor de 1 GB.

## 2. Descargar

1. Entra en [Releases](https://github.com/Keiiir/CAPRI/releases) y abre la última versión.
2. Baja hasta **Assets** y descarga `CAPRI-Setup-x.y.z.exe` (las `x.y.z` son el número de versión, por ejemplo `1.1.0`).

**Comprobar la descarga (opcional).** El instalador lo construye GitHub a partir del código del repositorio, y junto a él está `SHA256.txt` con su huella. En PowerShell, en la carpeta de descargas:

```
Get-FileHash .\CAPRI-Setup-x.y.z.exe
```

Si el número coincide con el de `SHA256.txt`, el archivo es exactamente el que salió de GitHub.

## 3. Instalar

1. Abre `CAPRI-Setup-x.y.z.exe`.
2. Windows puede mostrar **"Windows protegió su PC"**. Sale porque el instalador no está firmado con un certificado de pago, no porque tenga nada. Pulsa **Más información → Ejecutar de todas formas**.
3. Lee y acepta la licencia. Resumen: es gratis, hay que dar crédito a Keir y a mochiiwuff y no se puede ganar dinero con ella.
4. Elige la carpeta (la que viene está bien) y pulsa **Instalar**. No necesita permisos de administrador.
5. Al terminar se abre sola. Queda un acceso directo en el escritorio y en el menú Inicio.

## 4. Primer arranque: su cerebro

Capri piensa en tu PC con [Ollama](https://ollama.com). La primera vez te guía con botones, sin escribir nada:

1. Cuando te pregunte dónde pensar, elige **En mi PC**.
2. Si no tienes Ollama, pulsa **Instalar**. Lo instala ella con el instalador de Windows. Si tu Windows no lo tiene, te abre la web de Ollama: descárgalo, instálalo y vuelve a abrir Capri.
3. Elige su cerebro:
   - **gemma4:12b**, si tienes una gráfica de 8 GB o más. Después descarga también **gemma4:e4b**, el ligero que usa mientras juegas.
   - **gemma4:e4b** solo, si tu PC es más justo.
4. Espera a que termine la descarga. Son unos 14 GB con los dos y verás una barra de progreso. Puedes seguir usando el PC mientras tanto.
5. La primera vez que le hables descarga también su oído y su voz locales (alrededor de 1 GB).

A partir de ahí, si Ollama está dormido cuando la abres, lo despierta ella.

**Si prefieres hacerlo a mano**, instala Ollama desde su web y en PowerShell:

```
ollama pull gemma4:12b
ollama pull gemma4:e4b
```

## 5. Hablar con ella

- Di **"Oye Capri"**, espera el pitido y habla. Es una conversación normal hasta que le dices "adiós", pulsas `Ctrl+Alt+M` o te quedas callado medio minuto.
- O pulsa `Ctrl+Alt+Space`, di una frase y pulsa otra vez (o simplemente cállate).
- `Ctrl+Alt+C` la esconde o la saca.
- Clic derecho sobre ella para su menú.

Todo lo que oye mientras espera su nombre se procesa en tu PC. No sale nada hasta que la llamas.

## 6. Su voz y su oído de ElevenLabs (opcional)

Sin esto habla con voces locales (Kokoro o Piper) y te entiende con un oído local. Con ElevenLabs tiene una voz más natural y expresiva, y te entiende mejor.

1. Crea una cuenta en [ElevenLabs](https://elevenlabs.io).
2. Elige o diseña una voz y copia su **ID**.
3. Crea una **clave de API** en tu perfil de ElevenLabs.
4. En el menú de Capri: **Su voz → Configurar ElevenLabs**. Pega la clave y el ID cuando te los pida.
5. En **Su voz**, elige **Expresiva (v3)**: se ríe y habla con sorna. **Rápida (Flash)** gasta menos y contesta antes.
6. Activa **Oído en la nube** para que te entienda mejor.

La clave se guarda cifrada con tu cuenta de Windows. No la pegues en ningún otro sitio; si se te escapa, bórrala en ElevenLabs y crea otra.

Lo que sale de tu PC con ElevenLabs: lo que le dices una vez la has llamado (para entenderlo) y lo que ella contesta (para ponerle voz). Nada más.

## 7. Discord (opcional)

Capri puede estar en tus llamadas, saludar a la gente y hablar por tu micro. Necesita [VB-CABLE](https://vb-audio.com/Cable/), un micro virtual gratuito.

1. Descarga VB-CABLE, descomprímelo, ejecuta el instalador **como administrador** y reinicia el PC.
2. En **Configuración → Sistema → Sonido**, comprueba que tus cascos y tu micro siguen siendo los predeterminados.
3. Pulsa `Win+R`, escribe `mmsys.cpl` y pulsa Enter. En **Grabar**, abre tu micro → pestaña **Escuchar** → marca **Escuchar este dispositivo** → elige **CABLE Input** → Aceptar.
4. En Discord, **Ajustes de usuario → Voz y vídeo → Dispositivo de entrada: CABLE Output**.
5. En el menú de Capri, activa **Discord: Capri en tus llamadas**.
6. Cierra Discord del todo (icono junto al reloj → Salir) y vuelve a abrirlo. Capri ajusta sus accesos directos para poder ver quién está en la llamada.
7. En **Su volumen** puedes ajustar por separado cómo la oyes tú y cómo la oyen los demás.

Avisa a tus amigos de que está en la llamada.

## 8. Juegos

**League of Legends.** Con el cliente abierto puedes pedirle "acepta la partida", "banea a Leona" o "pickea a Lulu". Solo hace lo que le pides; nunca juega por ti.

**Builds del LoL (opcional).** Para que te ponga runas, hechizos y objetos al fijar un campeón, y te enseñe la build, necesita tu clave de la API de Riot:

1. Entra en [developer.riotgames.com](https://developer.riotgames.com) con tu cuenta de Riot.
2. En tu panel verás una **Development API Key** (empieza por `RGAPI-`). Cópiala. Caduca cada 24 horas; para una que no caduque, registra un producto de tipo **Personal API Key** y espera a que Riot lo apruebe.
3. En el menú de Capri: **League of Legends → Clave de Riot…** y pégala. La comprueba con Riot y la guarda cifrada en tu PC.
4. Empieza a recoger partidas de Diamante para arriba en EUW. Las primeras builds tardan un rato en salir; en **League of Legends** ves cuántas partidas lleva.

Mientras juegas deja de recoger. La clave no la pegues en ningún otro sitio: si se te escapa, genera otra en la web de Riot.

**Apex Legends.** Tampoco hay que configurar nada. Se activa sola al detectar el juego (si no lo pilla, dile "modo Apex") y mira la esquina de tu vida y tu escudo para reaccionar a lo que pasa.

**Su cerebro en partida.** Cuando hay un juego delante cambia sola a gemma4:e4b, que ocupa menos de la gráfica, para que el juego no pierda FPS. Cinco minutos después de salir vuelve al grande. Se puede apagar o cambiar en **Modelo de IA → Cerebro ligero al jugar**.

## 9. Comprobar que todo va bien

- **Te contesta:** dile "Oye Capri, ¿qué tal?".
- **Su cerebro:** con un juego abierto, en PowerShell, `ollama ps` debe mostrar solo `gemma4:e4b`. Sin juego, `gemma4:12b`.
- **Discord:** entra en una llamada; debería saludar a quien esté.

## 10. Actualizar

Capri mira sola si hay versión nueva al abrirla y cada pocas horas. Cuando la hay, te avisa con dos botones:

1. **Actualizar**: descarga la versión nueva con una barra de progreso.
2. Al terminar, **Reiniciar ahora** la instala y la vuelve a abrir. Con **Al cerrar**, se instala la próxima vez que la cierres.

Nunca se actualiza sin preguntarte, y conserva tus ajustes, tus claves y lo que sabe de ti.

En su menú también tienes **Buscar actualizaciones**, que muestra tu versión, y **Avisarme de versiones nuevas**, por si prefieres apagar el aviso. Para mirarlo, consulta las Releases de GitHub; no envía nada tuyo.

También puedes actualizar a mano: descarga el instalador de la versión nueva y ábrelo, se instala encima.

## 11. Desinstalar

1. **Configuración → Aplicaciones → CAPRI → Desinstalar.**
2. Sus ajustes y lo que sabe de ti se quedan, por si la vuelves a instalar. Para borrarlo todo, borra también la carpeta `%APPDATA%\CAPRI Desktop`.
3. Sus cerebros son de Ollama. Para recuperar el espacio: `ollama rm gemma4:12b` y `ollama rm gemma4:e4b`, o desinstala Ollama.

## 12. Si algo falla

**El antivirus avisa del instalador.** Pasa a veces con instaladores sin firmar. Compara la huella con `SHA256.txt` (paso 2): si coincide, es el de GitHub.

**Dice que necesita una IA o que Ollama está dormido.** Pulsa "En mi PC" en el aviso o abre Ollama desde el menú Inicio.

**Tarda mucho en contestar la primera vez.** Está cargando su cerebro en la gráfica; las siguientes van rápidas.

**No responde a "Oye Capri".** Mira que **Escuchar «Oye Capri»** esté activado en su menú, espera unos segundos después de abrirla y usa cascos.

**No me entiende bien.** Activa **Oído en la nube** (necesita ElevenLabs).

**Dice que esta copia pertenece a otro PC.** Capri queda vinculada al PC donde se abre por primera vez. Si has formateado o cambiado de PC, borra el archivo oculto `.vinculo` de `%APPDATA%\CAPRI Desktop` y vuelve a poner tu clave de ElevenLabs.

**Discord.** Mira la sección ["Si algo falla" del README](../README.md#si-algo-falla).
