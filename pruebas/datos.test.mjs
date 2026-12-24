import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import * as L from "../js/datos.js";
const armar = () => { const d = L.vacio(); const led = L.guardarPieza(d, { nombre: "LED rojo", cantidad: "10", minimo: "3" }, 1), res = L.guardarPieza(d, { nombre: "Resistencia 330 Ω", cantidad: 4 }, 2); return { d, led, res }; };

test("la cantidad sale de los movimientos y no baja de cero", () => {
  const { d, led } = armar(); assert.equal(L.cantidad(d, led.id), 10); L.mover(d, { pieza: led.id, tipo: "rompio", n: 2 }); L.mover(d, { pieza: led.id, tipo: "entro", n: 1 }); assert.equal(L.cantidad(d, led.id), 9);
  assert.throws(() => L.mover(d, { pieza: led.id, tipo: "salio", n: 10 }), /Hay 9/); for (const n of ["", "0", "-1", "1,5", "x"]) assert.throws(() => L.mover(d, { pieza: led.id, tipo: "salio", n })); assert.equal(L.cantidad(d, led.id), 9);
  L.mover(d, { pieza: led.id, tipo: "conteo", n: 7 }); assert.equal(L.cantidad(d, led.id), 7); assert.equal(d.movimientos.at(-1).n, -2); assert.equal(L.mover(d, { pieza: led.id, tipo: "conteo", n: 7 }), null);
});
test("reservar: el proyecto que pidió primero tiene prioridad, y se ve qué falta", () => {
  const { d, led, res } = armar(), a = L.guardarProyecto(d, { nombre: "Semáforo" }, 10), b = L.guardarProyecto(d, { nombre: "Riego" }, 11);
  L.pedir(d, a.id, res.id, 3, 20); L.pedir(d, b.id, res.id, 3, 21); L.pedir(d, a.id, led.id, 3, 22);
  let r = L.reparto(d, res.id); assert.deepEqual([r.hay, r.libres, r.faltan], [4, 0, 2]); assert.deepEqual(L.lista(d, b.id).map((x) => [x.reservadas, x.faltan]), [[1, 2]]);
  L.pedir(d, a.id, res.id, 2, 30); assert.deepEqual(L.lista(d, b.id).map((x) => [x.reservadas, x.faltan]), [[2, 1]], "cambiar la cantidad no pierde el turno");
  L.usarReservadas(d, a.id); assert.equal(L.cantidad(d, res.id), 2); assert.equal(L.cantidad(d, led.id), 7); assert.deepEqual(L.lista(d, a.id).map((x) => [x.usadas, x.reservadas, x.faltan]), [[2, 0, 0], [3, 0, 0]]); assert.equal(L.usarReservadas(d, a.id), 0);
  assert.throws(() => L.pedir(d, a.id, res.id, 1), /Ya usaste 2/); L.mover(d, { pieza: res.id, tipo: "entro", n: 1, proyecto: a.id }); assert.deepEqual(L.lista(d, a.id)[0].reservadas, 1, "la que vuelve la reserva de nuevo el que pidió primero");
  L.guardarProyecto(d, { ...b, terminado: true }); assert.equal(L.reparto(d, res.id).partes.length, 1); assert.throws(() => L.borrarPieza(d, led.id), /Semáforo/);
});
test("avisa cuando quedan pocas y arma la lista de compras", () => {
  const { d, led, res } = armar(), a = L.guardarProyecto(d, { nombre: "Cartel" }); assert(!L.pocas(d, led)); L.pedir(d, a.id, led.id, 8); assert(L.pocas(d, led)); L.pedir(d, a.id, res.id, 6);
  assert.deepEqual(L.compras(d).map((x) => [x.pieza.nombre, x.faltan, x.comprar]), [["LED rojo", 0, 1], ["Resistencia 330 Ω", 2, 2]]);
});
test("no se cargan dos veces la misma pieza ni datos rotos", () => {
  const { d } = armar(); assert.throws(() => L.guardarPieza(d, { nombre: "  led   ROJO " }), /Ya está/); assert.throws(() => L.guardarPieza(d, { nombre: " " })); const n = d.movimientos.length; assert.throws(() => L.guardarPieza(d, { nombre: "Zumbador", cantidad: "dos" })); assert.equal(L.piezas(d).length, 2); assert.equal(d.movimientos.length, n);
});
test("traer una copia no pierde nada ni cuenta dos veces", () => {
  const { d, led } = armar(), otra = JSON.parse(JSON.stringify(L.copia(d))); L.mover(d, { pieza: led.id, tipo: "salio", n: 4 }); L.mover(otra.datos, { pieza: led.id, tipo: "entro", n: 5 }); L.guardarPieza(otra.datos, { nombre: "Cable" }, 50);
  const r = L.juntar(d, otra); assert.equal(L.cantidad(r.datos, led.id), 11); assert.equal(r.movimientos, 1); assert.equal(L.piezas(r.datos).length, 3); assert.deepEqual(L.juntar(r.datos, otra).datos, r.datos);
  assert.deepEqual(L.juntar(L.vacio(), JSON.parse(JSON.stringify(L.copia(d)))).datos.movimientos, d.movimientos); assert.throws(() => L.juntar(d, { app: "entrenamiento", datos: {} })); assert.throws(() => L.juntar(d, { app: "laboratorio", datos: { version: 1, movimientos: [{ id: "x", pieza: "no-está", n: 1 }] } }));
});
test("una copia de la versión 1 se sigue leyendo", () => { const a = JSON.parse(fs.readFileSync(new URL("copias/version-1.json", import.meta.url), "utf8")), { datos: d } = L.juntar(L.vacio(), a); assert.equal(L.cantidad(d, L.piezas(d)[0].id), 7); assert.equal(L.lista(d, L.proyectos(d)[0].id)[0].faltan, 1); });
test("si no se puede leer lo guardado, se aparta y no se pisa", () => { const m = new Map([[L.CLAVE, "{roto"]]), D = new L.Datos({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }); assert(D.error); D.guardar(); assert([...m].some(([k, v]) => k.includes(":roto:") && v === "{roto")); });
test("el CSV abre bien en una planilla y no ejecuta fórmulas", () => { const { d } = armar(); L.guardarPieza(d, { nombre: '=HYPERLINK("x")', nota: "a;b" }); const t = L.csv(d); assert(t.startsWith("\ufeffnombre;tipo;lugar;cantidad")); assert.match(t, /"'=HYPERLINK\(""x""\)";;;0;0;0;;"a;b"/); });
test("la consulta lleva el stock real y el proyecto", () => { const { d, res } = armar(), a = L.guardarProyecto(d, { nombre: "Semáforo", nota: "Con pulsador" }); L.pedir(d, a.id, res.id, 6); const t = L.consulta(d, "Sos…", "¿Qué uso?", a.id); assert.match(t, /LED rojo: 10 en total, 10 libres/); assert.match(t, /Resistencia 330 Ω: lleva 6, 4 reservadas, faltan 2/); assert(t.endsWith("¿Qué uso?")); });
test("la app está sellada: el celular recibe esta versión", async () => { const { execFileSync } = await import("node:child_process"), { fileURLToPath } = await import("node:url"); execFileSync(process.execPath, [fileURLToPath(new URL("../herramientas/sellar.mjs", import.meta.url)), "--revisar"]); });
test("la página de carga distingue el archivo de la primera carga", async () => { const { revisar } = await import("../js/cargar.js"), b = new Uint8Array(0x20000).fill(255); assert(revisar(b)); b[0x1000] = 0xe9; b[0x100c] = 0; assert.equal(revisar(b), ""); b[0x100c] = 9; assert.match(revisar(b), /otro modelo/); b[0] = 0xe9; assert.match(revisar(b), /primera carga/); assert.match(revisar(new Uint8Array(100)), /chico/); });
