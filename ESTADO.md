# Estado

**Al 28/12/2026.** La app anda y está publicada en https://emaolmedo08.github.io/laboratorio/. La primera práctica, arranque y parada de un motor, se puede hacer en el dibujo. **Nada se probó todavía en una placa real ni en un celular de verdad.**

## Qué sigue
1. Instalar la app y hacer la práctica en el dibujo.
2. Cargar las primeras 10 piezas, una sola caja.
3. Con la placa: cargarle el programa, armar la práctica y anotar acá qué placa es y qué pasó en cada corte. Recién ahí la portada deja de decir «Falta probarla».
4. Después, el relé, con las tres pruebas de la guía.
5. A las dos semanas, ver si el inventario y la práctica se usan. Lo que no se usa se saca, y sin eso no se hace una segunda práctica.

## Qué anda
Comprobado en Chrome con pantalla de celular (288, 360 y 412 px), de día y de noche, sin internet y con el servidor apagado.
- **Banco:** la práctica paso a paso, con la placa o en el dibujo. Lo que se contesta queda guardado y entra en la copia.
- **Piezas y proyectos:** cargar, mover, reservar, qué falta, lista de compras, copia, planilla CSV y consulta para Gemini.
- **Guías** de armado y de relé. La de armado la siguieron en el papel dos IA en el lugar de un principiante; falta una persona.
- **Programa de la placa:** compila con ESPHome 2026.12.2 y usa el 45 % del espacio.

## Qué no se probó
- **La placa entera:** que cree la red, que la página abra en un celular, que el sensor mida y que la práctica haga lo que dice el cálculo.
- **Que la salida que se maneja desde el celular se apague al irse el celular.** El programa espera 10 segundos sin nadie conectado, pero la placa puede tardar más en notarlo. Hay que medirlo.
- **La carga por cable desde Android.** ESP Web Tools la sumó en noviembre de 2026 y consta que la probó su autor. Acá se vio que la página reconoce el archivo, sin placa.
- **El relé:** la guía sale de cómo trabajan estos módulos.
- **En un celular real:** instalarla, y si el fondo claro se lee al sol.
- **Cambiar la app con Antigravity:** los pasos de [docs/cambiar-con-ia.md](docs/cambiar-con-ia.md) salen de su guía oficial.

## Decisiones, para no reabrirlas sin un motivo
- **La placa crea su propia red.** Así anda sin router, sin internet y sin PC. Por eso el programa no lleva `api:` ni redes externas: ESPHome reinicia la placa cada 15 minutos si espera a alguien que no está.
- **El inventario es propio** porque ninguna opción para celular de las que se miraron tenía movimientos y reservas. Con el CSV se puede pasar a Homebox o Part-DB cuando haya PC.
- **En la práctica mandan los pulsadores,** no el celular. La salida igual queda apagada al arrancar y al volver la luz.
- **Un puente de cable hace de contacto cerrado,** porque los pulsadores comunes son abiertos. Un solo programa sirve para los dos casos.
- **Primero LED y sensor.** El relé entra cuando pase las tres pruebas.
- **La IA solo consulta,** con el inventario pegado en el chat.
- **Manejar la placa desde la app** queda para probar con una placa: Chrome lo permite pidiendo permiso, pero no consta que ande en Android, y ESPHome lo rechaza si no se configura.
