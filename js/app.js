// Pantallas: Piezas, Proyectos, Placa y Más. Las cuentas están en datos.js.
import { icono } from "./pieza.js";
import * as L from "./datos.js";
import { h, boton, cuantos, sinTilde, abrirHoja, cerrarHoja, copiarTexto, bajarArchivo } from "./base.js";
import { avisoInstalar, cuidarInstalacion } from "./instalar.js";

const app = document.getElementById("app"), datos = new L.Datos(localStorage), d = () => datos.d;
let ruta = [], busca = "", filtro = "todas", aviso = "", nuevaVersion = null, protegido = null;
const dia = (t) => new Date(t).toLocaleDateString("es-AR", { day: "numeric", month: "numeric" });

/* ---------- Navegación: con #, así el botón atrás del celular no cierra la app ---------- */
const VISTAS = { piezas: verPiezas, pieza: verPieza, proyectos: verProyectos, proyecto: verProyecto, placa: verPlaca, mas: verMas };
const PESTANAS = [["piezas", "Piezas"], ["proyectos", "Proyectos"], ["placa", "Placa"], ["mas", "Más"]], MADRE = { pieza: "piezas", proyecto: "proyectos" };
const ir = (v) => { if (location.hash === "#" + v) mostrar(); else location.hash = v; };
function mostrar() {
  ruta = location.hash.slice(1).split("/"); const [v, id] = ruta;
  if (!VISTAS[v] || (v === "pieza" && (!d().piezas[id] || d().piezas[id].borrada)) || (v === "proyecto" && (!d().proyectos[id] || d().proyectos[id].borrado))) ruta = [MADRE[v] || "piezas"];
  cerrarHoja(); pintar();
}
addEventListener("hashchange", () => { aviso = ""; mostrar(); });
function pintar(mismoLugar) {
  const y = mismoLugar ? app.querySelector("main")?.scrollTop : 0, v = VISTAS[ruta[0]](ruta[1]);
  const main = h("main", { tabindex: "-1" }, datos.error && h("p", { class: "peligro", role: "alert" }, datos.error), nuevaVersion && h("div", { class: "aviso", style: "margin:0 0 14px" }, h("span", {}, "Hay una versión nueva de la app."), boton("Actualizar", actualizar, "enlace")), ruta[0] === "piezas" && avisoInstalar(), v.main);
  app.replaceChildren(...[main, v.footer && h("footer", {}, v.footer), h("nav", { "aria-label": "Pantallas" }, PESTANAS.map(([id, t]) => boton(t, () => ir(id), "", { "data-i": id, "aria-current": (MADRE[ruta[0]] || ruta[0]) === id && "page" })))].filter(Boolean));
  if (mismoLugar) main.scrollTop = y; else main.focus({ preventScroll: true });
}
/** Hace un cambio, lo guarda y vuelve a pintar. Si algo no va, devuelve el motivo y no cambia nada. */
function cambiar(fn) {
  const antes = structuredClone(d()); let r; try { r = fn(d()); } catch (x) { datos.d = antes; return x.message; }
  datos.guardar(); cuidar(); return typeof r === "string" ? r : "";
}

/* ---------- Formularios ---------- */
const campo = (nombre, valor = "", extra = {}, tag = "input") => { const c = h(tag, { autocomplete: "off", ...extra }); c.value = valor; return { c, el: h("label", { class: "campo" }, nombre, c), get v() { return c.value; } }; };
/** Hoja con campos: acciones = [[texto, fn, clase]]. Si fn devuelve un texto, es un error y la hoja sigue abierta. */
function formulario(titulo, cuerpo, acciones) {
  const error = h("p", { class: "error", role: "alert", hidden: true });
  abrirHoja(titulo, cuerpo, error, h("div", { class: "dos acciones" }, acciones.map(([t, fn, cls = "boton"]) => boton(t, () => { const e = fn(); error.hidden = !e; error.textContent = e || ""; if (e) error.scrollIntoView({ block: "nearest" }); }, cls))));
}
const cancelar = ["Cancelar", () => { cerrarHoja(); }, "boton sec"];
function contador(valor = "1") {
  const c = h("input", { inputmode: "numeric", "aria-label": "Cuántas", autocomplete: "off" }), mas = (n) => () => { c.value = String(Math.max(0, (parseInt(c.value, 10) || 0) + n)); }; c.value = valor;
  return { el: h("div", { class: "cuenta" }, boton("−", mas(-1), "", { "aria-label": "Una menos" }), c, boton("+", mas(1), "", { "aria-label": "Una más" })), get v() { return c.value; } };
}
const sugerencias = (id, clave) => h("datalist", { id }, [...new Set(L.piezas(d()).map((p) => p[clave]).filter(Boolean))].map((v) => h("option", { value: v })));

