// Maneja un Chrome con perfil temporal, en tamaño de celular, sin instalar nada. Lo usan las pruebas de esta carpeta.
import { spawn } from "node:child_process"; import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { fileURLToPath } from "node:url";
export const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const RUTAS = [process.env.CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"];

/** Levanta herramientas/servidor.mjs de la carpeta indicada. apagar() lo mata y confirma que ya no contesta. */
export async function servidor(carpeta = raiz, fijo) {
  const puerto = fijo || 8200 + Math.floor(Math.random() * 700);
  const p = spawn(process.execPath, [path.join(carpeta, "herramientas/servidor.mjs"), String(puerto)], { stdio: ["ignore", "pipe", "ignore"] });
  const anda = await new Promise((ok) => { p.stdout.once("data", () => ok(true)); p.once("exit", () => ok(false)); });
  if (!anda) { if (fijo) throw Error(`el puerto ${fijo} está ocupado`); return servidor(carpeta); } // otra prueba sorteó el mismo puerto: se prueba con otro
  const url = `http://localhost:${puerto}/`;
  return { url, puerto, async apagar() { p.kill(); await new Promise((ok) => (p.exitCode !== null || p.signalCode ? ok() : p.once("exit", ok))); try { await fetch(url); throw Error("sigue contestando"); } catch (x) { if (x.message === "sigue contestando") throw x; } } };
}
export async function chrome({ ancho = 360, alto = 740, fotos } = {}) {
  const exe = RUTAS.find((r) => r && fs.existsSync(r)); if (!exe) throw Error("No encontré Chrome: poné su ruta en la variable CHROME");
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), "prueba-app-")), bajadas = path.join(perfil, "bajadas");
  const p = spawn(exe, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${perfil}`, "--no-first-run", "--no-default-browser-check", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const ws = new WebSocket(await new Promise((ok, no) => { let t = ""; p.stderr.on("data", (d) => { t += d; const m = /ws:\/\/\S+/.exec(t); if (m) ok(m[0]); }); setTimeout(() => no(Error("Chrome no arrancó")), 20000).unref(); }));
  await new Promise((ok) => ws.addEventListener("open", ok));
  let n = 0; const pend = new Map(), errores = [];
  ws.addEventListener("message", ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { const { ok, no } = pend.get(m.id); pend.delete(m.id); m.error ? no(Error(m.error.message)) : ok(m.result); return; }
    if (m.method === "Runtime.exceptionThrown") errores.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) errores.push(m.params.args.map((a) => a.value ?? a.description).join(" "));
  });
  const enviar = (method, params = {}, sessionId) => new Promise((ok, no) => { pend.set(++n, { ok, no }); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
  ws.addEventListener("close", () => { for (const { no } of pend.values()) no(Error("Chrome se cerró")); pend.clear(); });
  await enviar("Browser.setDownloadBehavior", { behavior: "allow", downloadPath: bajadas });
  const control = { errores, perfil, bajadas, /** milisegundos que se adelanta el reloj de las pestañas nuevas */ reloj: 0 };
  async function pestana(url) {
    const { targetId } = await enviar("Target.createTarget", { url: "about:blank" }), { sessionId } = await enviar("Target.attachToTarget", { targetId, flatten: true }), S = (m, q) => enviar(m, q, sessionId);
    await S("Runtime.enable"); await S("Page.enable");
    if (control.reloj) await S("Page.addScriptToEvaluateOnNewDocument", { source: `{const R=Date;globalThis.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+${control.reloj})}static now(){return R.now()+${control.reloj}}}}` });
    if (process.env.TEMA) await S("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: process.env.TEMA }] }); await S("Emulation.setDeviceMetricsOverride", { width: ancho, height: alto, deviceScaleFactor: 2, mobile: true }); await S("Emulation.setTouchEmulationEnabled", { enabled: true });
    const t = {
      enviar: S,
      async ver(js) { const r = await S("Runtime.evaluate", { expression: js, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
      async abrir(u) { await S("Page.navigate", { url: u }); await t.hasta("document.readyState==='complete' && !document.body.innerText.includes('Abriendo…')"); await espera(450); },
      async hasta(js, ms = Number(process.env.ESPERA || 8000)) { const fin = Date.now() + ms; for (;;) { try { if (await t.ver(js)) return; } catch { /* todavía cargando */ } if (Date.now() > fin) throw Error(`No pasó a tiempo: ${js}`); await espera(60); } },
      /** Toca con el dedo un botón por su texto (o por selector con «css:»), como lo haría una persona. */
      async tocar(que, cual = 0) {
        const buscar = que.startsWith("css:") ? `[...document.querySelectorAll(${JSON.stringify(que.slice(4))})]` : `[...document.querySelectorAll("button,summary,a")].filter(b=>(b.getAttribute("aria-label")||b.innerText).trim()===${JSON.stringify(que)})`;
        const c = await t.ver(`(()=>{const hoja=document.querySelector("dialog[open]");const b=${buscar}.filter(x=>x.offsetParent&&(!hoja||hoja.contains(x))).at(${cual});if(!b||b.disabled)return null;b.scrollIntoView({block:"center"});const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,q=document.elementFromPoint(x,y);return{x,y,rapido:b.matches(".op,.acc,.teclas button"),tapado:!(q&&(b.contains(q)||q.contains(b)))}})()`);
        if (!c) throw Error(`No hay un botón «${que}» para tocar. En pantalla: ${(await t.texto()).slice(0, 400)}`);
        if (c.tapado) throw Error(`«${que}» está tapado`);
        await S("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: c.x, y: c.y }] }); await S("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await espera(c.rapido ? 50 : 460); // la app ignora toques por 0,4 s al cambiar de pantalla
      },
      hay: (que) => t.ver(`[...document.querySelectorAll("button")].some(b=>b.offsetParent&&!b.disabled&&(b.getAttribute("aria-label")||b.innerText).trim()===${JSON.stringify(que)})`),
      texto: async () => (await t.ver("document.body.innerText")).replace(/\u00a0/g, " "),
      async escribir(sel, txt) { await t.ver(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.focus();e.select?.()})()`); await S("Input.insertText", { text: txt }); await espera(60); },
      async foto(nombre) { if (!fotos) return; const { data } = await S("Page.captureScreenshot", { format: "png" }); fs.mkdirSync(fotos, { recursive: true }); fs.writeFileSync(path.join(fotos, `${nombre}.png`), Buffer.from(data, "base64")); },
      /** Lo que se sale de costado o mide menos de lo que un dedo acierta. */
      flojo: () => t.ver(`(()=>{const m=[];if(document.documentElement.scrollWidth>innerWidth)m.push("se sale de costado");for(const e of document.querySelectorAll("main,footer,header")){if(e.scrollWidth>e.clientWidth+1)m.push(e.tagName+" se sale de costado")}for(const c of document.querySelectorAll(".chapa,.gaveta,.boton,.op")){const k=c.getBoundingClientRect(),g=document.createRange();if(!k.width)continue;for(const e of c.querySelectorAll("*")){if(!e.checkVisibility())continue;for(const n of e.childNodes){if(n.nodeType!==3||!n.data.trim())continue;g.selectNodeContents(n);const r=g.getBoundingClientRect();if(r.right>k.right-4||r.left<k.left+4)m.push("se sale de su cuadro: "+n.data.trim().slice(0,40))}}}for(const b of document.querySelectorAll("button,a,input:not([hidden]),textarea,select,summary")){if(!b.offsetParent)continue;const r=b.getBoundingClientRect();if(r.height<43.5&&b.tagName!=="A")m.push("bajo ("+Math.round(r.height)+"): "+(b.innerText||b.getAttribute("aria-label")||b.tagName))}
        const C=(s)=>{const v=s.match(/[\\d.]+/g).map(Number);return{a:v[3]??1,l:v.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4}).reduce((t,x,i)=>t+x*[.2126,.7152,.0722][i],0)}},zona=document.querySelector("dialog[open]")||document.getElementById("app");
        for(const e of zona.querySelectorAll("*")){if(!e.checkVisibility()||e.closest("svg,:disabled")||![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))continue;let p=e,f=null;while(p){const g=getComputedStyle(p);if(g.backgroundImage!=="none"){const t=g.backgroundImage.match(/rgba?\\([^)]*\\)/g);f=t&&C(t[0]);break}const c=C(g.backgroundColor);if(c.a===1){f=c;break}p=p.parentElement}if(!f)continue;const g=getComputedStyle(e),t=C(g.color),r=(Math.max(t.l,f.l)+.05)/(Math.min(t.l,f.l)+.05),grande=parseFloat(g.fontSize)>=24||(parseFloat(g.fontSize)>=18.6&&g.fontWeight>=700);if(r<(grande?3:4.5))m.push("poco contraste ("+r.toFixed(1)+"): "+e.innerText.slice(0,40))}
        return m})()`),
      /** Elige un archivo en el selector de la página, como si se lo buscara en Descargas. */
      async archivo(ruta, sel = "input[type=file]") { const { root } = await S("DOM.getDocument"), { nodeId } = await S("DOM.querySelector", { nodeId: root.nodeId, selector: sel }); await S("DOM.setFileInputFiles", { nodeId, files: [ruta] }); },
      cerrar: () => enviar("Target.closeTarget", { targetId }),
    };
    if (url) await t.abrir(url); return t;
  }
  return Object.assign(control, { pestana, async cerrar() { const fin = new Promise((ok) => (p.exitCode !== null || p.signalCode ? ok() : p.once("exit", ok))), tope = setTimeout(() => p.kill(), 5000); enviar("Browser.close").catch(() => {}); await fin; clearTimeout(tope); /* a veces se cierra sin contestar: se espera a que termine, no a la respuesta */ await espera(300); try { fs.rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* lo limpia el sistema */ } } });
}
