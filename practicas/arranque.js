// La práctica «Arranque y parada», como datos. El dibujo, los textos, el control de cortos y el diagnóstico salen de acá.
// Si cambiás un cable o un texto, corré `node --test` y `node herramientas/demostrar.mjs`: avisan si algo dejó de coincidir.
const Y = (fila) => 30 + 14 * (fila - 1); // altura de cada fila en el dibujo
export const ARRANQUE = {
  id: "arranque", nombre: "Arranque y parada",
  gancho: "Se corta el cable de la parada. ¿El motor para o sigue? Armalo, cortalo y fijate.",
  piezas: [
    { que: "una placa ESP32", n: 1, es: /esp-?32/ },
    { que: "una protoboard", n: 1, es: /protoboard|breadboard/ },
    { que: "dos pulsadores", uno: "otro pulsador", n: 2, es: /pulsador|push ?button|\bboton(es)?\b/ },
    { que: "un LED", n: 1, es: /\bleds?\b/, no: /tira|cinta|modulo|matriz/ },
    { que: "una resistencia de 330 Ω", n: 1, es: /resist.*\b(220|270|330|390|470)\s*(ω|ohms?|r)?(?![\s\d]*[km\d])/ },
    { que: "ocho cables para protoboard", uno: "más cables para protoboard", n: 8, es: /cable|jumper|dupont/, no: /usb|metro/ },
  ],
  notaPiezas: "Además, el cable USB y un cargador de celular. Si la placa queda fuera de la protoboard, cinco de los cables son macho-hembra y los demás, macho-macho. El otro pulsador se usa sobre el final. Para la resistencia sirve cualquiera de 220 a 470 Ω.",

  // Agujeros: «10i» es la fila 10 a la izquierda del canal y «10d», a la derecha. Los cinco agujeros de cada media fila están unidos por dentro.
  cables: [
    { id: "riel", nombre: "3V3 a la línea roja", de: "3V3", a: "roja", paso: 1, color: "rojo", camino: "M76 30H138" },
    { id: "m1", nombre: "Línea roja a marcha", de: "roja", a: "4i", paso: 2, color: "rojo", camino: `M138 ${Y(4)}C150 ${Y(4) - 9} 164 ${Y(4) - 9} 176 ${Y(4)}` },
    { id: "m2", nombre: "Marcha a la pata 18", de: "6d", a: "18", paso: 2, color: "amarillo", camino: `M276 ${Y(6)}C276 121 230 121 200 121H76` },
    { id: "p1", nombre: "Línea roja a parada", de: "roja", a: "10i", paso: 3, color: "rojo", camino: `M138 ${Y(10)}C150 ${Y(10) - 9} 164 ${Y(10) - 9} 176 ${Y(10)}` },
    { id: "p2", nombre: "Parada a la pata 19", de: "12d", a: "19", paso: 3, color: "azul", camino: `M276 ${Y(12)}C276 205 230 205 200 205H76` },
    { id: "l1", nombre: "Pata 22 al LED", de: "22", a: "15i", paso: 4, color: "amarillo", camino: `M76 232C110 232 150 ${Y(15)} 176 ${Y(15)}` },
    { id: "gnd", nombre: "LED a GND", de: "20i", a: "GND", paso: 4, color: "negro", camino: `M76 288C110 288 150 ${Y(20)} 176 ${Y(20)}` },
  ],
  patas: [["3V3", 30], ["18", 121], ["19", 205], ["22", 232], ["GND", 288]],
  marcha: { fila: 4, pata: "18", paso: 2 }, parada: { fila: 10, pata: "19", paso: 3 },
  led: { pata: "22", de: "15i", a: "20i", paso: 4 }, // de la fila 15 a la 19, la resistencia; de la 19 a la 20, el LED
  /** La misma cuenta que corre en la placa (placa/primer-programa.yaml). Una prueba compara las dos. */
  cuenta: ({ cerrado, marcha, parada, motor }) => (cerrado ? parada : !parada) && (marcha || motor),

  armar: [
    ["**Primero, el programa.** Cargáselo a la placa sola, sin ningún cable. Después desenchufala y llevá 3V3 a la línea roja.", "Un programa viejo podría usar esas patas de otra forma y dañarlas. La placa va afuera de la protoboard o lejos de las filas 1 a 20."],
    ["**Marcha.** Poné el pulsador a caballo del canal, en las filas 4 y 6. De la línea roja a la fila 4, izquierda. De la fila 6, derecha, a la pata 18.", "Así usás dos patas en diagonal y anda aunque el pulsador esté girado."],
    ["**Parada.** De la línea roja a la fila 10, izquierda. El puente va de ahí a la fila 12, derecha. De esa fila, a la pata 19.", "El puente es un cable que hace de contacto cerrado: puesto, deja pasar; si lo sacás, corta."],
    ["**Motor.** Todo a la izquierda. De la pata 22 a la fila 15. Resistencia de 330 Ω de la fila 15 a la 19. LED: pata larga (+) en la fila 19, corta en la fila 20. De la fila 20 a GND.", "El LED hace de motor. Se dobla sobre el canal, pero sus patas van a la izquierda."],
    ["Antes de enchufar: ningún cable pelado toca a otro, la línea roja no llega a GND y nada va a 5V ni a VIN.", "Las patas de tu placa pueden estar en otro orden: mandan los nombres impresos."],
  ],
  // «No anda»: [qué mirar, qué hacer si la respuesta es no]. El orden importa: cada pregunta da por buena la anterior.
  noAnda: [
    ["En la página de la placa, ¿«Parada cableada con» dice **Contacto cerrado**?", "Elegí «Contacto cerrado» en la página. Con la otra opción, la placa entiende la parada al revés. Si ese renglón no aparece, la placa tiene otro programa: cargale el de esta práctica."],
    ["Sin tocar nada, ¿«Entrada parada» dice **ON**?", "A la pata 19 no le llegan los 3,3 V. Seguí el camino: 3V3, línea roja, fila 10, puente, fila 12, pata 19."],
    ["Con marcha apretada, ¿«Entrada marcha» dice **ON**?", "El problema está en marcha: línea roja, fila 4 izquierda, pulsador, fila 6 derecha, pata 18."],
    ["Soltaste marcha. ¿«Motor» quedó en **ON**?", "Volvé a mirar «Entrada parada»: si parpadea, hay un cable flojo en ese camino."],
    ["¿Se prendió el **LED**?", "La placa hace lo suyo: falta el LED. Mirá que la pata larga esté en la fila 19 y la corta en la 20. Después, la resistencia, el cable a la pata 22 y el de GND."],
  ],
  regla: "La parada se cablea con contactos normalmente cerrados: un cable cortado tiene que detener la máquina, no dejarla sin parada.",
  reglaLimite: "En una máquina real, la parada de emergencia además no puede depender solo del programa.",
};
export const PRACTICAS = [ARRANQUE];
