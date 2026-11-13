# El proceso de CAPRI

Español · [English](PROCESS.md)

Este documento cuenta cómo ha ido creciendo CAPRI desde la base original hasta la versión actual: qué se probó, qué falló, por qué falló y cómo se arregló. El [README](../README.md) explica lo que hace hoy; aquí está el camino hasta llegar ahí. Se irá ampliando con cada cambio grande.

## Contenido

1. [El punto de partida](#1-el-punto-de-partida)
2. [Que hable](#2-que-hable)
3. [Su voz](#3-su-voz)
4. [Que te entienda](#4-que-te-entienda)
5. [Conversación](#5-conversación)
6. [Su cerebro y su personalidad](#6-su-cerebro-y-su-personalidad)
7. [League of Legends](#7-league-of-legends)
8. [Más expresiva](#8-más-expresiva)
9. [El escritorio](#9-el-escritorio)
10. [Un solo lanzador](#10-un-solo-lanzador)
11. [Apex Legends](#11-apex-legends)
12. ["Oye Capri"](#12-oye-capri)
13. [Seguridad](#13-seguridad)
14. [Su propio menú](#14-su-propio-menú)
15. [Discord](#15-discord)
16. [Repositorio, autoría y licencia](#16-repositorio-autoría-y-licencia)
17. [Dos cerebros](#17-dos-cerebros)
18. [Más fiel a la serie](#18-más-fiel-a-la-serie)
19. [Instalador y actualizaciones](#19-instalador-y-actualizaciones)
20. [Lo siguiente](#20-lo-siguiente)
21. [Resumen de errores](#21-resumen-de-errores)

## 1. El punto de partida

La base es [capri-desktop](https://github.com/mochiiwuff/capri-desktop), de mochiiwuff: una app de Electron con Capri dibujada en una ventana transparente encima del escritorio, sus animaciones y algunas funciones de escritorio. Esa base estaba pensada para acompañar a un asistente de programación y comentar lo que hacía.

Al principio llegué a instalar otra versión de Capri que circula por internet, pero no era lo que buscaba: no quería instalar la de otro, quería darle voz a la mía. Así que la desinstalé y empecé sobre la base de mochiiwuff, en mi propia carpeta.

La idea desde el principio: una compañera con la que hablar por voz en español, expresiva, que interactúe con el PC y con mis juegos, y que con el tiempo sea cada vez más lista.

## 2. Que hable

Lo primero fue que pudiera oírme y contestarme en voz alta, todo en mi PC. Para eso se usó **sherpa-onnx**, un motor que hace reconocimiento de voz y síntesis de voz en local.

- Primera versión: pulsar `Ctrl+Alt+Space`, hablar, y que ella transcribiera, respondiera en su chat y lo leyera en voz alta.
- Los modelos (oído y voz) se descargan solos la primera vez.

**Problemas:**

- **La versión 2.0 de sherpa-onnx no traía el componente que necesitaban las voces en español.** Se fijó la versión 1.13.8, que sí lo tiene.
- **Dentro de Electron, la voz fallaba con un error de memoria.** Electron no deja usar memoria creada fuera de su motor. Se arregló pidiéndole a sherpa-onnx que entregara el audio de otra forma.

## 3. Su voz

La voz ha cambiado varias veces, porque es lo primero que se nota.

1. **Piper:** la primera. Funcionaba sin internet, pero sonaba muy robótica.
2. **Kokoro:** más natural, con varias voces a elegir. Mejor, pero seguía sin sonar a ella.
3. **Efecto digital:** una segunda voz más aguda por debajo y un pequeño eco, para que sonara a "muchas mentes en una". Curioso, pero no resolvía lo principal.
4. **ElevenLabs:** una voz diseñada a partir de una descripción del personaje. Es la que usa ahora.

**Decisiones y problemas:**

- No se copió la voz de ninguna persona real. Se diseñó una voz nueva que encajara con el personaje.
- **Al principio, la voz de ElevenLabs no funcionaba aunque la clave estuviera bien puesta.** La función que hacía las peticiones a internet perdía por el camino las cabeceras, y con ellas la clave. Una vez arreglado, funcionó a la primera.
- **Lección de seguridad:** una clave de API nunca se pega en ningún chat ni documento, solo en el menú de Capri. Si se escapa, se borra y se crea otra.

## 4. Que te entienda

Este ha sido uno de los puntos más difíciles: que entienda bien lo que digo.

1. **Parakeet:** el primer oído. Detectaba el idioma solo, y a veces se equivocaba: frases en español acababan transcritas como si fueran francés.
2. **Canary:** con el idioma fijado en español. En las pruebas entendía mejor que otras opciones locales del mismo tamaño. Además se añadió una corrección para su nombre, que el oído escribía como "Capi", "Cabri" o "Gapri".
3. **ElevenLabs Scribe:** para lo que le dices una vez la has llamado, mucho más preciso con voz baja, gallos o frases a medias. El oído local se queda para escuchar su nombre, así que mientras espera no sale nada del PC.

También se le enseñó a interpretar lo que querías decir aunque la transcripción saliera mal, en vez de contestar a la palabra equivocada.

**Pendiente:** comprobar en el PC real que el oído en la nube se está usando de verdad, porque solo se ha probado con una simulación.

## 5. Conversación

- **Micro abierto (`Ctrl+Alt+M`):** hablas, contesta y vuelve a escucharte, sin pulsar nada en cada frase. También se añadió un botón MIC en su chat.
- **Interrumpirla:** si hablas mientras ella habla, se calla y te escucha.
- **Respuestas más cortas:** al principio hablaba demasiado y a veces decía cosas sin sentido. Se limitó la longitud de las respuestas por voz y se ajustó su forma de hablar.
- **Pausas:** se alargó el tiempo de espera para que no te corte si haces una pausa para pensar.

## 6. Su cerebro y su personalidad

Al principio el cerebro era **gemma3:12b** en Ollama, en local (ahora son dos, ver el capítulo 17).

- **Fuera la parte de asistente de programación.** La base comentaba lo que hacía un asistente de programación; se cambió para que fuera una compañera y no mencionara nada de eso.
- **Un error que rompió el chat:** al reescribir su personalidad se borró sin querer una función que construía sus instrucciones, y el chat dejó de responder. El LoL seguía funcionando porque usa otro camino, lo que despistó un poco. Se recuperó la función de una versión anterior.
- **Memoria:** cada pocos turnos apunta cosas que le cuentas sobre ti y las recuerda en otras conversaciones.
- **Datos reales:** para preguntas de datos puede consultar Wikipedia antes de contestar.
- **Pícara y burlona:** se reescribió su personalidad para que se meta contigo, sea chulita y no suene a asistente.
- **Sin notas de relleno:** se quitó una nota que aparecía debajo de su chat.

**Siguiente paso:** dos cerebros, uno ligero mientras juegas y uno más listo cuando no hay juego abierto. Está en el capítulo 17.

## 7. League of Legends

Capri se conecta al cliente de LoL por la conexión local que abre el propio cliente.

1. **Primera versión:** aceptar la partida, banear y pickear por voz, confirmando en el cliente antes de decir que estaba hecho.
2. **El draft fallaba:** el baneo no se aplicaba durante la fase de planificación, y a veces el cliente tardaba en confirmar. Se añadió la lectura de la fase del draft, esperar a la confirmación del cliente y reintentar en el turno correcto.
3. **Motivos de fallo:** si no puede, dice por qué (se acabó el tiempo, ya estaba baneado o el cliente no la dejó).
4. **El dictado escribía mal los verbos:** "vanea" en vez de "banea", "piquea" en vez de "pickea". Se aceptaron esas formas.
5. **Nombres por sonido:** "van ea Apopi" acabó siendo un baneo a Poppy. Se pegan los verbos partidos y se comparan los nombres por cómo suenan.

## 8. Más expresiva

Se crearon escenas combinando sus animaciones, efectos y sonidos: un rayo al aceptar la partida, cortes y todos sus ojos al banear, su victoria al fijar un pick, mareos cuando algo sale mal, saltos si le dices algo bonito, miradas si la insultas.

**Problema:** algunos efectos tenían que seguir su cabeza mientras se movía y se quedaban clavados en el sitio donde empezaban. Se les pasó su posición en cada momento en vez de una posición fija.

## 9. El escritorio

- **Sentarse en los iconos:** el primer intento leía los iconos con la accesibilidad de Windows, pero en Windows 11 devolvía cero iconos. Se cambió a preguntar directamente a la lista de iconos del escritorio.
- **Un nombre repetido en el script:** en PowerShell, una variable chocaba con un parámetro del mismo nombre y rompía la lectura. Se renombró.
- **Teletransportes que no llegaban:** si estaba ocupada, el salto pendiente se perdía. Se añadió una cola que lo hace en cuanto queda libre.
- **La barra de tareas:** descansaba sentada en la barra, pero con la barra en ocultación automática se quedaba cortada por la mitad. Se sustituyó por un rincón a la derecha o a la izquierda.

## 10. Un solo lanzador

Se creó un acceso directo único con su icono que abre CAPRI sin ventana de consola y siempre con la última versión de la carpeta.

**Problema:** al intentar crear un instalador, el comando falló porque se ejecutó desde la carpeta de Windows y no desde la del proyecto. Al final el acceso directo resultó más práctico que un instalador.

## 11. Apex Legends

1. **Primera versión:** capturar la esquina inferior izquierda de la pantalla, encontrar la barra de vida y leer vida y escudo solo por las barras, sin números. Se sienta encima del HUD y se aparta si le dices que te disparan. Mientras mira la pantalla se excluye de las capturas para no leerse a sí misma.
2. **No detectaba el juego:** abierto desde la app de EA, la ruta del juego no coincidía con lo esperado. Se añadió la detección por el nombre del proceso del juego y la orden "modo Apex".
3. **Avisos sin motivo:** repetía que te estaban disparando sin parar y anunciaba el color del escudo varias veces. Se suavizaron las lecturas (cuatro iguales seguidas antes de creérselas), el escudo se lee por segmentos, el color se anuncia una sola vez y hay unos segundos de calma al empezar.
4. **Qué avisar:** al final se decidió que solo avise cuando de verdad bajan la vida o el escudo, sea por disparos o por la tormenta, con frases neutras.

## 12. "Oye Capri"

Para poder hablarle jugando con mando, sin teclado.

1. **Frases estiradas:** al principio medía las pausas con el reloj, y con el PC ocupado las frases se alargaban o se cortaban. Se cambió a contar trozos de audio.
2. **Audio estropeado:** se abrían dos veces el micro a la vez y el sonido llegaba mezclado. Se evitó que el micro se abriera dos veces.
3. **No respondía:** venía apagado en el menú y descartaba las frases largas. Ahora está siempre activo, abre una conversación seguida como `Ctrl+Alt+M`, no quita el foco al juego, reconoce más formas de decir su nombre y vuelve a esperar tras una despedida o medio minuto de silencio.

## 13. Seguridad

Con una base estable, se revisó qué guardaba y qué dejaba abierto.

- **Claves en texto normal:** la clave de ElevenLabs estaba en un archivo de ajustes sin cifrar. Ahora claves, memoria, conversaciones y recordatorios se cifran con la cuenta de Windows.
- **Atada al PC:** si alguien copia su carpeta a otro ordenador, no arranca. Antes se probó un modo para llevarla en un USB, pero se quitó porque no encajaba con esto.
- **Grabaciones:** las grabaciones de diagnóstico se borran si esa opción está apagada.
- **Puerto cerrado:** la base dejaba abierto un puerto local para el asistente de programación. Como ya no se usa, se cerró.
***REMOVED***

Conclusión honesta de la revisión: si el PC ya tiene un virus, ningún programa está a salvo del todo. Lo que más protege es el propio Windows.

## 14. Su propio menú

El clic derecho abría el menú gris de Windows. Se hizo un menú propio con su estilo, con "Menú principal" (todas las opciones en la misma caja), "Ocultar a Capri" y "Cerrar Capri".

**Problema:** una vez el menú se quedó bloqueado en pantalla y no se podía pulsar. Windows había vuelto a hacer la ventana transparente al ratón con el menú abierto, así que los clics lo atravesaban. Ahora, mientras el menú está abierto, la ventana vuelve a pedir los clics cada segundo.

## 15. Discord

La idea: que Capri esté en las llamadas, sepa quién hay y hable por mi micro.

1. **Leer quién está:** el primer intento no encontraba nada. Discord solo mostraba siete cajas vacías porque tiene apagada la accesibilidad. Abriéndolo con una opción especial aparece todo, así que Capri ajusta los accesos directos de Discord para que siempre se abra así.
2. **Nombres limpios:** junto a la gente aparecían la duración de la llamada y la actividad del canal. Se filtraron.
3. **Su voz en la llamada:** con VB-CABLE, un micro virtual. Tu voz entra al cable gracias a la opción "Escuchar este dispositivo" de Windows, y la suya se envía al mismo cable.
4. **Silenciarse no es llegar:** al silenciarme, Capri saludaba como si hubiera entrado alguien nuevo. Ahora lo reconoce y dice que te has silenciado.
5. **Volumen:** se oía muy alta. Ahora tiene volumen separado para mí y para la llamada.
6. **Llamadas con una persona:** también funcionan, no solo los canales de servidor.

De paso, si su cerebro (Ollama) está dormido al abrir CAPRI, ahora lo arranca ella sola.

## 16. Repositorio, autoría y licencia

- Copia de seguridad en un repositorio propio de GitHub.
- README propio, en español y en inglés, con capturas y diagramas.
- La licencia mantiene el aviso obligatorio de mochiiwuff y añade el mío: quien use CAPRI tiene que dar crédito a los dos y no puede ganar dinero con ella.
- El repositorio y su historial no contienen datos personales ni nombres de otras personas.

## 17. Dos cerebros

Con gemma3:12b cargado y Apex abierto no cabía todo en la gráfica y el juego perdía FPS. Así que Capri tiene ahora dos cerebros y cambia sola entre ellos.

1. **Medir la gráfica:** con un script propio se midió cuánta memoria usan Apex y el LoL en partida. Apex se queda con unos 4 GB y deja unos 3,5–4 GB libres; el LoL usa unos 3 GB.
2. **Probar cerebros:** otro script les hace a varios modelos las mismas seis preguntas en español (burla, charla, alegría, un problema de cuentas, una explicación y un mensaje de bajón) y mide cuánto tardan, a qué velocidad escriben y cuánto ocupan.

| Modelo | Velocidad | Español | Cuentas | Veredicto |
|---|---|---|---|---|
| gemma4:12b | 99 | El más natural | Bien | Para charlar |
| qwen3.5:9b | 93 | Bien, pero se enrolla | Bien | Segunda opción |
| gemma4:e4b | 145 | Bien y corto | Mal | Para jugar |
| qwen3.5:4b | 140 | Roto | Mal | Descartado |
| gemma3:12b | 72 | Bien | Bien | Jubilado: lento y pesado |

3. **El cambio automático:** cuando hay un juego delante, saca de la gráfica el cerebro grande (unos 7 GB) y carga el ligero (unos 3 GB). Al salir del juego espera 5 minutos, para que mirar Discord a mitad de partida no cuente, y vuelve al grande.
4. **Sin pensar en voz alta:** Gemma 4 razona por escrito antes de contestar y tardaba mucho. Ahora contesta directamente.

Desde el menú, en Modelo de IA, se puede apagar el cambio o elegir otro cerebro para jugar.

## 18. Más fiel a la serie

Se buscó todo lo que hay sobre Capri en Edgerunners 2 (críticas, transcripciones, la actriz que la dobla en inglés) para que se parezca más a la de la serie y nada a una asistente.

- **Caprichosa, como su nombre (Capricornio):** traviesa, infantil, se aburre rápido y cambia de humor en un segundo. Se ríe del caos, suelta un "¡cállate!" y se enfurruña si la ignoras.
- **Una amiga, no una asistente:** si le preguntas qué es, contesta como un constructo, un fantasma en un chip hecho de muchas mentes.
- **Tacos sin cortarse** cuando pegan.
- **Motes burlones**, como el "Blue" que le pone a D. Los cariñosos siguen fuera.

## 19. Instalador y actualizaciones

Para que cualquiera pueda usar CAPRI sin saber programar, ahora se instala como una app normal y se actualiza sola.

1. **El instalador.** Se genera con electron-builder, que ya venía en el proyecto. Muestra la licencia para aceptarla (así los créditos salen al instalar), deja elegir carpeta, no pide permisos de administrador y crea los accesos directos y el desinstalador.
2. **Lo construye GitHub, no mi PC.** Cada vez que publico una release, GitHub Actions crea el instalador a partir del código del repositorio y lo sube a esa release con su huella SHA-256. Así cualquiera puede comprobar que el archivo es el que salió del código, y es imposible que se cuele algo de mi PC. Antes de darlo por bueno revisé qué va dentro: solo el código, las imágenes y los sonidos.
3. **Sin firmar, a propósito.** Firmar el instalador quitaría el aviso azul de Windows, pero exige verificar una identidad real y el certificado la mostraría a todo el que instale. El manual explica qué hacer con el aviso y cómo comprobar la huella.
4. **Arreglos para la versión instalada.** El vínculo con el PC se guardaba dentro del paquete de la app, donde no se puede escribir; ahora va con sus ajustes, y sobrevive a las actualizaciones. Su ayudante del primer arranque ofrecía modelos antiguos; ahora ofrece gemma4:12b y, al terminar, descarga también gemma4:e4b para jugar.
5. **Actualizaciones.** Con electron-updater, la versión instalada mira las Releases al abrirse y cada 6 horas. Si hay versión nueva, Capri lo dice a su manera con dos botones (Actualizar o Luego). Descarga solo lo que cambia, con una barra, y se instala al reiniciarla o la próxima vez que se cierre. Nunca se actualiza sin preguntar, y se puede apagar en su menú. Solo consulta GitHub; no envía nada del usuario.
6. **Manual de instalación** en los dos idiomas, para alguien que acaba de descubrir el repositorio: qué necesita, descargar, instalar, su cerebro, ElevenLabs, Discord, juegos, comprobar, actualizar y desinstalar.
7. **Dependencias limpias.** GitHub avisó de un fallo en una librería que solo usan las herramientas de compilación. No afectaba a Capri, pero se forzó su versión corregida y ahora no hay ningún aviso.

## 20. Lo siguiente

- Más personalidad: más vocabulario, más estilo y más memoria de la conversación.
- Discord, segunda parte: que oiga a los demás y les conteste.
- Reproductor de música propio.
- Minecraft.

## 21. Resumen de errores

| Error | Causa | Solución |
|---|---|---|
| Las voces en español no cargaban | sherpa-onnx 2.0 quitó un componente | Fijar la versión 1.13.8 |
| La voz fallaba dentro de Electron | Electron no acepta memoria creada fuera de su motor | Entregar el audio de otra forma |
| Transcribía español como francés | El oído adivinaba el idioma | Canary con el idioma fijado |
| La voz de ElevenLabs no sonaba | La clave se perdía en la petición | Pasar bien las cabeceras |
| El chat dejó de responder | Se borró una función al reescribir la personalidad | Recuperarla de una versión anterior |
| No baneaba en el draft | Lo intentaba en la fase de planificación | Leer la fase, esperar confirmación y reintentar |
| No veía los iconos | La accesibilidad de Windows 11 devolvía cero | Preguntar a la lista de iconos directamente |
| Se quedaba cortada por la mitad | Barra de tareas en ocultación automática | Descansar en un rincón |
| No detectaba Apex | Ruta distinta desde la app de EA | Detectar por el proceso del juego |
| Avisos falsos en Apex | Lecturas sueltas y repetición del color | Suavizar, leer por segmentos, avisar solo de bajadas reales |
| "Oye Capri" cortaba mal | Pausas medidas con el reloj | Contar trozos de audio |
| Audio mezclado | El micro se abría dos veces | Evitar la doble apertura |
| Menú bloqueado | Windows volvía la ventana transparente al ratón | Pedir los clics cada segundo |
| Discord no mostraba nada | Accesibilidad apagada en Discord | Abrir Discord con la opción especial |
| Saludaba al silenciarme | El silencio cambiaba el nombre en la lista | Reconocer el silencio aparte |
| Apex perdía FPS con Capri abierta | El cerebro y el juego no cabían juntos en la gráfica | Dos cerebros con cambio automático |
| Gemma 4 tardaba mucho en contestar | Pensaba por escrito antes de responder | Pedirle que conteste directamente |
| El vínculo con el PC no se guardaba en la versión instalada | Se escribía dentro del paquete de la app | Guardarlo con sus ajustes |
| Un script de GitHub no creaba un issue | PowerShell 5 rompe las comillas dobles al pasarlas a otro programa | Usar comillas «» en el título |
| Aviso de seguridad en las dependencias | Una librería vieja en las herramientas de compilación | Forzar su versión corregida |
