# Estado

**Al 28/12/2026.** La app está completa y probada en Chrome con pantalla de celular (360 y 288 px). Está publicada en https://emaolmedo08.github.io/laboratorio/ y ahí se comprobó, también sin internet. Falta instalarla en un celular de verdad. El programa de la placa compila. Todavía no se probó nada en una placa real.

## Qué anda
- **Inventario:** cargar, buscar, movimientos, reservar para proyectos, qué falta, lista de compras (en Proyectos), copia, planilla CSV y consulta para pegar en Gemini. Comprobado sin conexión, con el servidor apagado.
- **Las piezas se ven por caja,** con un dibujo que sale del nombre: una resistencia de 330 Ω muestra sus bandas de color. Si el valor no se entiende, no dibuja bandas. Sin piezas cargadas, la pantalla propone empezar por una sola caja.
- **Guías** de armado y de prueba de relé, que se leen sin internet. La de armado la siguieron en el papel dos IA en el lugar de un principiante, y se corrigió después de cada una. Falta que la siga una persona.
- **Programa** `placa/primer-programa.yaml`: compila con ESPHome 2026.12.2, sin errores. Usa el 45 % del espacio de la placa.

## Qué no se probó
- **La placa entera:** que cree la red, que la página abra en un celular, que el LED prenda y que el sensor mida.
- **Que la salida se apague al irse el celular.** El programa espera 10 segundos sin nadie conectado, pero la placa puede tardar más en notar que un celular se fue. Hay que medirlo.
- **La carga por cable desde Android.** ESP Web Tools la incorporó en noviembre de 2026 y consta que la probó su autor. Acá se comprobó que la página reconoce el archivo y arma el cargador, sin placa.
- **El relé:** la guía sale de cómo trabajan estos módulos, no de una prueba.
- La app en un celular real.
- Cambiar la app desde el celular con Antigravity: los pasos de [docs/cambiar-con-ia.md](docs/cambiar-con-ia.md) salen de su guía oficial, no de una prueba.

Desde el 28/12/2026 la app ofrece instalarse con un botón, el enlace se comparte con título e imagen, y el tilde verde de GitHub comprueba que la app abre, se usa y anda sin internet (`pruebas/navegador/abre.mjs`). El botón se probó en Chrome de computadora, no en un celular.

## Qué sigue
1. Instalar la app y cargar las primeras 10 piezas.
2. Con la placa: cargarle el programa y prender el LED desde el celular. Anotar acá qué placa es, qué pasó y cuánto tardó en apagarse sola.
3. Después, el relé con las tres pruebas de la guía.
4. A las dos semanas, ver si el inventario se usa. Si no se usa, se saca.

## Decisiones, para no reabrirlas sin un motivo
- **La placa crea su propia red.** Así anda sin router, sin internet y sin PC. Por eso el programa no lleva `api:` ni redes externas: ESPHome reinicia la placa cada 15 minutos si espera a alguien que no está.
- **El inventario es propio** porque ninguna opción para celular de las que se miraron tenía movimientos y reservas. Con el CSV se puede pasar a Homebox o Part-DB cuando haya PC.
- **Primero LED y sensor.** El relé entra cuando pase las tres pruebas.
- **La IA solo consulta,** con el inventario pegado en el chat.
- **Manejar la placa desde la app** queda para probar con una placa: Chrome lo permite pidiendo permiso, pero no consta que ande en Android, y ESPHome lo rechaza si no se configura.
