// Carga por cable: arma en el momento el «manifest» que pide ESP Web Tools, con el archivo que eligió la persona.
// El archivo no sale del teléfono. El programa lleva claves adentro, por eso no está publicado acá.
const $ = (id) => document.getElementById(id);
/** ¿Es un programa completo para una ESP32 común? Devuelve el motivo si no lo es. */
export function revisar(b) {
  if (b.length < 0x10000) return "Ese archivo es muy chico para ser el programa de la placa.";
  if (b[0] === 0xe9) return "Ese archivo no es para la primera carga. Buscá el que termina en .factory.bin; el .ota.bin es para actualizar por wifi.";
  if (b[0] !== 0xff || b[0x1000] !== 0xe9) return "Ese archivo no es un programa de ESP32.";
  if (b[0x100c] !== 0) return "Ese programa es para otro modelo de ESP32.";
  return "";
}
if (typeof document !== "undefined") {
  const estado = (t, cls = "suave") => { $("estado").textContent = t; $("estado").className = cls; };
  $("elegir").addEventListener("click", () => $("archivo").click());
  $("archivo").addEventListener("change", async () => {
    const f = $("archivo").files[0]; if (!f) return; const mal = revisar(new Uint8Array(await f.arrayBuffer()));
    $("lugar").replaceChildren(); if (mal) { estado(mal, "falto"); return; }
    if (!("usb" in navigator) && !("serial" in navigator)) { estado("Este navegador no puede hablar con la placa. Abrí esta página en Chrome.", "falto"); return; }
    try { await import("../cargador/install-button.js"); } catch { estado("Falta internet para abrir el cargador. Conectate y elegí el archivo de nuevo.", "falto"); return; }
    const url = (x, tipo) => URL.createObjectURL(new Blob([x], { type: tipo }));
    const manifest = { name: "Laboratorio", version: f.name, new_install_prompt_erase: true, builds: [{ chipFamily: "ESP32", improv: false, parts: [{ path: url(f, "application/octet-stream"), offset: 0 }] }] };
    const b = document.createElement("esp-web-install-button"), a = Object.assign(document.createElement("button"), { type: "button", className: "boton", textContent: "Cargar", slot: "activate" });
    b.setAttribute("manifest", url(JSON.stringify(manifest), "application/json")); b.append(a); $("lugar").append(b); estado(`${f.name}: es el correcto.`, "listo");
  });
}
