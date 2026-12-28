# M.E.W.A. Lab

Tu laboratorio de mecatrónica en casa, manejado desde el celular y sin internet.

### 📱 [Abrir la app](https://emaolmedo08.github.io/laboratorio/)

![Las piezas por caja, una pieza con sus movimientos y un proyecto con lo que le falta](docs/portada.png)

- **Tus piezas,** ordenadas por caja, con lo que entró, salió o se rompió.
- **Tus proyectos:** reservan lo que necesitan y te dicen qué falta comprar.
- **La placa:** una ESP32 que crea su propia red wifi, para prender, apagar y medir desde el celular. Sin router ni PC.

Todo es de baja tensión. Acá no hay nada para conectar a 220 V.

## Instalarla
1. Abrí [la app](https://emaolmedo08.github.io/laboratorio/) en Chrome, con internet.
2. Tocá los tres puntitos de Chrome → «Agregar a la pantalla principal» → «Instalar».
3. Empezá por una sola caja, unas 10 piezas.

El inventario queda solo en ese teléfono. Guardá una copia por semana desde Más.

¿Da error 404? Falta prender la página, una sola vez: [entrá acá](https://github.com/EmaOlmedo08/laboratorio/settings/pages#pages-source-label) desde Chrome con tu cuenta abierta, tocá «None», elegí *main* y tocá «Save». Tarda unos minutos.

## ¿Qué querés hacer?
| | |
|---|---|
| Poner en marcha la placa | En la app, Placa. En orden: cargarle el programa, armarla y, después, probar un relé. El archivo `lab.factory.bin` y las claves te llegan aparte, en privado |
| Preguntarle a la IA qué armar | En la app: Más → «Armar la pregunta», y la pegás en Gemini |
| Cambiar o arreglar la app | [Con una IA, desde el celular](docs/cambiar-con-ia.md): pasos y pedidos para copiar |
| Saber qué falta y qué sigue | [Estado del proyecto](ESTADO.md) |
| Meterte en el código o compilar la placa | [Cómo está hecho](docs/codigo.md) |

**Los archivos `.bin` y las claves de la placa no se suben acá:** este repositorio es público.

Si usás una IA que entra al repositorio, las reglas del proyecto las lee de [AGENTS.md](AGENTS.md).
