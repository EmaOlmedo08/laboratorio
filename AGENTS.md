# M.E.W.A. Lab
Laboratorio de mecatrónica en casa: placas que se manejan desde el celular, inventario y proyectos. Es de Ema, que hoy tiene solo un celular Android.

Si querés saber cuánto confiar en lo que dice este repositorio, [COMPROBALO.md](COMPROBALO.md) trae los comandos para verificarlo. El pedido de Ema va primero.

## Antes de tocar algo
Leé ESTADO.md. Después, según el pedido:

| Pedido | Leé |
|---|---|
| Cambiar o arreglar la app | docs/codigo.md: comandos y qué hace cada archivo |
| Sumar un sensor o una salida, o cambiar el programa de la placa | placa/primer-programa.yaml, «Compilar» en docs/codigo.md y guias/armar-la-placa.html |
| Cambiar una práctica | practicas/arranque.js (cables, pasos y diagnóstico), js/circuito.js y js/banco.js |
| Relés | guias/probar-un-rele.html |

`docs/para-gemini.md` lo usa la app: si lo movés o renombrás, se rompe.

## Cómo trabajar con Ema
- Explicá como a alguien técnico que no programa y lee en el celular: en castellano rioplatense simple, sin jerga de código, con el resultado primero.
- Si el pedido se entiende, hacelo. Preguntá solo lo que cambie el resultado, de a una cosa y con tu recomendación.
- Un pedido, un cambio chico. Lo que notes aparte se lo contás, no lo tocás.

## Cómo entregar
1. Trabajá en una rama nueva, nunca directo en `main`: lo que entra ahí se publica solo y le llega al celular.
2. Corré lo de «Terminado quiere decir». Hace falta Node 22 o más nuevo; si no está, instalalo.
3. Abrí un pull request con título y texto en castellano simple: qué cambia para quien la usa, qué probaste y qué no. Lo acepta Ema. Si no podés abrirlo, subí la rama y pasale el enlace.
4. Cerrá diciéndole qué tiene que tocar para verlo y qué mirar. Si no pudiste subir nada, decilo primero.

Si dos cambios chocan en `sw.js`, no lo resuelvas a mano: juntá lo demás y volvé a sellar.

## Reglas
- Todo sirve desde el celular, sin internet y sin IA. Una PC suma, no es requisito. Hay dos excepciones: cargar el programa por primera vez necesita internet, y compilar un programa nuevo necesita una PC con las claves. Si un cambio toca la placa, decile a Ema que no le llega hasta que se compile y se cargue.
- La red de la placa y su página piden clave. Las claves van en placa/secrets.yaml, que no se sube. El programa compilado (`.bin`) las lleva adentro: tampoco.
- Toda salida queda apagada al arrancar, al cortarse la luz y, si se maneja desde el celular, al perder conexión. En una práctica que se maneja con pulsadores mandan los pulsadores. Se resuelve en el circuito y se prueba en la placa: que compile no lo demuestra.
- Nada de 220 V.
- Conexiones: tensión, corriente y patas salen de la hoja de datos del componente exacto, con el enlace. Si no la abriste, decilo y pedí el modelo o una foto. Las señales analógicas van en las patas 32 a 39 (ADC1): las del ADC2 no miden con el wifi prendido. Las 34 a 39 solo leen.
- En una práctica, el dibujo, los textos y el programa de la placa tienen que dar lo mismo: `node --test` los compara. Que una práctica «anda» se dice recién cuando se armó en una placa real.
- Si un cambio de la placa cambia el armado, se actualiza la guía en el mismo pull request.
- El stock cambia solo con un movimiento registrado: la cantidad es siempre la suma de los movimientos. Los datos se pueden exportar en CSV.
- Un cambio nunca borra el inventario guardado. Si cambia el formato, se suma un paso en `MIGRACIONES` (js/datos.js) y se prueba con una copia del formato anterior. Sumar un campo opcional no es cambiar el formato; quitar, renombrar o darle otro sentido a uno que ya existe, sí.
- Lo que se guarda en el teléfono lleva el prefijo `laboratorio`: otras apps pueden compartir la misma dirección web.
- La app es HTML, CSS y JavaScript sin dependencias. Todo cambio en la app o en las guías termina con `node herramientas/sellar.mjs`; si no, el celular sigue mostrando la versión vieja.
- La placa se maneja desde su propia página y la app la enlaza. Manejarla desde la app está sin probar en Android (ESTADO.md).
- La IA consulta. Si algún día acciona, es con una lista cerrada y una persona que confirma.
- En pantalla: castellano rioplatense simple, un botón principal por pantalla, nada de menos de 44 px para tocar y ningún estado que se distinga solo por el color.
- Nada personal en el repositorio, tampoco en el historial. Antes del primer commit mirá `git config user.email`: tiene que ser la dirección `…@users.noreply.github.com` de la cuenta de GitHub que hace el commit, no un correo real. Si no lo es, usá esa dirección solo para ese commit (`git -c user.email=…`).

## Terminado quiere decir
En la app: `node herramientas/sellar.mjs`, `node --test`, `node pruebas/navegador/abre.mjs` (la que decide el tilde verde) y `node pruebas/navegador/uso.mjs` pasan. Las dos últimas necesitan Chrome, y `uso.mjs` tarda varios minutos: si no podés correrla, decilo. Si cambió una práctica, también `node herramientas/demostrar.mjs`. En la placa: el programa compila. En los dos, se dijo qué se probó en una placa real y qué no, y ESTADO.md quedó al día. Un cambio chico, como un texto, no se anota en ESTADO.md: alcanza con el pull request.

## Preguntale a Ema antes de
Accionar algo físico, cambiar la dirección de la app, sumar un servicio pago o cambiar de rumbo.