function editarPieza(p, alGuardar) {
  const nombre = campo("Nombre", p?.nombre, { placeholder: "Resistencia 330 Ω" }), n = !p?.id && campo("Cuántas tenés", "", { inputmode: "numeric", placeholder: "0" }), tipo = campo("Tipo", p?.tipo, { list: "l-tipo", placeholder: "Sensor, resistencia, cable" }), lugar = campo("Dónde está", p?.lugar, { list: "l-lugar", placeholder: "Caja 2" });
  const minimo = campo("Avisarme si quedan menos de", p?.minimo || "", { inputmode: "numeric", placeholder: "No avisar" }), nota = campo("Nota", p?.nota, { placeholder: "Modelo, tensión, enlace a la hoja de datos" }, "textarea");
  const guardar = () => { let r; const e = cambiar((x) => { r = L.guardarPieza(x, { id: p?.id, nombre: nombre.v, cantidad: n?.v, tipo: tipo.v, lugar: lugar.v, minimo: minimo.v, nota: nota.v }); }); return e || (alGuardar?.(r), ""); };
  const listo = () => { const e = guardar(); if (!e) { cerrarHoja(); pintar(true); } return e; };
  const otra = () => { const t = tipo.v, l = lugar.v, x = nombre.v.trim(), e = guardar(); if (e) return e; pintar(true); editarPieza({ tipo: t, lugar: l }); document.getElementById("hoja").querySelector("h2").after(h("p", { class: "listo chico", role: "status" }, `«${x}» quedó cargada.`)); };
  formulario(p?.id ? "Editar la pieza" : "Agregar una pieza", [nombre.el, n && n.el, tipo.el, lugar.el, h("details", { open: !!(p?.minimo || p?.nota) }, h("summary", {}, "Aviso de reposición y nota"), minimo.el, nota.el), sugerencias("l-tipo", "tipo"), sugerencias("l-lugar", "lugar")], [alGuardar || p?.id ? cancelar : ["Guardar y otra", otra, "boton sec"], ["Guardar", listo]]);
  nombre.c.focus();
}

