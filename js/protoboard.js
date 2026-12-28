// El dibujo de una práctica: la protoboard, la placa y los cables, tal como están en ese momento.
import { estado } from "./circuito.js";
const COLOR = { rojo: "#d8402f", amarillo: "#f0c14b", azul: "#4b8fdc", negro: "#101719", verde: "#46b36b" };
const X = { p: 138, m: 152, a: 176, b: 190, c: 204, d: 218, e: 232, f: 262, g: 276, h: 290, i: 304, j: 318 }, Y = (n) => 30 + 14 * (n - 1);
const trazo = (d, color) => `<path d="${d}" fill="none" stroke="#0008" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${color}" stroke-width="4.5" stroke-linecap="round"/>`;
const cartel = (x, y, t) => `<rect x="${x - 3}" y="${y - 13}" width="48" height="17" rx="2" fill="#e9e6da"/><text x="${x + 1}" y="${y}" font-size="14" font-weight="600" fill="#16262c">${t}</text>`;
const agujeros = Array.from({ length: 20 }, (_, i) => Object.values(X).map((x) => `<rect x="${x - 2}" y="${Y(i + 1) - 2}" width="4" height="4" rx="1"/>`).join("")).join("");

/** hasta: qué pasos del armado se ven. nuevo: cuál se resalta. e: el estado, como en circuito.js. tocar(que): si el dibujo responde. */
export function dibujo(p, { hasta = 9, nuevo = 0, e = {}, tocar, recorte } = {}) {
  const s = estado(p, { ...e, motor: !!e.motor }), g = (paso, dentro, que) => `<g${que && tocar ? ` data-toca="${que}"` : ""}${nuevo === paso ? ' class="nuevo"' : ""}>${dentro}</g>`;
  const pulsador = (q, que, color, texto) => g(q.paso, `<rect x="230" y="${Y(q.fila) - 5}" width="34" height="38" rx="3" fill="#2b3437"/><circle cx="247" cy="${Y(q.fila) + 14}" r="11" fill="${e[que] ? "#1b2225" : color}" stroke="#aab4b2" stroke-width="2"/><rect x="222" y="${Y(q.fila) - 12}" width="50" height="52" fill="transparent"/>${cartel(276, Y(q.fila) + 5, texto)}`, que);
  const f = Y(p.parada.fila), puente = e.parada ? `M262 ${f + 28}C262 ${f - 4} 256 ${f - 24} 240 ${f - 26}` : `M232 ${f}C236 ${f - 22} 262 ${f - 16} 262 ${f + 28}`;
  const cables = p.cables.filter((c) => c.paso <= hasta).map((c) => g(c.paso, e.corte === c.id ? `<path d="${c.camino}" fill="none" stroke="#ff7a63" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>` : trazo(c.camino, COLOR[c.color]))).join("");
  const a = Y(15), b = Y(19);
  const t = `<rect width="360" height="316" fill="#10262e"/><rect x="124" y="14" width="210" height="294" rx="5" fill="#e9e6da"/><rect x="243" y="14" width="8" height="294" fill="#cfcbbb"/><path d="M131 22V300" stroke="${COLOR.rojo}" stroke-width="1.5"/><path d="M159 22V300" stroke="#3a6ea8" stroke-width="1.5"/><g fill="#77766c">${agujeros}</g>
<g font-size="9.5" fill="#6a6a60" text-anchor="middle">${[5, 10, 15, 20].map((n) => `<text x="165.5" y="${Y(n) + 3.5}">${n}</text>`).join("")}</g>
<rect x="10" y="14" width="66" height="294" rx="6" fill="#0b1417"/><rect x="18" y="120" width="34" height="64" rx="3" fill="#aeb4ad"/><text transform="translate(40 152) rotate(-90)" text-anchor="middle" font-size="13" fill="#16262c">ESP32</text>
<g font-size="15" font-weight="600" fill="#f1eee4" text-anchor="end">${p.patas.map(([n, y]) => `<text x="68" y="${y + 5}">${n}</text><circle cx="76" cy="${y}" r="4" fill="#c4a24a"/>`).join("")}</g>
${cables}${hasta >= p.marcha.paso ? pulsador(p.marcha, "marcha", COLOR.verde, "marcha") : ""}${hasta < p.parada.paso ? "" : e.cerrado === false ? pulsador(p.parada, "parada", COLOR.rojo, "parada") : g(p.parada.paso, `${trazo(puente, COLOR.verde)}<rect x="222" y="${f - 22}" width="50" height="56" fill="transparent"/>${cartel(276, f + 5, "puente")}`, "parada")}
${hasta < p.led.paso ? "" : g(p.led.paso, `<path d="M190 ${a}V${b}" stroke="#8d9a93" stroke-width="3"/><rect x="184.5" y="${a + 14}" width="11" height="28" rx="4" fill="#d9b98a" stroke="#5e4a2c"/><path d="M185 ${a + 20}h10M185 ${a + 26}h10" stroke="#e07a1f" stroke-width="3"/><path d="M185 ${a + 32}h10" stroke="#7a4320" stroke-width="3"/><path d="M204 ${b}H262M218 ${b + 14}H262" stroke="#8d9a93" stroke-width="2.6"/><path d="M214 ${b - 7}h8M218 ${b - 11}v8" stroke="#16262c" stroke-width="2"/>${s.led ? `<circle cx="276" cy="${b + 7}" r="28" fill="#3ddc7455"/>` : ""}<path d="M260 ${b - 5}h16a12 12 0 0 1 0 24h-16z" fill="${s.led ? "#7dffa6" : "#2f6b45"}" stroke="#16262c" stroke-width="1.5"/>${cartel(262, Y(17) + 3, "motor")}`)}`;
  const caja = document.createElement("div"); caja.className = "dibujo";
  caja.innerHTML = `<svg viewBox="${recorte || "0 0 360 316"}" role="img" aria-label="Protoboard de «${p.nombre}». ${s.led ? "Motor en marcha" : "Motor parado"}." font-family="Barlow Semi Condensed,Roboto Condensed,sans-serif"${recorte ? ' preserveAspectRatio="xMidYMid slice"' : ""}>${t}</svg>`;
  if (tocar) caja.addEventListener("click", (ev) => { const q = ev.target.closest("[data-toca]"); if (q) tocar(q.dataset.toca); });
  return caja;
}
