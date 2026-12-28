import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { ARRANQUE as p } from "../practicas/arranque.js"; import { estado, cortar, sinParada, seTocan, dondeMirar } from "../js/circuito.js"; import * as L from "../js/datos.js";
const si = [true, false];

test("la práctica arranca, queda en marcha, para y no hace cortos, apretando lo que sea", () => {
  for (const cerrado of si) for (const girado of si) {
    const x = { cerrado, girado }; assert(!estado(p, x).motor, "arranca sola"); const m = estado(p, { ...x, marcha: true }); assert(estado(p, { ...x, motor: m.motor }).led, "no queda en marcha"); assert(!estado(p, { ...x, motor: true, parada: true }).motor, "parada no para");
    for (const marcha of si) for (const parada of si) for (const c of [null, ...p.cables.map((y) => y.id)]) { const s = estado(p, { ...x, marcha, parada, motor: true, corte: c }); assert(!s.corto && !s.pataForzada, `corto con ${c}`); }
  }
});
test("la regla: con contacto cerrado ningún corte deja sin parada; con abierto, tres", () => {
  assert.deepEqual(sinParada(p, true), []); assert.deepEqual(sinParada(p, false).map((c) => c.id), ["riel", "p1", "p2"]); assert.equal(cortar(p, "p2", true), "para");
  assert.deepEqual(seTocan(p, true).filter((x) => x.pasa === "sin").map((x) => x.par), [["roja", "19"]], "el límite que se cuenta en la app");
});
test("«No anda» lleva al lugar correcto en cada falla", () => {
  const cable = { riel: 1, m1: 2, m2: 2, p1: 1, p2: 1, l1: 4, gnd: 4 }; for (const [corte, donde] of Object.entries(cable)) assert.equal(dondeMirar(p, { corte }), donde, corte);
  assert.equal(dondeMirar(p, { parada: true }), 1, "puente sin poner"); assert.equal(dondeMirar(p, { ledAlReves: true }), 4); assert.equal(dondeMirar(p, { pagina: false }), 0); assert.equal(dondeMirar(p, {}), -1, "si anda, no acusa a nadie"); assert.equal(p.noAnda.length, 5);
});
test("la app y el programa de la placa hacen la misma cuenta y usan las mismas patas", () => {
  const y = fs.readFileSync(new URL("../placa/primer-programa.yaml", import.meta.url), "utf8"), js = (re) => re.exec(y)[1].replace("id(contacto).active_index().value_or(0) == 0", "e.cerrado").replace(/id\(e_(\w+)\)\.state/g, "e.$1").replace(/id\(marchando\)/g, "e.motor");
  const placa = new Function("e", `const parada = ${js(/bool parada = (.+);/)}; return ${js(/id\(marchando\) = (parada.+);/)};`);
  for (let i = 0; i < 16; i++) { const e = { cerrado: !!(i & 1), marcha: !!(i & 2), parada: !!(i & 4), motor: !!(i & 8) }; assert.equal(Boolean(placa(e)), Boolean(p.cuenta(e)), JSON.stringify(e)); }
  const pata = (id) => new RegExp(`id: ${id}\\n(?:.*\\n){0,2}?\\s+pin: \\{?(?:number: )?GPIO(\\d+)`).exec(y.replace(/\r/g, ""))[1]; assert.deepEqual([pata("e_marcha"), pata("e_parada"), pata("motor")], [p.marcha.pata, p.parada.pata, p.led.pata]);
  for (const t of ["Parada cableada con", "Contacto cerrado", "Contacto abierto", "Entrada parada", "Entrada marcha", "Motor"]) assert(y.includes(`"${t}"`), `la página de la placa no dice «${t}»`);
});
test("los textos del armado nombran los agujeros que usa el circuito", () => {
  const t = p.armar.map((x) => x.join(" ")).join(" "); for (const c of p.cables) for (const x of [c.de, c.a]) if (/^\d/.test(x) && x !== "3V3") assert.match(t, new RegExp(`\\b${parseInt(x, 10)}\\b`), `${c.nombre}: falta nombrar ${x}`);
});
test("lo anotado en una práctica se guarda, viaja en la copia y no se pisa", () => {
  const a = L.vacio(), b = L.vacio(); L.anotarPractica(a, "arranque", { paso: 6, texto: "para sola", hecha: { t: 5, placa: true, dijo: {} } }, 5); L.anotarPractica(b, "arranque", { paso: 2 }, 9);
  for (const r of [L.juntar(b, L.copia(a)), L.juntar(a, L.copia(b))]) { const x = r.datos.practicas.arranque; assert.equal(x.paso, 2); assert.equal(x.hecha.t, 5); assert.equal(x.texto, "para sola"); }
  const vieja = L.vacio(); delete vieja.practicas; assert.deepEqual(L.migrar(vieja).practicas, {}, "los datos de antes se siguen leyendo");
});
