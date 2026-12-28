// La calculadora: arma el circuito de una práctica agujero por agujero y dice qué pasa. Sin pantalla.
// La usan la app, para el dibujo que responde; las pruebas, para buscar cortos; y herramientas/demostrar.mjs.

/** Qué agujeros quedan unidos. La resistencia y el LED no unen: se cuentan aparte. */
function red(uniones) {
  const padre = {}, raiz = (x) => (padre[x] === undefined || padre[x] === x ? x : raiz(padre[x]));
  for (const [a, b] of uniones) padre[raiz(a)] = raiz(b);
  return (a, b) => raiz(a) === raiz(b);
}
/** Un pulsador en las filas f y f+2. girado: cuáles de sus patas vienen unidas de fábrica. */
const pulsador = (f, apretado, girado) => [...(girado ? [[`${f}i`, `${f + 2}i`], [`${f}d`, `${f + 2}d`]] : [[`${f}i`, `${f}d`], [`${f + 2}i`, `${f + 2}d`]]), ...(apretado ? [[`${f}i`, `${f + 2}d`]] : [])];

/**
 * Lo que pasa en este instante. cerrado: con el puente (contacto cerrado) o con un pulsador común (abierto).
 * marcha, parada: si se están apretando; con el puente, «parada» es sacarlo. motor: si venía andando. corte: el id del cable cortado.
 * Para probar fallas: extra une dos puntos que no deberían tocarse, ledAlReves, girado y pagina (lo que dice la página de la placa).
 */
export function estado(p, { cerrado = true, marcha = false, parada = false, motor = false, corte = null, extra = [], ledAlReves = false, girado = false, pagina = cerrado } = {}) {
  const f = p.parada.fila, puente = parada ? [] : [[`${f}i`, `${f + 2}d`]];
  const une = red([...p.cables.filter((c) => c.id !== corte).map((c) => [c.de, c.a]), ...pulsador(p.marcha.fila, marcha, girado), ...(cerrado ? puente : pulsador(f, parada, girado)), ...extra]);
  const entrada = { marcha: une(p.marcha.pata, "3V3"), parada: une(p.parada.pata, "3V3") }, anda = Boolean(p.cuenta({ cerrado: pagina, ...entrada, motor })), s = p.led.pata;
  return { ...entrada, motor: anda, led: anda && !ledAlReves && une(s, p.led.de) && une(p.led.a, "GND") && !une(s, "GND"), corto: une("3V3", "GND"), pataForzada: une(s, "GND") || une(s, "3V3") };
}
/** Se corta un cable con el motor en marcha y después se aprieta parada: «para» solo, parada lo «frena» o queda «sin» parada. */
export function cortar(p, corte, cerrado) {
  const s = estado(p, { cerrado, motor: true, corte }); if (!s.led) return "para";
  return estado(p, { cerrado, motor: s.motor, corte, parada: true }).led ? "sin" : "frena";
}
export const sinParada = (p, cerrado) => p.cables.filter((c) => cortar(p, c.id, cerrado) === "sin");
/** Los pares de puntos del cableado que, si se tocan, hacen un corto o dejan sin parada. */
export function seTocan(p, cerrado) {
  const puntos = ["roja", p.marcha.pata, p.parada.pata, p.led.pata, "GND"];
  return puntos.flatMap((a, i) => puntos.slice(i + 1).map((b) => [a, b])).map((par) => {
    const s = estado(p, { cerrado, motor: true, extra: [par] });
    return { par, pasa: s.corto || s.pataForzada ? "corto" : estado(p, { cerrado, motor: s.motor, extra: [par], parada: true }).motor ? "sin" : "para" };
  });
}
/** Cuál de las preguntas de «No anda» recibe el primer «no» con esa falla: 0 a 4, o -1 si anda. */
export function dondeMirar(p, falla) {
  const x = { cerrado: true, ...falla }, apretada = estado(p, { ...x, marcha: true }), suelta = estado(p, { ...x, motor: apretada.motor });
  return [x.pagina !== false, estado(p, x).parada, apretada.marcha, suelta.motor, suelta.led].indexOf(false);
}
