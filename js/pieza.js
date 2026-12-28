// El dibujito de cada pieza sale de lo que dice su nombre: una resistencia muestra sus bandas; un LED, su color.
const N = "http://www.w3.org/2000/svg", s = (t, a, ...h) => { const e = document.createElementNS(N, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...h.flat(9)); return e; };
const BANDA = ["#1a1a1a", "#7a4320", "#c8322b", "#e07a1f", "#e8c51d", "#2f8f4e", "#2b62b8", "#7d4bab", "#8b8f8d", "#f2f2ec"], NUM = String.raw`(\d+(?:[.,]\d+)?)`;
/** Las tres bandas del valor (código de 4 bandas), o null si no se puede leer o no tiene dos cifras. */
export function bandas(nombre) {
  const junto = /(\d)([kKM])(\d)(?!\d)/.exec(nombre); if (junto) nombre = `${junto[1]},${junto[3]} ${junto[2]}Ω`; // 4k7
  const m = new RegExp(`${NUM}\\s*(k|K|M)?\\s*(?:Ω|ohms?\\b)`, "u").exec(nombre) || new RegExp(`${NUM}\\s*(k|K)\\b`).exec(nombre) || new RegExp(`resist\\S*\\s+(?:de\\s+)?${NUM}()\\s*$`, "i").exec(nombre); if (!m) return null;
  const v = Math.round(Number(m[1].replace(",", ".")) * ({ k: 1e3, K: 1e3, M: 1e6 }[m[2]] || 1) * 100) / 100; if (v < 10) return null;
  const e = Math.floor(Math.log10(v) + 1e-9) - 1, c = v / 10 ** e; if (Math.abs(c - Math.round(c)) > 1e-6 || e > 9) return null;
  return [Math.floor(Math.round(c) / 10), Math.round(c) % 10, e];
}
const LED = { rojo: "#e5493a", verde: "#3fae62", amarillo: "#e8c51d", azul: "#3f7fe0", blanco: "#f2f2ec", naranja: "#e07a1f" };
export function icono(p) {
  const t = `${p.nombre} ${p.tipo}`.toLowerCase(), r = (x, y, w, h, c, q = 0) => s("rect", { x, y, width: w, height: h, rx: q, fill: c }), l = (d, c = "#8d9a93", w = 2.4) => s("path", { d, stroke: c, "stroke-width": w, fill: "none", "stroke-linecap": "round" });
  let g;
  if (/protoboard/.test(t)) g = [s("rect", { x: 4, y: 8, width: 32, height: 24, rx: 2, fill: "#e9e6da", stroke: "#8d9a93", "stroke-width": 1.5 }), r(4, 19, 32, 2, "#bdb9a8"), [0, 1, 2, 3, 4, 5].map((i) => [11, 15, 24, 28].map((y) => r(7 + i * 5, y, 2, 2, "#5b5f58")))];
  else if (/pulsador|bot[oó]n/.test(t)) g = [l("M10 6V34M30 6V34"), r(7, 9, 26, 22, "#2b3437", 3), s("circle", { cx: 20, cy: 20, r: 7.5, fill: /rojo|parada/.test(t) ? "#d8402f" : "#3fae62", stroke: "#b9beb5", "stroke-width": 2 })];
  else if (/tira/.test(t)) g = [s("rect", { x: 2, y: 12, width: 36, height: 16, rx: 2, fill: "#e9e6da", stroke: "#8d9a93", "stroke-width": 1.5 }), [0, 1, 2].map((i) => [r(5 + i * 12, 16, 8, 8, "#f3c66b", 1), r(7 + i * 12, 18, 4, 4, "#fff6d8", 1)])];
  else if (/fuente|cargador/.test(t)) g = [l("M31 26C38 26 37 35 30 36", "#8d9a93"), r(5, 9, 27, 20, "#39464a", 3), r(9, 13, 13, 5, "#c9d2bd", 1), l("M12 9V4M20 9V4", "#c4a24a", 3), r(26, 14, 3, 3, "#7dffa6", 1)];
  else if (/mult[ií]metro|t[eé]ster/.test(t)) g = [r(9, 3, 22, 34, "#e0a823", 3), r(12, 6, 16, 9, "#c9d2bd", 1), s("circle", { cx: 20, cy: 24, r: 6, fill: "#2b3437" }), l("M20 24L23 20", "#f2f2ec", 2)];
  else if (/motor/.test(t)) g = [r(5, 11, 22, 18, "#8fa39a", 3), r(9, 11, 2, 18, "#5f726a"), r(15, 11, 2, 18, "#5f726a"), r(27, 18, 9, 4, "#c9cfc9", 1), r(9, 29, 14, 4, "#39464a", 1)];
  else if (/resist/.test(t)) { const b = bandas(p.nombre); g = [l("M1 20H39"), r(8, 13, 24, 14, "#d9b98a", 5), b ? b.map((n, i) => r(12 + i * 5, 13, 3, 14, BANDA[n])) : [], b ? r(28, 13, 2, 14, "#b08d3c") : []]; }
  else if (/\bled\b/.test(t) && !/tira/.test(t)) { const c = Object.keys(LED).find((k) => t.includes(k)); g = [l("M16 26V37M24 26V34"), s("path", { d: "M11 26V15a9 9 0 0 1 18 0v11z", fill: LED[c] || "#9fb0a8" }), r(9, 24, 22, 4, LED[c] || "#9fb0a8", 1)]; }
  else if (/cable|dupont/.test(t)) g = [l("M7 30C7 12 20 34 20 20S33 26 33 9", "#e07a1f", 3), r(4, 28, 6, 9, "#1a1a1a", 1), r(30, 3, 6, 9, "#1a1a1a", 1)];
  else if (/esp32|placa|arduino/.test(t)) g = [r(10, 3, 20, 34, "#24557a", 2), r(13, 6, 14, 11, "#b9beb5", 1), [0, 1, 2, 3, 4].map((i) => [r(7, 8 + i * 6, 3, 3, "#c4a24a"), r(30, 8 + i * 6, 3, 3, "#c4a24a")])];
  else if (/sensor/.test(t)) g = [l("M14 24V37M20 24V37M26 24V37"), s("path", { d: "M10 24V13a10 9 0 0 1 20 0v11z", fill: "#3a4744", stroke: "#8d9a93" })];
  else if (/rel[eé]/.test(t)) g = [r(5, 9, 30, 22, "#2b62b8", 2), r(9, 13, 16, 14, "#7ea6e6", 1), [0, 1, 2].map((i) => r(28, 12 + i * 6, 4, 4, "#c4a24a"))];
  else g = [r(6, 14, 28, 20, "#a9865a", 2), s("path", { d: "M6 15L10 7H30L34 15z", fill: "#c9a676" }), r(17, 7, 6, 14, "#e3d3b0")]; // una cajita: no se sabe qué es
  return s("svg", { viewBox: "0 0 40 40", class: "ico", "aria-hidden": "true" }, g);
}
