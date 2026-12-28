# Cambiar la app con una IA, desde el celular

No hace falta saber programar ni tener PC. Vos pedís y probás; la IA escribe el código y lo revisa.

**Un chat común no alcanza** (Gemini, ChatGPT): no puede tocar estos archivos. Hace falta una IA que entre al repositorio. La opción gratis para Android es **Antigravity**, de Google. Pide Android 14 o más nuevo y ser mayor de 18, y tiene un tope de uso por semana.

## La primera vez
1. Instalá [Antigravity](https://play.google.com/store/apps/details?id=com.google.android.apps.antigravity) y entrá con tu cuenta de Google.
2. Tocá el cuadro de abajo, donde se escribe. En «Devices» tiene que decir **Remote**: así trabaja en la nube y no en tu teléfono.
3. Abrí el selector de proyecto, conectá tu GitHub y elegí **laboratorio**, rama **main**.

La app es nueva (21/12/2026) y estos pasos salen de su [guía oficial](https://antigravity.google/docs/mobile/getting-started/): no los probamos en un celular. Si un botón se llama distinto, buscá el parecido. En Settings podés apagar que Google use tus datos.

**Para preguntar qué armar con tus piezas no hace falta nada de esto:** en la app, Más → «Armar la pregunta», y la pegás en Gemini.

**Los cambios en el programa de la placa no llegan solos.** Aceptar el pull request guarda el cambio, pero la placa sigue igual hasta que alguien, con una PC, arme el archivo nuevo ([cómo](codigo.md#compilar-el-programa-de-la-placa)) y vos se lo cargues desde el celular.

## Cada vez que quieras un cambio
1. **Pedilo.** Copiá uno de los pedidos de abajo, cambiá lo que está entre corchetes y mandalo. Un cambio por conversación.
2. **Leé lo que te contesta.** Tiene que decirte qué cambió, si las pruebas pasaron y qué no pudo probar.
3. **Aceptalo.** La IA deja una propuesta en [Pull requests](https://github.com/EmaOlmedo08/laboratorio/pulls). Entrá desde Chrome con tu cuenta de GitHub abierta, esperá el tilde verde ✅, tocá «Merge pull request» y después «Confirm merge». Si hay una cruz roja ❌, no la aceptes: decile a la IA «las pruebas fallaron, arreglalo».
4. **Probalo.** A los pocos minutos abrí M.E.W.A. Lab con internet: cuando aparezca «Hay una versión nueva de la app», tocá «Actualizar». Tu inventario no se borra; igual, antes de un cambio grande guardá una copia desde Más.

## Pedidos para copiar

**Algo anda mal**
```text
Algo anda mal: [qué tocaste, qué esperabas y qué pasó].
Leé AGENTS.md, encontrá la causa y arreglala. Si se puede, sumá una prueba para que no vuelva. Entregámelo como pull request.
```

**Tengo una idea**
```text
Quiero que la app [qué querés y para qué te serviría].
Leé AGENTS.md. Antes de escribir código, decime en pocas líneas cómo lo harías y qué podría empeorar, y esperá mi ok.
```

**Ya probé la placa**
```text
Probé la placa: es una [modelo], hice [qué paso de la guía] y pasó [qué viste, con números si mediste].
Leé AGENTS.md. Anotalo en ESTADO.md, corregí la guía si algo no coincidía y decime qué pruebo después.
```

**Sumar un sensor o una salida a la placa**
```text
Quiero agregar a la placa [componente y modelo]. Tengo [qué piezas].
Leé AGENTS.md. Decime primero cómo se conecta, qué tensión y corriente lleva cada pata y qué pasa si se corta la luz, con la fuente. Esperá mi ok antes de cambiar el programa, y recordame qué falta para que llegue a la placa.
```

**No sé por dónde seguir**
```text
Leé AGENTS.md y ESTADO.md. Decime en palabras simples qué anda, qué falta probar y cuál es el próximo paso que más me conviene, con el porqué. No cambies nada.
```

**Quiero entender cómo está hecha**
```text
Leé AGENTS.md y docs/codigo.md. Explicame cómo funciona [una parte de la app] como a un técnico que recién empieza a programar, señalando en qué archivo está. No cambies nada.
```


## Si algo sale mal
- **La IA no puede crear la propuesta.** Pedile: «Subí los cambios a una rama nueva y pasame el enlace para abrir el pull request». Nunca le des una contraseña ni una clave.
- **Aceptaste algo y quedó peor.** Entrá a ese pull request, ya cerrado, y tocá «Revert». GitHub prepara otro que lo deshace: tocá «Create pull request» y aceptalo como los demás.
- **La app da error 404.** Falta prender la página: [entrá acá](https://github.com/EmaOlmedo08/laboratorio/settings/pages#pages-source-label), tocá «None», elegí *main* y tocá «Save».
- **El cambio no llega al celular.** Pedile: «Fijate si falta sellar y si la página se publicó». Si se publicó y no aparece, cerrá la app y volvé a abrirla con internet.
- **Se perdió o da vueltas.** Empezá una conversación nueva. Lo que sabe del proyecto está escrito acá, no en el chat.
