// Instalar la app desde la app. Chrome avisa cuándo deja hacerlo; mientras no avise, el botón explica cómo hacerlo a mano.
// Es el mismo archivo en Entrenamiento y en Laboratorio.
import { h, boton, abrirHoja, cerrarHoja } from "./base.js";
let pedido = null, puesta = true, clave = "", nombre = "", repintar = () => {}, explicando = false; // hasta saber, como si ya estuviera: así no aparece y desaparece
const anotar = (si) => { puesta = si; try { if (si) localStorage.setItem(clave, "1"); else localStorage.removeItem(clave); } catch { /* sin lugar: se vuelve a preguntar la próxima */ } };

/** id: prefijo para recordar que ya está instalada. alCambiar: se llama cuando el botón tiene que aparecer o irse. */
export async function cuidarInstalacion(id, comoSeLlama, alCambiar) {
  clave = `${id}:instalada`; nombre = comoSeLlama; repintar = alCambiar;
  // Chrome solo ofrece instalar lo que no está instalado: su aviso vale más que lo anotado.
  addEventListener("beforeinstallprompt", (ev) => { ev.preventDefault(); pedido = ev; anotar(false); repintar(); if (explicando && document.getElementById("hoja").open) explicar(); });
  addEventListener("appinstalled", () => { pedido = null; anotar(true); repintar(); abrirHoja("Quedó instalada", h("p", {}, `Buscá el ícono de ${nombre} en tu celular y abrila siempre desde ahí. Lo que ya hiciste sigue guardado.`), boton("Entendido", cerrarHoja, "boton", { style: "margin-top:16px" })); });
  if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) return anotar(true);
  let esta = false; try { esta = localStorage.getItem(clave) === "1" || (await navigator.getInstalledRelatedApps?.() || []).length > 0; } catch { /* este navegador no lo sabe decir */ }
  if (!pedido) { puesta = esta; if (!esta) repintar(); }
}
async function instalar() {
  if (!pedido) return explicar();
  const p = pedido; pedido = null; cerrarHoja();
  try { await p.prompt(); if ((await p.userChoice).outcome === "accepted") anotar(true); } catch { explicar(); }
  repintar();
}
function explicar() {
  const iphone = /iPhone|iPad/.test(navigator.userAgent), paso = (...x) => h("li", {}, ...x), b = (t) => h("b", {}, t); explicando = true;
  abrirHoja("Cómo instalarla", pedido ? h("p", {}, "Chrome ya deja instalarla desde acá.") : h("ol", { class: "comoinstalar" }, iphone ? [paso("Tocá ", b("Compartir"), ", el cuadrado con la flecha."), paso("Elegí ", b("Agregar a inicio"), ".")] : [paso("Tocá los ", b("tres puntitos"), " de Chrome, arriba a la derecha."), paso("Elegí ", b("Agregar a la pantalla principal"), "."), paso("Tocá ", b("Instalar"), ".")]),
    !pedido && h("p", { class: "chico suave", style: "margin-top:12px" }, iphone ? "Si no aparece, abrí esta página en Safari." : "Si no ves los tres puntitos o no aparece «Instalar», copiá el enlace y abrilo en Chrome. Si ya la tenés, abrila desde su ícono."),
    h("div", { class: pedido ? "dos" : "", style: "margin-top:16px" }, boton(pedido ? "Ahora no" : "Entendido", cerrarHoja, "boton sec"), pedido && boton("Instalar", instalar)));
}
/** El aviso con el botón, o false si ya está instalada. */
export const avisoInstalar = () => !puesta && h("div", { class: "aviso instalar" }, h("span", {}, "Instalala y queda como una app más, con su ícono."), boton("Instalar", instalar, "boton sec"));
