// La app usada como en el celular: 360 px, con el dedo, y sin conexión con el servidor apagado de verdad.
//   node pruebas/navegador/uso.mjs [carpeta para las fotos] [partes separadas por coma]
import assert from "node:assert/strict"; import fs from "node:fs"; import path from "node:path"; import os from "node:os"; import { execFileSync } from "node:child_process";
import { chrome, servidor, raiz, espera } from "./chrome.mjs";
const [fotos, cuales] = process.argv.slice(2);
/** Lo que un laboratorio que arranca tiene de verdad: 10 piezas con nombres largos, tildes y símbolos. */
const PIEZAS = [["ESP32 DevKit WROOM-32", 2, "Placa", "Caja 1"], ["Sensor de temperatura DS18B20", 3, "Sensor", "Caja 1"], ["LED rojo 5 mm", 20, "LED", "Caja 2"], ["Resistencia 330 Ω", 25, "Resistencia", "Caja 2"], ["Resistencia 4,7 kΩ", 10, "Resistencia", "Caja 2"], ["Módulo relé 5 V con optoacoplador", 1, "Relé", "Caja 3"], ["Protoboard 830 puntos", 1, "", "Escritorio"], ["Cable dupont macho-hembra", 40, "Cable", "Bolsa"], ["Pulsador 12 mm", 6, "Pulsador", "Caja 3"], ["Tira LED 12 V (metros)", 5, "LED", ""]];

/** Una parte: su propia copia de la app, su servidor y su Chrome, para que ninguna dependa de otra. */
async function parte(nombre, hacer) {
  const copia = fs.mkdtempSync(path.join(os.tmpdir(), "app-copia-")); fs.cpSync(raiz, copia, { recursive: true, filter: (f) => !/[\\/](\.git|placa|node_modules)([\\/]|$)/.test(f) });
  let s = await servidor(copia), n = 0; const c = await chrome({ fotos, ancho: Number(process.env.ANCHO || 360) }), hechos = [];
  const u = {
    copia, c, paso: (t) => hechos.push(t), get s() { return s; }, async volverAServir() { s = await servidor(copia, s.puerto); },
    abrir: (x = "") => c.pestana(s.url + x), datos: (t) => t.ver("JSON.parse(localStorage.getItem('laboratorio:datos')||'null')"),
    async mirar(t, que) { await t.foto(`${nombre}-${String(++n).padStart(2, "0")}-${que}`); assert.deepEqual(await t.flojo(), [], que); },
    async campo(t, etiqueta, valor) { await t.ver(`(()=>{const l=[...document.querySelectorAll("dialog label.campo")].find(x=>x.firstChild.textContent.trim()===${JSON.stringify(etiqueta)});if(!l)throw Error("no está el campo ${etiqueta}");l.querySelector("input,select,textarea").id="aca"})()`); const sel = await t.ver(`document.getElementById("aca").tagName==="SELECT"`); if (sel) await t.ver(`(()=>{const e=document.getElementById("aca");e.value=[...e.options].find(o=>o.text===${JSON.stringify(valor)}).value;e.dispatchEvent(new Event("change",{bubbles:true}))})()`); else await t.escribir("#aca", String(valor)); await t.ver(`document.getElementById("aca").removeAttribute("id")`); },
    async cuantas(t, x) { await t.escribir("dialog .cuenta input", String(x)); },
    async cargar(t, lista = PIEZAS) { await t.tocar("Agregar una pieza"); for (const [i, [a, b, x, l]] of lista.entries()) { await u.campo(t, "Nombre", a); await u.campo(t, "Cuántas tenés", b); await u.campo(t, "Tipo", x); await u.campo(t, "Dónde está", l); if (i === 1) await u.mirar(t, "carga"); await t.tocar(i < lista.length - 1 ? "Guardar y otra" : "Guardar"); } },
    async fila(t, texto) { const i = await t.ver(`[...document.querySelectorAll(".renglones button")].filter(b=>b.offsetParent).findIndex(b=>b.querySelector(".n").textContent.replace(/\\u00a0/g," ")===${JSON.stringify(texto)})`); assert(i >= 0, `no está «${texto}»`); await t.tocar("css:.renglones button", i); },
    async sinServidor(t) { await t.ver("navigator.serviceWorker.ready.then(()=>1)"); await t.hasta("caches.keys().then(async k=>k.length===1&&(await (await caches.open(k[0])).keys()).length>10)"); await t.cerrar(); await s.apagar(); const x = await u.abrir();
      assert.deepEqual(await x.ver(`Promise.all([400,600].map(p=>document.fonts.load(p+' 20px "Barlow Semi Condensed"'))).then(l=>l.map(f=>f[0]?.status))`), ["loaded", "loaded"], "la letra viene en la copia sin conexión"); return x; },
    async bajada(patron) { for (let i = 0; i < 300; i++) { const f = fs.existsSync(c.bajadas) && fs.readdirSync(c.bajadas).find((x) => patron.test(x)); if (f) return path.join(c.bajadas, f); await espera(200); } throw Error(`no se bajó ${patron}`); },
  };
  try { await hacer(u); assert.deepEqual(c.errores, [], "errores en la consola"); return { nombre, hechos }; } catch (x) { return { nombre, hechos, mal: `${x.message}\n${c.errores.join("\n")}` }; } finally { await c.cerrar(); await s.apagar().catch(() => {}); fs.rmSync(copia, { recursive: true, force: true }); }
}
const hay = (d, nombre) => { const p = Object.values(d.piezas).find((x) => x.nombre === nombre); return d.movimientos.filter((m) => m.pieza === p.id).reduce((a, m) => a + m.n, 0); };

