# Cómo está hecho y cómo se trabaja

La app es HTML, CSS y JavaScript, sin dependencias ni servidor. La placa usa [ESPHome](https://esphome.io).

## Comandos de la app
No hay nada que instalar aparte de [Node](https://nodejs.org) 22 o más nuevo. Las pruebas en navegador usan Chrome.

| Para | Comando |
|---|---|
| Verla en la PC | `node herramientas/servidor.mjs` y abrir http://localhost:8123 |
| Pruebas rápidas | `node --test` |
| Comprobar que abre, se usa y anda sin conexión | `node pruebas/navegador/abre.mjs` (menos de medio minuto) |
| Probar el botón «Instalar» en todas sus situaciones | `node pruebas/navegador/instalar.mjs` |
| Usarla de punta a punta en pantalla de celular y sin conexión | `node pruebas/navegador/uso.mjs` (varios minutos; con `uso.mjs fotos parte1,parte2` guarda capturas y corre solo esas partes) |
| Ver qué pasa al cortar cada cable de la práctica | `node herramientas/demostrar.mjs` |
| Rehacer las imágenes de GitHub y de WhatsApp | `node herramientas/imagenes.mjs`, si cambió el aspecto |
| Dejar lista la versión para publicar | `node herramientas/sellar.mjs` |

Las pruebas en navegador aceptan `TEMA=light` o `TEMA=dark` y `ANCHO=288`: el aspecto se comprueba de día, de noche y en un teléfono con la letra grande.

**El aspecto** sigue una sola regla, la misma en las dos apps (final de `estilo.css`): lo que se aprieta sobresale, lo que se lee es una chapa, lo que se escribe es un hueco y lo que se mide va en pantalla oscura. El color nunca va solo.

**Sellar** recalcula la versión de la copia sin conexión. Si no se hace, los celulares siguen con la anterior; `node --test` avisa.

Cada pull request y cada cambio en `main` corren solos `node --test` y `abre.mjs` en GitHub (`.github/workflows/probar.yml`): el tilde verde quiere decir que la app abre, se usa y anda sin conexión. El recorrido completo (`uso.mjs`) y compilar la placa no: van a mano.

## Qué hace cada archivo
- `js/datos.js`: las cuentas del inventario, las copias y las salidas. Sin pantalla.
- `js/app.js` y `js/base.js`: las pantallas.
- `cargar.html`, `js/cargar.js` y `cargador/`: la carga por cable. `cargador/` es [ESP Web Tools](https://esphome.github.io/esp-web-tools/) 10.5.2 sin cambios, con su licencia Apache 2.0.
- `practicas/arranque.js`: la práctica como datos: piezas, cables, pasos, diagnóstico y regla. Otra práctica sería otro archivo.
- `js/circuito.js`: la calculadora que arma el circuito agujero por agujero. `js/protoboard.js` lo dibuja y `js/banco.js` son sus pantallas.
- `js/pieza.js`: el dibujo de cada pieza, que sale de su nombre.
- `guias/`: armar la placa y probar un relé, se leen sin internet.
- `placa/`: el programa de la ESP32 y cómo compilarlo.
- `sw.js`: la copia sin conexión. La escribe `sellar.mjs`; la lista y la versión no se tocan a mano.
- `herramientas/`: servidor local y sellado. `pruebas/`: las rápidas y, en `navegador/`, la app usada en Chrome.
- `letras/`: Barlow Semi Condensed 1.408, normal y seminegrita, para títulos, botones y números. Sale de [Google Fonts](https://github.com/google/fonts/tree/main/ofl/barlowsemicondensed) y está recortada con fontTools a las letras latinas y los símbolos técnicos; lo que falte sale con la letra del teléfono. Licencia libre OFL, en `letras/OFL.txt`.

## Compilar el programa de la placa
Hace falta una PC con Python 3. En Windows, copiá `placa/secrets.ejemplo.yaml` como `placa/secrets.yaml`, poné tus claves y corré en PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File placa\compilar.ps1
```

La primera vez baja unos 4 GB a `C:\esphome-ema`. Deja dos archivos en `placa\salida`: `lab.factory.bin` para la primera carga por cable y `lab.ota.bin` para actualizar después desde la página de la placa. **Los dos llevan tus claves adentro: no los publiques.** Con `-SoloRevisar` mira el programa sin compilar.

En Linux o Mac: `pip install esphome==2026.12.2` y `esphome compile placa/primer-programa.yaml`.

**Para comprobar que compila sin tener las claves** (una IA en la nube, por ejemplo): copiá `placa/secrets.ejemplo.yaml` como `placa/secrets.yaml` y compilá. Sirve como prueba; ese archivo no se carga en la placa, porque llevaría claves de ejemplo.

## Publicarla
En GitHub: Settings → Pages → «Deploy from a branch» → `main`, carpeta `/ (root)`. La dirección queda atada al inventario guardado: si cambia, hay que pasar la copia a mano. Cada cambio que entra en `main` se publica solo en unos minutos.