/* ---------- Piezas ---------- */
function verPiezas() {
  const todas = L.piezas(d()).map((p) => ({ p, r: L.reparto(d(), p.id), pocas: L.pocas(d(), p) })), atender = todas.filter((x) => x.pocas || x.r.faltan), lugar = h("div"), cuenta = h("p", { class: "suave chico cuantas", "aria-live": "polite", style: "margin-top:12px" });
  if (!atender.length) filtro = "todas";
  const dibujar = () => {
    const q = sinTilde(busca).split(/\s+/).filter(Boolean), l = (filtro === "faltan" ? atender : todas).filter(({ p }) => { const t = sinTilde([p.nombre, p.tipo, p.lugar, p.nota].join(" ")); return q.every((x) => t.includes(x)); });
    cuenta.textContent = q.length && !l.length ? `Nada con «${busca.trim()}».` : cuantos(l.length, "pieza", "piezas");
    // Como están guardadas: una etiqueta por caja o cajón, y al final lo que todavía no tiene lugar.
    const cajas = new Map(); for (const x of l) { const k = L.igual(x.p.lugar); cajas.set(k, [...(cajas.get(k) || []), x]); }
    const fila = ({ p, r, pocas }) => h("button", { type: "button", class: "con", on: { click: () => ir(`pieza/${p.id}`) } }, icono(p), h("span", { class: "n" }, p.nombre), h("span", { class: "d" }, p.tipo || "Sin tipo"),
      h("span", { class: "c" + (pocas || r.faltan ? " pocas" : "") }, String(r.hay), h("small", {}, r.faltan ? falta(r.faltan) : pocas ? "quedan pocas" : r.libres < r.hay ? `${r.libres} ${r.libres === 1 ? "libre" : "libres"}` : "")));
    lugar.replaceChildren(...[...cajas].sort(([a], [b]) => !a - !b || a.localeCompare(b, "es", { numeric: true })).map(([k, xs]) => h("section", { class: "gaveta" + (k ? "" : " sin") }, h("h2", { class: k ? "lugar" : "lugar sin" }, xs[0].p.lugar || "Sin lugar"), h("div", { class: "renglones" }, xs.map(fila)))));
  };
  if (!todas.length) return { main: [h("h1", {}, "Tus piezas"), h("p", { style: "margin-top:12px" }, "Empezá por una sola caja. Pegale una etiqueta que diga «Caja 1» y cargá lo que tiene adentro. Con 10 piezas por día, en dos semanas está todo."),
      h("section", { class: "gaveta sin" }, h("h2", { class: "lugar" }, "Caja 1"), h("p", { class: "suave", style: "margin:4px 0 10px" }, "¿Qué hay adentro?"), h("div", { class: "arranque" }, [["Resistencia"], ["LED"], ["Cable"], ["Sensor"], ["Placa ESP32", "Placa"], ["Módulo relé", "Relé"]].map(([t, tipo = t]) => h("button", { type: "button", on: { click: () => editarPieza({ nombre: t + " ", tipo, lugar: "Caja 1" }) } }, icono({ nombre: t, tipo: "" }), h("span", {}, t))))),
      h("p", { class: "suave", style: "margin-top:16px" }, "¿Ya tenías una copia? Traela desde Más.")], footer: boton("Agregar una pieza", () => editarPieza()) };
  const b = h("input", { type: "search", "aria-label": "Buscar una pieza", placeholder: "Buscar: sensor, caja 2, 330", on: { input: () => { busca = b.value; dibujar(); } } }); b.value = busca; dibujar();
  return { main: [h("h1", { style: "margin-bottom:14px" }, "Tus piezas"), b, atender.length > 0 && h("div", { class: "filtros" }, [["todas", "Todas"], ["faltan", `Para reponer: ${atender.length}`]].map(([k, t]) => boton(t, () => { filtro = k; pintar(true); }, "filtro", { "aria-pressed": String(filtro === k) }))), cuenta, lugar], footer: boton("Agregar una pieza", () => editarPieza()) };
}
function mover(p, tipo, titulo, ayuda) {
  const n = contador(tipo === "conteo" ? String(L.cantidad(d(), p.id)) : "1"), ps = L.proyectos(d()).filter((x) => !x.terminado || (tipo === "entro" && L.usadas(d(), x.id, p.id))), pr = ps.length && tipo !== "conteo" && tipo !== "rompio" && campo(tipo === "salio" ? "Para un proyecto" : "Vuelve de un proyecto", "", {}, "select"), nota = campo("Nota", "", { placeholder: "Opcional" });
  if (pr) { pr.c.append(h("option", { value: "" }, "No"), ...ps.map((x) => h("option", { value: x.id }, x.nombre))); pr.c.value = ""; }
  formulario(titulo, [h("p", { class: "suave chico" }, p.nombre), ayuda && h("p", { class: "chico", style: "margin-top:6px" }, ayuda), n.el, pr && pr.el, nota.el], [cancelar, ["Anotar", () => {
    const e = cambiar((x) => { const deja = tipo === "salio" && !(pr && pr.v) ? L.reparto(x, p.id).hay - L.reparto(x, p.id).libres : 0; L.mover(x, { pieza: p.id, tipo, n: n.v, proyecto: (pr && pr.v) || undefined, nota: nota.v }); if (deja && L.cantidad(x, p.id) < deja) aviso = "Ojo: algunas de las que salieron estaban reservadas para un proyecto."; });
    if (!e) { cerrarHoja(); pintar(true); aviso = ""; } return e; }]]);
}
function verPieza(id) {
  const p = d().piezas[id], r = L.reparto(d(), id), dato = (a, b) => h("div", {}, h("dt", {}, a), h("dd", {}, b)), hist = d().movimientos.filter((m) => m.pieza === id).slice(-60).reverse();
  return { main: [h("div", { class: "barra" }, boton("Volver", () => ir("piezas"), "salir", { "data-i": "volver" }), h("span", { style: "flex:1" }), boton("Editar", () => editarPieza(p), "salir", { style: "padding:0", "data-i": "editar" })), h("h1", { style: "margin-bottom:14px" }, p.nombre), aviso && h("p", { class: "aviso", role: "status", style: "margin:0 0 14px" }, aviso),
      h("div", { class: "chapa" }, h("dl", { class: "datos" }, dato("Hay", String(r.hay)), r.libres !== r.hay && dato("Libres", String(r.libres)), r.partes.filter((x) => x.pide).map((x) => dato(`Para ${d().proyectos[x.proyecto].nombre}`, x.faltan ? `${x.reservadas} de ${x.pide}` : String(x.reservadas))), p.lugar && dato("Está en", p.lugar), p.tipo && dato("Tipo", p.tipo), p.minimo > 0 && dato("Avisa con menos de", String(p.minimo)))),
      p.nota && h("p", { style: "margin-top:14px;white-space:pre-wrap" }, p.nota),
      h("div", { class: "tres", style: "margin-top:16px" }, boton("Entró", () => mover(p, "entro", "¿Cuántas entraron?"), "boton sec"), boton("Salió", () => mover(p, "salio", "¿Cuántas salieron?"), "boton sec"), boton("Se rompió", () => mover(p, "rompio", "¿Cuántas se rompieron?"), "boton sec")),
      h("div", { class: "enlaces" }, boton("Contar de nuevo", () => mover(p, "conteo", "¿Cuántas hay de verdad?", "Queda anotada la diferencia."), "enlace"), boton("Reservar para un proyecto", () => pedirPara(p), "enlace")),
      h("h2", {}, "Movimientos"), hist.length ? h("ul", { class: "historia" }, hist.map((m) => h("li", {}, h("b", {}, m.n > 0 ? `+${m.n}` : `−${-m.n}`), h("span", {}, [m.tipo === "entro" && m.proyecto ? "Volvió" : L.TIPOS[m.tipo], m.proyecto && d().proyectos[m.proyecto]?.nombre, m.nota].filter(Boolean).join(", ")), h("span", {}, dia(m.t))))) : h("p", { class: "suave" }, "Todavía no hubo."),
      h("div", { class: "aparte" }, boton("Borrar esta pieza", () => formulario("¿Borrar esta pieza?", h("p", {}, `«${p.nombre}» deja de verse. Sus movimientos quedan en la copia.`), [["Borrar", () => { const e = cambiar((x) => L.borrarPieza(x, id)); if (!e) { cerrarHoja(); ir("piezas"); } return e; }, "boton sec borra"], ["Cancelar", () => { cerrarHoja(); }]]), "enlace borra", { "data-i": "borrar" }))] };
}
function pedirPara(p) {
  const l = L.proyectos(d()).filter((x) => !x.terminado); if (!l.length) return formulario("Todavía no hay proyectos", h("p", {}, "Creá uno en Proyectos y después pedile piezas."), [cancelar, ["Ir a Proyectos", () => { cerrarHoja(); ir("proyectos"); }]]);
  const s = campo("Proyecto", "", {}, "select"), n = contador(); s.c.append(...l.map((x) => h("option", { value: x.id }, x.nombre))); s.c.value = l[0].id;
  formulario("Reservar para un proyecto", [h("p", { class: "suave chico" }, p.nombre), s.el, n.el], [cancelar, ["Reservar", () => { const e = cambiar((x) => { if (n.v === "0") return "Poné cuántas."; L.pedir(x, s.v, p.id, Number(n.v) + (x.pedidos[`${s.v}|${p.id}`]?.n || 0)); }); if (!e) { cerrarHoja(); pintar(true); } return e; }]]);
}