const PARTES = {
  async inventario(u) {
    let t = await u.abrir(); await u.mirar(t, "vacio"); t = await u.sinServidor(t); u.paso("la app quedó guardada y el servidor está apagado de verdad");
    await u.cargar(t); await u.mirar(t, "lista"); assert.equal(Object.keys((await u.datos(t)).piezas).length, 10); u.paso("10 piezas cargadas de corrido");
    await t.escribir("input[type=search]", "caja 2 resis"); assert.match(await t.texto(), /2 piezas/); await u.mirar(t, "buscar"); await t.escribir("input[type=search]", "modulo rele"); assert.match(await t.texto(), /1 pieza/); await u.fila(t, "Módulo relé 5 V con optoacoplador"); u.paso("busca por partes y sin tildes");
    await t.tocar("Salió"); await u.cuantas(t, 5); await t.tocar("Anotar"); assert.match(await t.texto(), /Hay 1: no pueden salir 5/); await u.mirar(t, "error"); await t.tocar("Cancelar"); assert.equal(hay(await u.datos(t), "Módulo relé 5 V con optoacoplador"), 1); u.paso("no deja sacar más de lo que hay");
    await t.tocar("Volver"); await t.escribir("input[type=search]", "led rojo"); await u.fila(t, "LED rojo 5 mm"); await t.tocar("Se rompió"); await t.tocar("Una más"); await t.tocar("Anotar"); await t.tocar("Entró"); await u.cuantas(t, 10); await t.tocar("Anotar"); await t.tocar("Contar de nuevo"); await u.cuantas(t, 27); await t.tocar("Anotar"); assert.equal(hay(await u.datos(t), "LED rojo 5 mm"), 27); await u.mirar(t, "pieza");
    assert.deepEqual((await u.datos(t)).movimientos.slice(-3).map((m) => [m.tipo, m.n]), [["rompio", -2], ["entro", 10], ["conteo", -1]]); u.paso("se rompió, entró y conteo: cada cambio queda anotado");
    await t.cerrar(); t = await u.abrir(); assert.equal(hay(await u.datos(t), "LED rojo 5 mm"), 27);
  },
  async proyecto(u) {
    let t = await u.sinServidor(await u.abrir()); await u.cargar(t); await t.tocar("Proyectos"); await t.tocar("Crear un proyecto"); await u.campo(t, "Nombre", "Luz de escritorio"); await u.campo(t, "Qué tiene que hacer", "Tira LED que se prende desde el celular"); await t.tocar("Guardar");
    for (const [p, n] of [["Tira LED 12 V (metros)", 2], ["Módulo relé 5 V con optoacoplador", 1], ["Fuente 12 V 2 A", 1], ["ESP32 DevKit WROOM-32", 1]]) { await t.tocar("Sumar una pieza"); await t.escribir("dialog input[type=search]", p); await u.cuantas(t, n); if (n === 2) await u.mirar(t, "sumar"); await t.tocar("Sumar"); }
    assert.match(await t.texto(), /Le falta 1 tipo de pieza/); await u.mirar(t, "falta"); u.paso("el proyecto reserva lo que hay y dice qué falta, también algo que no estaba cargado");
    await t.tocar("Proyectos"); await t.tocar("Crear un proyecto"); await u.campo(t, "Nombre", "Riego"); await t.tocar("Guardar"); await t.tocar("Sumar una pieza"); await t.escribir("dialog input[type=search]", "Módulo relé 5 V con optoacoplador"); await t.tocar("Sumar"); assert.match(await t.texto(), /falta/i); u.paso("lo reservado para un proyecto no se cuenta para otro");
    await t.tocar("Más"); await u.mirar(t, "mas"); await t.tocar("Proyectos"); assert.match(await t.texto(), /Para comprar[\s\S]*Fuente 12 V 2 A/); await u.mirar(t, "proyectos"); await u.fila(t, "Luz de escritorio"); await t.tocar("Ya las puse: descontarlas"); await u.mirar(t, "descontar"); await t.tocar("Descontar");
    const d = await u.datos(t); assert.equal(hay(d, "Tira LED 12 V (metros)"), 3); assert.equal(hay(d, "Módulo relé 5 V con optoacoplador"), 0); u.paso("al armarlo, las piezas salen del inventario");
    await t.ver(`(()=>{window.__c="";navigator.clipboard.writeText=async x=>{window.__c=x}})()`); await t.tocar("Preguntarle a la IA"); await t.escribir("dialog textarea", "¿Cómo lo conecto?"); await u.mirar(t, "preguntar"); await t.tocar("Copiar"); const c = await t.ver("window.__c"); assert.match(c, /^Sos un técnico/); assert.match(c, /LED rojo 5 mm: 20 en total, 20 libres/); assert.match(c, /Luz de escritorio/); assert.match(c, /Fuente 12 V 2 A: lleva 1, faltan 1/); assert(c.endsWith("¿Cómo lo conecto?")); u.paso("la consulta para la IA lleva el inventario, el proyecto y la pregunta");
  },
  async copia(u) {
    let t = await u.sinServidor(await u.abrir()); await u.cargar(t, PIEZAS.slice(0, 4)); await t.tocar("Más"); const antes = await u.datos(t); await t.tocar("Guardar copia"); const f = await u.bajada(/^laboratorio-.*\.json$/); await t.tocar("Bajar una planilla (CSV)"); const csv = fs.readFileSync(await u.bajada(/^inventario-.*\.csv$/)); assert.deepEqual([...csv.subarray(0, 3)], [239, 187, 191]); assert.match(csv.toString("utf8"), /Resistencia 330 Ω;Resistencia;Caja 2;25;0;25/); u.paso("copia y planilla, sin conexión");
    await t.tocar("Borrar todo"); await u.mirar(t, "borrar"); await t.tocar("Borrar"); assert.equal(Object.keys((await u.datos(t)).piezas).length, 0); await t.archivo(f, "main input[type=file]"); await t.hasta(`document.body.innerText.includes("se sumaron 4 movimientos")`); const d = await u.datos(t); assert.deepEqual([d.piezas, d.movimientos], [antes.piezas, antes.movimientos]); await t.archivo(f, "main input[type=file]"); await t.hasta(`document.body.innerText.includes("no traía movimientos")`); assert.equal((await u.datos(t)).movimientos.length, 4); u.paso("borrar todo y traer la copia: vuelve igual, y traerla dos veces no duplica");
  },
  async guias(u) {
    let t = await u.sinServidor(await u.abrir()); await t.tocar("Placa"); await u.mirar(t, "placa"); assert.equal(await t.ver(`document.querySelector("a.boton").href`), "http://192.168.4.1/");
    for (const [g, x] of [["guias/armar-la-placa.html", /4,7 kΩ/], ["guias/probar-un-rele.html", /Nada de 220 V/], ["cargar.html", /lab\.factory\.bin/]]) { await t.abrir(u.s.url + g); assert.match(await t.texto(), x); await u.mirar(t, path.basename(g, ".html")); if (g.includes("armar")) { await t.ver(`document.querySelector("svg").scrollIntoView()`); await t.foto("guias-dibujo"); } }
    u.paso("las guías se leen sin conexión"); await t.tocar("Volver"); await t.hasta(`document.body.innerText.includes("La placa")`);
    // La página de carga, con internet: rechaza lo que no es y arma el cargador con lo que sí.
    await u.volverAServir(); t = await u.abrir("cargar.html"); const b = new Uint8Array(0x20000).fill(255), f = path.join(u.c.perfil, "lab.factory.bin"), m = path.join(u.c.perfil, "lab.ota.bin"); fs.writeFileSync(m, new Uint8Array(0x20000).fill(0xe9)); b[0x1000] = 0xe9; b[0x100c] = 0; fs.writeFileSync(f, b);
    await t.archivo(m); await t.hasta(`document.getElementById("estado").innerText.includes("no es para la primera carga")`); await t.archivo(f); await t.hasta(`document.getElementById("estado").innerText.includes("es el correcto")`); await t.hasta(`!!document.querySelector("esp-web-install-button[install-supported] button")`); await t.ver(`document.getElementById("lugar").scrollIntoView({block:"center"})`); await t.foto("guias-cargar-listo");
    const man = await t.ver(`fetch(document.querySelector("esp-web-install-button").getAttribute("manifest")).then(r=>r.json())`); assert.equal(man.builds[0].chipFamily, "ESP32"); assert.equal(man.builds[0].parts[0].offset, 0); assert.equal(await t.ver(`fetch(${JSON.stringify(man.builds[0].parts[0].path)}).then(r=>r.arrayBuffer()).then(x=>x.byteLength)`), b.length); u.paso("la página de carga distingue el archivo correcto y arma el cargador (sin placa: no se probó cargar)");
  },
  async version(u) {
    let t = await u.abrir(); await u.cargar(t, PIEZAS.slice(0, 1)); await t.ver("navigator.serviceWorker.ready.then(()=>1)"); const f = path.join(u.copia, "js/app.js"); fs.writeFileSync(f, fs.readFileSync(f, "utf8").replace('"Tus piezas"', '"Tus piezas, versión nueva"').replace('"Tus piezas"), b', '"Tus piezas, versión nueva"), b').replaceAll('}, "Tus piezas")', '}, "Tus piezas, versión nueva")')); execFileSync(process.execPath, [path.join(u.copia, "herramientas/sellar.mjs")]);
    await t.cerrar(); t = await u.abrir(); await t.hasta(`document.body.innerText.includes("Hay una versión nueva")`, 15000); await t.tocar("Actualizar"); await t.hasta(`document.body.innerText.includes("Tus piezas, versión nueva")`, 15000); assert.equal(hay(await u.datos(t), PIEZAS[0][0]), 2); u.paso("llega la versión nueva y el inventario sigue");
  },
};
const elegidas = cuales ? cuales.split(",") : Object.keys(PARTES), r = await Promise.all(elegidas.map((k) => parte(k, PARTES[k])));
for (const x of r) { for (const h of x.hechos) console.log(`bien (${x.nombre}): ${h}`); if (x.mal) console.log(`MAL (${x.nombre}): ${x.mal}`); }
process.exitCode = r.some((x) => x.mal) ? 1 : 0;
