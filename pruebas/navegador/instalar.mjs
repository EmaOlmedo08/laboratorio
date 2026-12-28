// El botón «Instalar» en todas sus situaciones. Es el mismo archivo en las dos apps.
//   node pruebas/navegador/instalar.mjs [carpeta para las fotos]
import assert from "node:assert/strict"; import fs from "node:fs"; import { chrome, servidor, raiz, espera } from "./chrome.mjs";
const carpeta = process.argv[2], id = new URL(JSON.parse(fs.readFileSync(`${raiz}/manifest.webmanifest`, "utf8")).related_applications[0].id).pathname.split("/")[1];
const s = await servidor(), c = await chrome({ ancho: Number(process.env.ANCHO || 360), fotos: carpeta }), ya = (t) => t.hay("Instalar"), ok = (x) => console.log(id, "bien:", x), clave = `${id}:instalada`;
const evento = (r) => `(()=>{const e=new Event("beforeinstallprompt",{cancelable:true});e.prompt=async()=>{window.pedida=1};e.userChoice=Promise.resolve({outcome:"${r}"});dispatchEvent(e)})()`;
try {
  let t = await c.pestana(); await t.enviar("Page.addScriptToEvaluateOnNewDocument", { source: `addEventListener("beforeinstallprompt",()=>{window.real=1})` }); await t.abrir(s.url); await t.hasta("window.real===1", 15000); ok("Chrome ofrece instalarla de verdad (evento propio del navegador)"); await t.cerrar();
  const nueva = async (u, antes = "") => { const t = await c.pestana(); await t.enviar("Page.addScriptToEvaluateOnNewDocument", { source: `addEventListener("beforeinstallprompt",(e)=>{if(e.isTrusted){e.preventDefault();e.stopImmediatePropagation()}});${antes}` }); if (u) await t.abrir(u); return t; };
  t = await nueva(s.url); await t.hasta(`[...document.querySelectorAll("button")].some(b=>b.innerText==="Instalar")`); await t.foto(`${id}-1-aviso`); assert.deepEqual(await t.flojo(), []); ok("sin instalar se ve el botón");
  await t.tocar("Instalar"); await espera(300); assert.match(await t.texto(), /tres puntitos/); await t.foto(`${id}-2-como`); assert.deepEqual(await t.flojo(), []); ok("si Chrome no lo ofrece, explica cómo");
  await t.ver(evento("dismissed")); await espera(200); assert.match(await t.texto(), /ya deja instalarla/); await t.foto(`${id}-3-ya-deja`); await t.tocar("Instalar", -1); assert.equal(await t.ver("window.pedida"), 1); await espera(200); assert(await ya(t)); ok("si dice que no, el botón sigue");
  await t.ver(evento("accepted")); await espera(100); await t.tocar("Instalar"); await espera(300); assert(!(await ya(t))); await t.ver(`dispatchEvent(new Event("appinstalled"))`); await espera(200); assert.match(await t.texto(), /Quedó instalada/); await t.foto(`${id}-4-quedo`); await t.tocar("Entendido"); ok("al instalarla se va y avisa dónde está");
  await t.cerrar(); t = await nueva(s.url); await espera(800); assert(!(await ya(t))); ok("ya instalada, abierta en Chrome: no se ve");
  await t.ver(evento("accepted")); await espera(200); assert(await ya(t)); ok("si la desinstaló, vuelve");
  await t.ver(`localStorage.removeItem("${clave}")`); await t.cerrar(); t = await nueva(s.url, `const m=matchMedia.bind(window);window.matchMedia=(q)=>q.includes("standalone")?{matches:true}:m(q)`); await espera(600); assert(!(await ya(t))); ok("abierta como app: no se ve");
  assert.deepEqual(c.errores, []);
} catch (x) { console.error(id, "MAL:", x.message); process.exitCode = 1 } finally { await c.cerrar(); await s.apagar(); }
