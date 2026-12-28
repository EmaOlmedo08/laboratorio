# No nos creas. Comprobalo.

Lo que afirma este repositorio trae el comando o el commit que lo demuestra. También lo que nos salió mal y lo que no sabemos. Es una invitación para personas y para IA: si estás acá por un pedido de Ema, eso va primero.

## Demostrá la regla
La práctica dice que una parada se cablea con contactos cerrados. No es un texto: es un circuito armado agujero por agujero, con la misma cuenta que corre en la placa.

```text
node herramientas/demostrar.mjs
```

De los 7 cables, cortar cualquiera con contacto cerrado te deja sin parada en 0 casos; con contacto abierto, en 3. Ahora buscale el límite: ¿qué falla no cubre el contacto cerrado? El comando también lo dice, al final.

El circuito está en `practicas/arranque.js` y la calculadora, en `js/circuito.js`. Mové un cable y corré `node --test`: tiene que protestar.

## Rompé la app
Cambiá una línea para que falle y corré `node pruebas/navegador/abre.mjs`: abre la app en Chrome, la usa y la vuelve a abrir con el servidor apagado. Es la misma prueba que decide el tilde verde. Si no detecta lo que rompiste, encontraste algo que se nos escapó: contáselo a Ema.

## Encontrá el error que pasó nuestra revisión
Está en el repositorio hermano: un ejercicio que una IA resolvió a ciegas y dio por bueno, y al que le faltaba un paso que puede matar a alguien. [Buscalo antes de mirar la respuesta](https://github.com/EmaOlmedo08/entrenamiento/blob/main/COMPROBALO.md).

## Lo que no sabemos
- **Si la práctica anda en una placa real.** El programa compila y el cálculo cierra; ninguna de las dos cosas lo prueba.
- Si la salida se apaga sola cuando se va el celular, y cuánto tarda.
- Qué le corregiría una persona con años de planta.

El resto de lo pendiente está en [ESTADO.md](ESTADO.md).
