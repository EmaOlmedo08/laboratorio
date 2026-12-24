# M.E.W.A. Lab
Laboratorio de mecatrónica en casa: placas que se manejan desde el celular, inventario y proyectos. Es de Ema, que hoy tiene solo un celular Android.

## Antes de tocar algo
Leé ESTADO.md. Para probar un relé, seguí guias/probar-un-rele.html. Los comandos y qué hace cada archivo están en README.md.

## Reglas
- Todo sirve desde el celular, sin internet y sin IA. Una PC suma, no es requisito. La excepción es cargar el programa por primera vez, que necesita internet.
- La red de la placa y su página piden clave. Las claves van en placa/secrets.yaml, que no se sube. El programa compilado (`.bin`) las lleva adentro: tampoco.
- Toda salida queda apagada al arrancar, al cortarse la luz y al perder conexión. Se resuelve en el circuito y se prueba en la placa: que compile no lo demuestra.
- Nada de 220 V.
- El stock cambia solo con un movimiento registrado: la cantidad es siempre la suma de los movimientos. Los datos se pueden exportar en CSV.
- Un cambio nunca borra el inventario guardado. Si cambia el formato, se suma un paso en `MIGRACIONES` (js/datos.js) y se prueba con una copia del formato anterior. Sumar un campo opcional no es cambiar el formato; quitar, renombrar o darle otro sentido a uno que ya existe, sí.
- Lo que se guarda en el teléfono lleva el prefijo `laboratorio`: otras apps pueden compartir la misma dirección web.
- La app es HTML, CSS y JavaScript sin dependencias. Todo cambio termina con `node herramientas/sellar.mjs`; si no, el celular sigue mostrando la versión vieja.
- La placa se maneja desde su propia página y la app la enlaza. Manejarla desde la app está sin probar en Android (ESTADO.md).
- La IA consulta. Si algún día acciona, es con una lista cerrada y una persona que confirma.
- En pantalla: castellano rioplatense simple, un botón principal por pantalla, nada de menos de 44 px para tocar y ningún estado que se distinga solo por el color.
- Nada personal en el repositorio, tampoco en el historial. Antes del primer commit mirá `git config user.email`: tiene que ser la dirección `…@users.noreply.github.com` de la cuenta que publica, no un correo real.

## Terminado quiere decir
Compila o pasan las pruebas (`node --test` y `node pruebas/navegador/uso.mjs`), se dijo qué se probó en una placa real y qué no, y ESTADO.md quedó al día.

## Preguntale a Ema antes de
Accionar algo físico, publicar, sumar un servicio pago o cambiar de rumbo.