/* ---------- Proyectos ---------- */
const falta = (n) => `${n === 1 ? "falta" : "faltan"} ${n}`;
const estadoDe = (id) => { const l = L.lista(d(), id), f = l.reduce((n, x) => n + x.faltan, 0), r = l.reduce((n, x) => n + x.reservadas, 0); return !l.length ? ["Sin piezas", ""] : f ? [f === 1 ? "Falta 1" : `Faltan ${f}`, "falto"] : r ? ["Está todo", "listo"] : ["Piezas puestas", "listo"]; };
function verProyectos() {
  const l = L.proyectos(d());
  return { main: [h("h1", {}, "Tus proyectos"), !l.length && h("p", { style: "margin-top:12px" }, "Un proyecto reserva las piezas que necesita y te dice cuáles faltan."),
      h("div", { class: "renglones" }, l.map((p) => { const [t, c] = estadoDe(p.id), n = L.lista(d(), p.id).length; return h("button", { type: "button", on: { click: () => ir(`proyecto/${p.id}`) } }, h("span", { class: "n" }, p.nombre), h("span", { class: "d" }, cuantos(n, "tipo de pieza", "tipos de pieza")), h("span", { class: "c", style: "font-size:17px" }, p.terminado ? h("span", { class: "suave" }, "Terminado") : h("span", { class: c }, t)), n > 0 && !p.terminado && h("span", { class: "tramo", "aria-hidden": "true" }, L.lista(d(), p.id).map((x) => h("i", { class: x.faltan ? "" : "hay" })))); })), paraComprar()], footer: boton("Crear un proyecto", () => editarProyecto()) };
}
/** Lo que falta entre todos los proyectos, más lo que está por debajo del mínimo. */
function paraComprar() {
  const c = L.compras(d()); if (!c.length) return L.proyectos(d()).length > 0 && h("p", { class: "suave", style: "margin-top:22px" }, "No falta comprar nada.");
  return h("section", { class: "compras" }, h("h2", {}, "Para comprar"), h("ul", { class: "renglones", style: "margin-top:0" }, c.map((x) => h("li", { class: "con" }, icono(x.pieza), h("span", { class: "n" }, x.pieza.nombre), h("span", { class: "d" }, x.faltan ? "Lo pide un proyecto" : "Quedan pocas"), h("span", { class: "c" }, String(x.comprar))))),
    h("div", { class: "enlaces" }, copiador("Copiar la lista", () => c.map((x) => `- ${x.comprar} × ${x.pieza.nombre}`).join("\n"))));
}
function editarProyecto(p) {
  const nombre = campo("Nombre", p?.nombre, { placeholder: "Semáforo con pulsador" }), nota = campo("Qué tiene que hacer", p?.nota, { placeholder: "Sirve también para contárselo a la IA" }, "textarea");
  formulario(p ? "Editar el proyecto" : "Crear un proyecto", [nombre.el, nota.el], [cancelar, ["Guardar", () => { let r; const e = cambiar((x) => { r = L.guardarProyecto(x, { ...p, nombre: nombre.v, nota: nota.v }); }); if (!e) { cerrarHoja(); if (p) pintar(true); else ir(`proyecto/${r.id}`); } return e; }]]); nombre.c.focus();
}
function sumarAProyecto(id) {
  const b = campo("Buscá la pieza, o escribí una que todavía no tenés", "", { type: "search", placeholder: "LED rojo" }), n = contador(), res = h("div", { class: "renglones", style: "max-height:230px;overflow-y:auto" }); let elegida = null;
  const ya = (p) => d().pedidos[`${id}|${p}`]?.n || 0;
  const dibujar = () => { const q = sinTilde(b.v).split(/\s+/).filter(Boolean); res.replaceChildren(...L.piezas(d()).filter((p) => q.every((x) => sinTilde(`${p.nombre} ${p.tipo}`).includes(x))).slice(0, 30).map((p) => h("button", { type: "button", "aria-pressed": String(elegida === p.id), on: { click: () => { elegida = p.id; b.c.value = p.nombre; dibujar(); } } }, h("span", { class: "n" }, p.nombre), h("span", { class: "d" }, elegida === p.id ? "Elegida" : `${L.reparto(d(), p.id).libres} libres`), ya(p.id) > 0 && h("span", { class: "c" }, h("small", {}, `ya lleva ${ya(p.id)}`))))); };
  b.c.addEventListener("input", () => { elegida = null; dibujar(); }); dibujar();
  const sumar = () => cambiar((x) => { let p = elegida || L.piezas(x).find((y) => L.igual(y.nombre) === L.igual(b.v))?.id; if (n.v === "0") return "Poné cuántas."; if (!p) { if (!b.v.trim()) return "Elegí una pieza o escribí su nombre."; p = L.guardarPieza(x, { nombre: b.v }).id; } L.pedir(x, id, p, Number(n.v) + (x.pedidos[`${id}|${p}`]?.n || 0)); });
  formulario("Sumar una pieza", [b.el, res, h("p", { class: "suave", style: "margin-top:14px;font-size:15px" }, "Cuántas lleva"), n.el], [["Sumar y otra", () => { const e = sumar(); if (!e) { pintar(true); sumarAProyecto(id); } return e; }, "boton sec"], ["Sumar", () => { const e = sumar(); if (!e) { cerrarHoja(); pintar(true); } return e; }]]);
}
function verProyecto(id) {
  const p = d().proyectos[id], l = L.lista(d(), id), faltan = l.filter((x) => x.faltan), hay = l.some((x) => x.reservadas);
  const detalle = (x) => [x.usadas && `${x.usadas} ${x.usadas === 1 ? "puesta" : "puestas"}`, x.reservadas && `${x.reservadas} ${x.reservadas === 1 ? "reservada" : "reservadas"}`].filter(Boolean).join(", ") || "No hay ninguna libre";
  const cambiarN = (x) => { const n = contador(String(x.n)); formulario(x.pieza.nombre, [h("p", { class: "suave chico" }, "Cuántas lleva el proyecto. Con 0 se saca de la lista."), n.el], [["Ver la pieza", () => { cerrarHoja(); ir(`pieza/${x.pieza.id}`); }, "boton sec"], ["Guardar", () => { const e = cambiar((y) => L.pedir(y, id, x.pieza.id, n.v)); if (!e) { cerrarHoja(); pintar(true); } return e; }]]); };
  const terminar = (t) => { cambiar((x) => { L.guardarProyecto(x, { ...p, terminado: t }); }); pintar(); };
  return { main: [h("div", { class: "barra" }, boton("Volver", () => ir("proyectos"), "salir", { "data-i": "volver" }), h("span", { style: "flex:1" }), boton("Editar", () => editarProyecto(p), "salir", { style: "padding:0", "data-i": "editar" })), h("h1", {}, p.nombre), p.nota && h("p", { class: "suave", style: "margin-top:8px;white-space:pre-wrap" }, p.nota), aviso && h("p", { class: "aviso", role: "status" }, aviso),
      p.terminado ? h("p", { class: "aviso" }, "Está terminado: ya no reserva piezas.", boton("Volver a abrirlo", () => terminar(false), "enlace")) : null,
      h("h2", {}, !l.length ? "Piezas" : p.terminado ? "Piezas" : faltan.length ? `Le ${faltan.length === 1 ? "falta 1 tipo" : `faltan ${faltan.length} tipos`} de pieza` : hay ? "Está todo para armarlo" : "Ya tiene todas las piezas puestas"),
      l.length ? h("div", { class: "renglones", style: "margin-top:0" }, l.map((x) => h("button", { type: "button", class: "con", on: { click: () => cambiarN(x) } }, icono(x.pieza), h("span", { class: "n" }, x.pieza.nombre), h("span", { class: "d" }, p.terminado ? `${x.usadas} puestas` : detalle(x)), h("span", { class: "c" + (x.faltan ? " pocas" : "") }, `${x.n - (x.faltan || 0)} de ${x.n}`, h("small", {}, x.faltan ? falta(x.faltan) : ""))))) : h("p", { class: "suave" }, "Sumá lo que lleva. Lo que tengas libre queda reservado."),
      !p.terminado && boton("Sumar una pieza", () => sumarAProyecto(id), "boton sec", { style: "margin-top:16px" }),
      h("div", { class: "enlaces" }, faltan.length > 0 && copiador("Copiar lo que falta", () => `Para ${p.nombre}:\n${faltan.map((x) => `- ${x.faltan} × ${x.pieza.nombre}`).join("\n")}`), boton("Preguntarle a la IA", () => preguntar(id), "enlace")),
      h("div", { class: "aparte enlaces" }, !p.terminado && l.length > 0 && boton("Darlo por terminado", () => formulario("¿Terminado?", h("p", {}, hay ? "Las piezas reservadas que no anotaste como puestas quedan libres." : "Deja de reservar piezas. Lo podés volver a abrir."), [cancelar, ["Terminado", () => { cerrarHoja(); terminar(true); }]]), "enlace"),
        boton("Borrar el proyecto", () => formulario("¿Borrar el proyecto?", h("p", {}, "Las piezas que ya salieron no vuelven solas al inventario."), [["Borrar", () => { cambiar((x) => { Object.assign(x.proyectos[id], { borrado: true, t: Date.now() }); }); cerrarHoja(); ir("proyectos"); }, "boton sec borra"], ["Cancelar", () => { cerrarHoja(); }]]), "enlace borra", { "data-i": "borrar" }))],
    footer: hay && boton("Ya las puse: descontarlas", () => formulario("¿Descontar las reservadas?", h("ul", { class: "historia" }, l.filter((x) => x.reservadas).map((x) => h("li", {}, h("b", {}, `−${x.reservadas}`), h("span", {}, x.pieza.nombre)))), [cancelar, ["Descontar", () => { const e = cambiar((x) => { L.usarReservadas(x, id); }); if (!e) { cerrarHoja(); pintar(true); } return e; }]])) };
}

