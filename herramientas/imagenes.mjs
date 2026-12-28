// Rehace las dos imágenes que se ven en GitHub y al compartir el enlace, con la app tal como está hoy. Necesita Chrome.
//   node herramientas/imagenes.mjs
// Correlo cuando cambie el aspecto. Deja docs/portada.png (README) y docs/vista-previa.png (WhatsApp).
import fs from "node:fs"; import path from "node:path"; process.env.TEMA = "dark"; const { chrome, servidor, raiz, espera } = await import("../pruebas/navegador/chrome.mjs");
const EN_LA_VISTA = 1, TITULO = "M.E.W.A. Lab", BAJADA = "Armá, cortá un cable y fijate qué pasa", FONDO = "#18313b";
/** Las pantallas que se muestran, con piezas de ejemplo. */
async function pantallas() {
  let t = await c.pestana(s.url); await t.ver(`(async()=>{const L=await import("./js/datos.js"),d=L.vacio();for(const [nombre,cantidad,tipo,lugar] of [["Cable dupont macho-hembra",40,"Cable","Bolsa"],["ESP32 DevKit WROOM-32",2,"Placa","Caja 1"],["Sensor de temperatura DS18B20",3,"Sensor","Caja 1"],["LED rojo 5 mm",20,"LED","Caja 2"],["Pulsador 12 mm",6,"Pulsador","Caja 2"],["Resistencia 330 Ω",25,"Resistencia","Caja 2"],["Protoboard 830 puntos",1,"","Escritorio"]])L.guardarPieza(d,{nombre,cantidad,tipo,lugar});localStorage.setItem("laboratorio:datos",JSON.stringify(d));localStorage.setItem("laboratorio:instalada","1")})()`); await t.cerrar();
  t = await c.pestana(s.url); await t.ver(`document.querySelector(".instalar")?.remove()`); const inicio = await sacar(t);
  await t.tocar("Probarla en el dibujo"); await t.tocar("Apretar marcha"); await t.tocar("Sacar el puente"); await t.tocar("Anda"); await t.tocar("Para"); await t.tocar("Apretar marcha"); await t.tocar("Cortar el cable"); const cortado = await sacar(t);
  await t.tocar("Salir"); await t.tocar("Piezas"); const piezas = await sacar(t); await t.cerrar(); return [inicio, cortado, piezas];
}
const s = await servidor(), c = await chrome({ ancho: 360, alto: 740 }), b64 = (f) => fs.readFileSync(path.join(raiz, f)).toString("base64");
const sacar = async (t) => { await espera(300); return (await t.enviar("Page.captureScreenshot", { format: "png" })).data; };
/** Arma una página con las capturas y la guarda como imagen. */
async function componer(archivo, ancho, alto, html) {
  const t = await c.pestana(s.url); await t.enviar("Emulation.setDeviceMetricsOverride", { width: ancho, height: alto, deviceScaleFactor: 1, mobile: false }); await t.enviar("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  const { frameTree } = await t.enviar("Page.getFrameTree"); await t.enviar("Page.setDocumentContent", { frameId: frameTree.frame.id, html: `<style>@font-face{font-family:B;font-weight:400;src:url(${s.url}letras/barlow-400.woff)}@font-face{font-family:B;font-weight:600;src:url(${s.url}letras/barlow-600.woff)}*{box-sizing:border-box}body{margin:0;font:400 38px/1.3 B}</style>${html}` });
  await t.ver(`Promise.all([document.fonts.load("400 38px B"),document.fonts.load("600 38px B"),...[...document.images].map(i=>i.decode())])`); fs.writeFileSync(path.join(raiz, "docs", archivo), Buffer.from(await sacar(t), "base64")); console.log(`docs/${archivo}`, Math.round(fs.statSync(path.join(raiz, "docs", archivo)).size / 1024), "KB"); await t.cerrar();
}
try {
  const fotos = await pantallas(), img = (d, e) => `<img src="data:image/png;base64,${d}" style="${e}">`;
  await componer("portada.png", 1120, 740, `<div style="display:flex;gap:20px">${fotos.map((f) => img(f, "width:360px;height:740px")).join("")}</div>`);
  await componer("vista-previa.png", 1200, 630, `<div style="position:relative;width:1200px;height:630px;overflow:hidden;background:${FONDO};color:#eeeadf;padding:100px 0 0 90px"><img src="data:image/png;base64,${b64("iconos/icono-192.png")}" style="width:112px;border-radius:24px;display:block"><div style="font:600 88px/1.1 B;margin-top:36px">${TITULO}</div><div style="width:560px;margin-top:22px;color:#b7c8c8">${BAJADA}</div><div style="font-weight:600;color:#97dbab;margin-top:18px">Anda sin internet</div>${img(fotos[EN_LA_VISTA], "position:absolute;left:739px;top:69px;width:382px;border:12px solid #0b1417;border-radius:40px;outline:2px solid #4c625a")}</div>`);
  if (c.errores.length) throw Error(c.errores.join("\n"));
} catch (x) { console.error(x.message); process.exitCode = 1; } finally { await c.cerrar(); await s.apagar().catch(() => {}); }
