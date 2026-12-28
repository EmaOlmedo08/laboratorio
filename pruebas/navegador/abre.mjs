// ¿La app anda? Es la prueba que decide el tilde verde de GitHub: la abre como en un celular, la usa y la vuelve a abrir sin internet.
//   node pruebas/navegador/abre.mjs
// Se guía por la estructura de las pantallas, no por los textos: cambiar una palabra no la hace fallar. El recorrido fino está en uso.mjs.
import assert from "node:assert/strict"; import { chrome, servidor } from "./chrome.mjs";
const s = await servidor(), c = await chrome(), hecho = (x) => console.log(`bien: ${x}`); let paso = "abrir la app", apagado = false;
const datos = (t) => t.ver(`JSON.parse(localStorage.getItem("laboratorio:datos")||"null")`), sano = () => assert.deepEqual(c.errores, [], "hubo errores");
/** Toca el elemento que devuelve esa expresión, como con el dedo. */
const dedo = async (t, js) => { await t.ver(`(()=>{document.querySelectorAll("[data-dedo]").forEach(x=>x.removeAttribute("data-dedo"));const e=${js};if(!e)throw Error("no está lo que había que tocar");e.setAttribute("data-dedo","")})()`); await t.tocar("css:[data-dedo]"); };
async function pestanas(t) {
  const n = await t.ver(`document.querySelectorAll("#app nav button").length`); assert(n >= 3, "no aparecen las pestañas de abajo");
  for (let i = 0; i < n; i++) { await dedo(t, `document.querySelectorAll("#app nav button")[${i}]`); await t.hasta(`document.querySelectorAll("#app nav button")[${i}].getAttribute("aria-current")==="true"||document.querySelectorAll("#app nav button")[${i}].getAttribute("aria-current")==="page"`); assert((await t.ver(`document.querySelector("#app main").innerText.trim().length`)) > 10, `la pestaña ${i + 1} está vacía`); for (const x of await t.flojo()) console.log(`para mirar (no frena), pestaña ${i + 1}: ${x}`); }
  await dedo(t, `document.querySelector("#app nav button")`); sano();
}
async function sinInternet(t) {
  await t.ver("navigator.serviceWorker.ready.then(()=>1)"); await t.hasta(`Promise.all([caches.keys(),fetch("sw.js").then(r=>r.text())]).then(async([k,x])=>k.length===1&&(await (await caches.open(k[0])).keys()).length>=JSON.parse(/ARCHIVOS = (.*);/.exec(x)[1]).length)`);
  await t.cerrar(); await s.apagar(); apagado = true; return c.pestana(s.url);
}
/** Llena el primer campo de la hoja abierta y toca su último botón, que es el de guardar. */
const llenar = async (t, x) => { await t.hasta(`!!document.querySelector("dialog[open] input")`); await t.escribir("dialog[open] input", x); await dedo(t, `[...document.querySelectorAll("dialog[open] .acciones button")].at(-1)`); };
const cuantos = async (t, que) => Object.keys((await datos(t))?.[que] || {}).length, pestana = (t, i) => dedo(t, `document.querySelectorAll("#app nav button")[${i}]`);
try {
  let t = await c.pestana(s.url); await pestanas(t); hecho("abre y se ven todas las pestañas");
  paso = "cargar una pieza"; await pestana(t, 2); await dedo(t, `document.querySelector("#app footer button")`); await llenar(t, "LED rojo 5 mm"); assert.equal(await cuantos(t, "piezas"), 1, "la pieza no se guardó");
  await t.ver(`document.querySelector("dialog[open]")?.close()`); await dedo(t, `document.querySelector("#app .renglones button")`); await t.hasta(`location.hash.startsWith("#pieza/")`); sano(); hecho("carga una pieza y la abre");
  paso = "crear un proyecto"; await pestana(t, 1); await dedo(t, `document.querySelector("#app footer button")`); await llenar(t, "Semáforo"); assert.equal(await cuantos(t, "proyectos"), 1, "el proyecto no se guardó"); await t.hasta(`location.hash.startsWith("#proyecto/")`); sano(); hecho("crea un proyecto");
  paso = "abrir una práctica"; await pestana(t, 0); await dedo(t, `document.querySelector("#app .practica .boton")`); await t.hasta(`location.hash.startsWith("#practica/")&&!!document.querySelector("#app .mesa svg")`); sano(); await dedo(t, `document.querySelector("#app header button")`); hecho("abre una práctica con su dibujo");
  paso = "abrirla sin internet"; await pestana(t, 0); t = await sinInternet(t); assert.equal(await cuantos(t, "piezas"), 1, "se perdió lo cargado"); await pestanas(t); hecho("sin internet abre igual y lo cargado sigue");
  paso = "leer las guías sin internet"; await pestana(t, 0); const guias = await t.ver(`[...document.querySelectorAll("#app main a[href]")].map(a=>a.href).filter(h=>h.startsWith(location.origin)&&/\\.html$/.test(h))`); assert(guias.length > 0, "no hay guías");
  for (const g of guias) { await t.abrir(g); assert(g.includes(await t.ver("location.pathname")) && (await t.texto()).trim().length > 100, `no abre ${g}`); } sano(); hecho(`las ${guias.length} guías se leen sin internet`);
} catch (x) { console.error(`\nLA APP NO ANDA. Falló al ${paso}: ${x.message}\n${c.errores.join("\n")}`); process.exitCode = 1; } finally { await c.cerrar(); if (!apagado) await s.apagar().catch(() => {}); }