/* ---------- Placa ---------- */
function verPlaca() {
  const guia = (t, de, a) => h("a", { href: a }, h("span", { class: "n" }, t), h("span", { class: "d" }, de));
  return { main: [h("h1", {}, "La placa"), h("p", { style: "margin-top:10px" }, "La ESP32 crea su propia red wifi y muestra una página para prender, apagar y medir. No hace falta internet."),
    h("div", { class: "guia" }, h("h2", {}, "Para manejarla"), h("ol", { style: "margin-top:0" }, h("li", {}, "Enchufala y esperá unos 20 segundos."), h("li", {}, "En el wifi del celular elegí la red «Lab» y poné su clave. Si avisa que no tiene internet, quedate conectado igual."), h("li", {}, "Abrí la página. Si no abre, apagá los datos móviles un momento.")),
      h("a", { class: "boton", href: "http://192.168.4.1/", target: "_blank", rel: "noopener", style: "margin-top:14px" }, "Abrir la página de la placa")),
    h("h2", {}, "Guías"), h("div", { class: "renglones", style: "margin-top:0" }, guia("Cargarle el programa", "Con el cable, una sola vez", "cargar.html"), guia("Armar la placa", "Un LED y un sensor de temperatura", "guias/armar-la-placa.html"), guia("Probar un relé", "Antes de conectarle cualquier cosa", "guias/probar-un-rele.html")), h("p", { class: "chico suave", style: "margin-top:12px" }, "Las guías se leen sin internet. Para cargar el programa por primera vez sí hace falta.")] };
}

