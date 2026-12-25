# M.E.W.A. Lab

Laboratorio de mecatrónica en casa, manejado desde el celular. Tiene dos partes que andan sin internet:

- **La app:** inventario de piezas con movimientos (entró, salió, se rompió), proyectos que reservan lo que necesitan y dicen qué falta, y las guías para armar.
- **La placa:** una ESP32 con [ESPHome](https://esphome.io) que crea su propia red wifi y muestra una página para prender, apagar y medir. No necesita router ni PC.

Todo es de baja tensión. Acá no hay nada para conectar a 220 V.

## Usar la app en el celular
1. Abrí su dirección en Chrome. Menú de tres puntos → «Agregar a la pantalla principal» → «Instalar».
2. Abrila una vez con internet. Después ya no hace falta.
3. Cargá piezas de a pocas. El inventario queda solo en ese teléfono: guardá una copia por semana desde Más.

## Poner en marcha la placa
Las guías están en la app, en Placa, y también acá:
1. [Cargarle el programa](cargar.html), con el celular y un cable.
2. [Armar la placa](guias/armar-la-placa.html): un LED y un sensor de temperatura.
3. [Probar un relé](guias/probar-un-rele.html), antes de conectarle cualquier cosa.

## Compilar el programa de la placa
Hace falta una PC con Windows y Python 3. Copiá `placa/secrets.ejemplo.yaml` como `placa/secrets.yaml`, poné tus claves y corré en PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File placa\compilar.ps1
```

La primera vez baja unos 4 GB a `C:\esphome-ema`. Deja dos archivos en `placa\salida`: `lab.factory.bin` para la primera carga por cable y `lab.ota.bin` para actualizar después desde la página de la placa. **Los dos llevan tus claves adentro: no los publiques.** Con `-SoloRevisar` mira el programa sin compilar.

En Linux o Mac: `pip install esphome==2026.12.2` y `esphome compile placa/primer-programa.yaml`.

## Trabajar en la app
No hay nada que instalar aparte de [Node](https://nodejs.org) 22 o más nuevo. Las pruebas en navegador usan Chrome.

| Para | Comando |
|---|---|
| Verla en la PC | `node herramientas/servidor.mjs` y abrir http://localhost:8123 |
| Pruebas rápidas | `node --test` |
| Usarla de punta a punta en pantalla de celular y sin conexión | `node pruebas/navegador/uso.mjs` (varios minutos; con `uso.mjs fotos parte1,parte2` guarda capturas y corre solo esas partes) |
| Dejar lista la versión para publicar | `node herramientas/sellar.mjs` |

**Sellar** recalcula la versión de la copia sin conexión. Si no se hace, los celulares siguen con la anterior; `node --test` avisa.

- `js/datos.js`: las cuentas del inventario, las copias y las salidas. Sin pantalla.
- `js/app.js` y `js/base.js`: las pantallas.
- `cargar.html`, `js/cargar.js` y `cargador/`: la carga por cable. `cargador/` es [ESP Web Tools](https://esphome.github.io/esp-web-tools/) 10.5.2 sin cambios, con su licencia Apache 2.0.
- `letras/`: Barlow Semi Condensed 1.408, normal y seminegrita, para títulos, botones y números. Sale de [Google Fonts](https://github.com/google/fonts/tree/main/ofl/barlowsemicondensed) y está recortada con fontTools a las letras latinas y los símbolos técnicos; lo que falte sale con la letra del teléfono. Licencia libre OFL, en `letras/OFL.txt`.

## Publicarla
En GitHub: Settings → Pages → «Deploy from a branch» → `main`, carpeta `/ (root)`. La dirección queda atada al inventario guardado: si cambia, hay que pasar la copia a mano.
