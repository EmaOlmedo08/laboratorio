// Piezas de pantalla. Todo texto entra como texto, nunca como HTML: una copia importada no puede meter código.
// Es la misma base que usa Entrenamiento (js/base.js de ese repositorio).
export function h(tag, props, ...hijos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === false || v == null) continue;
    if (k === "on") for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === "style") el.style.cssText = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...hijos.flat(Infinity).filter((x) => x != null && x !== false).map((x) => (typeof x === "string" ? nb(x) : x)));
  return el;
}
// Que un número no quede separado de su unidad al cortar el renglón.
export const nb = (s) => s.replace(/(\d)-(?=\d)/g, "$1-\u2060").replace(/(\d) (?=(?:mA|A|V|Vcc|W|kW|bar|L\/min|rpm|m|mm|mm²|Ω|kΩ|%|N·m|min|minutos|días|grados|°C)(?![\p{L}\d]))/gu, "$1\u00a0");
export const boton = (txt, fn, cls = "boton", extra = {}) => h("button", { type: "button", class: cls, ...extra, on: { click: fn } }, txt);
export const num = (n) => String(n).replace(".", ",");
export const sinTilde = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/* Hoja que sube desde abajo */
const hoja = () => document.getElementById("hoja");
export function abrirHoja(titulo, ...cuerpo) {
  const d = hoja(); d.replaceChildren(h("h2", { id: "hoja-t" }, titulo), ...cuerpo.flat(Infinity).filter(Boolean));
  if (!d.dataset.lista) { d.dataset.lista = "1"; d.addEventListener("click", (ev) => { if (ev.target === d) d.close(); }); }
  if (!d.open) d.showModal();
}
export const cerrarHoja = () => { if (hoja().open) hoja().close(); };

export async function copiarTexto(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch {
    const a = h("textarea", { style: "position:fixed;opacity:0" }); a.value = t; (hoja().open ? hoja() : document.body).append(a); a.select();
    const ok = document.execCommand("copy"); a.remove(); return ok;
  }
}
export function bajarArchivo(nombre, texto, tipo = "application/json") {
  const u = URL.createObjectURL(new Blob([texto], { type: tipo })), a = h("a", { href: u, download: nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