/* ---------- Más ---------- */
const copiador = (nombre, texto, cls = "enlace") => boton(nombre, async (ev) => { const b = ev.currentTarget; let ok = false; try { ok = await copiarTexto(await texto()); } catch { /* se avisa en el botón */ } b.textContent = ok ? "Copiado" : "No se pudo copiar"; setTimeout(() => { b.textContent = nombre; }, 2500); }, cls);
async function instrucciones() { const r = await fetch("docs/para-gemini.md"); if (!r.ok) throw Error("no se pudieron abrir las instrucciones"); const t = (await r.text()).replace(/\r/g, ""); return t.slice(t.indexOf("\n---\n") + 5); }
function preguntar(proyecto) {
  const q = h("textarea", { "aria-label": "Tu pregunta", placeholder: proyecto ? "¿Cómo lo conecto? ¿Qué puedo usar en lugar de lo que falta?" : "¿Qué puedo armar con lo que tengo?" });
  abrirHoja("Preguntarle a la IA", h("p", { class: "chico suave" }, "Se copia tu pregunta junto con lo que hay en el inventario. Pegalo en Gemini. La IA no puede cambiar nada acá."), q, h("div", { class: "dos" }, boton("Cerrar", cerrarHoja, "boton sec"), copiador("Copiar", async () => L.consulta(d(), await instrucciones(), q.value, proyecto), "boton")));
}
function verMas() {
  const n = L.piezas(d()).length, archivo = h("input", { type: "file", hidden: true, on: { change: () => archivo.files[0] && traer(archivo.files[0]) } });
  return { main: [h("h1", {}, "Más"), aviso && h("p", { class: "aviso", role: "status" }, aviso),
    h("h2", {}, "Preguntarle a la IA"), h("p", { class: "chico suave", style: "margin-bottom:12px" }, "Con lo que tenés cargado, para que no te proponga piezas que no hay."), boton("Armar la pregunta", () => preguntar(), "boton sec"),
    h("div", { class: "aparte" }, h("h2", { style: "margin-top:0" }, "Copia de seguridad"), h("p", { class: "chico suave", style: "margin-bottom:12px" }, d().ultimaCopia ? `La última es del ${new Date(d().ultimaCopia).toLocaleDateString("es-AR")}.` : "El inventario vive solo en este teléfono. Guardá una copia por semana, por ejemplo en Drive.", protegido === false ? " El teléfono podría borrarlo si se queda sin espacio." : ""),
      h("div", { class: "dos" }, boton("Guardar copia", guardarCopia, "boton sec"), boton("Traer copia", () => archivo.click(), "boton sec")), archivo, n > 0 && h("div", { class: "enlaces" }, boton("Bajar una planilla (CSV)", () => { bajarArchivo(`inventario-${hoy()}.csv`, L.csv(d()), "text/csv"); aviso = "La planilla quedó en Descargas."; pintar(); }, "enlace"))),
    h("div", { class: "aparte" }, boton("Borrar todo", () => abrirHoja("¿Borrar todo?", h("p", {}, "Se borran piezas, proyectos y movimientos de este teléfono. Si no guardaste una copia, no se recupera."), h("div", { class: "dos" }, boton("Borrar", () => { datos.d = L.vacio(); datos.guardar(); aviso = "Se borró todo."; cerrarHoja(); pintar(); }, "boton sec borra"), boton("Cancelar", cerrarHoja))), "enlace borra", { "data-i": "borrar" }))] };
}
const hoy = () => { const x = new Date(); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
function guardarCopia() { bajarArchivo(`laboratorio-${hoy()}.json`, JSON.stringify(L.copia(d()))); d().ultimaCopia = new Date().toISOString(); datos.guardar(); aviso = "La copia quedó en Descargas. Subila a Drive para tenerla fuera del teléfono."; pintar(); }
async function traer(f) {
  try { const r = L.juntar(d(), JSON.parse((await f.text()).replace(/^\uFEFF/, ""))); datos.d = r.datos; datos.guardar(); aviso = r.movimientos ? `Listo: se sumaron ${cuantos(r.movimientos, "movimiento", "movimientos")}. Hay ${cuantos(L.piezas(d()).length, "pieza", "piezas")}.` : "Esa copia no traía movimientos que no tuvieras."; } catch (x) { aviso = `No se pudo traer la copia: ${x instanceof SyntaxError ? "el archivo no se puede leer" : x.message}.`; }
  pintar();
}

/* ---------- Sin conexión, versión nueva y resguardo ---------- */
let cuidado = false, recargar = false;
async function cuidar() { if (cuidado) return; cuidado = true; try { protegido = (await navigator.storage?.persisted?.()) || (await navigator.storage?.persist?.()) || false; } catch { protegido = null; } }
function actualizar() { recargar = true; nuevaVersion.postMessage("actualizar"); }
async function sinConexion() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (recargar) location.reload(); });
  const r = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
  const mirar = () => { if (r.waiting && navigator.serviceWorker.controller) { nuevaVersion = r.waiting; pintar(true); } };
  mirar(); r.addEventListener("updatefound", () => r.installing?.addEventListener("statechange", mirar)); document.addEventListener("visibilitychange", () => { if (!document.hidden) r.update().catch(() => {}); });
}
if (L.piezas(d()).length) cuidar();
mostrar(); cuidarInstalacion("laboratorio", "M.E.W.A. Lab", () => { if (ruta[0] === "piezas") pintar(true); }); sinConexion().catch((x) => console.warn("sin copia para usar sin internet:", x));
