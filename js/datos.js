// El inventario, sin pantalla. La cantidad de una pieza nunca se guarda: es la suma de sus movimientos.
// Así cada cambio queda registrado y dos copias se pueden juntar sin perder ni contar dos veces.
export const CLAVE = "laboratorio:datos"; // con prefijo: Entrenamiento comparte la misma dirección web
export const VERSION_DATOS = 1;
export const vacio = () => ({ version: VERSION_DATOS, piezas: {}, movimientos: [], proyectos: {}, pedidos: {}, practicas: {}, ultimaCopia: null, desde: null });

// Para pasar de la versión N a la N+1: MIGRACIONES[N] = (datos) => datosNuevos. Sumá su prueba en pruebas/datos.test.mjs.
const MIGRACIONES = {};
const esObjeto = (x) => !!x && typeof x === "object" && !Array.isArray(x);
export function migrar(d) {
  if (!esObjeto(d) || !Number.isInteger(d.version)) throw Error("no son datos de esta app");
  if (d.version > VERSION_DATOS) throw Error("los datos son de una versión más nueva de la app: actualizala primero");
  let x = structuredClone(d);
  while (x.version < VERSION_DATOS) { if (!MIGRACIONES[x.version]) throw Error(`no sé leer la versión ${x.version}`); x = MIGRACIONES[x.version](x); }
  const v = vacio(); for (const k of Object.keys(v)) if (x[k] === undefined) x[k] = v[k];
  if (!esObjeto(x.piezas) || !esObjeto(x.proyectos) || !esObjeto(x.pedidos) || !esObjeto(x.practicas) || !Array.isArray(x.movimientos) || x.movimientos.some((m) => !esObjeto(m) || !m.id || !x.piezas[m.pieza] || !Number.isFinite(m.n))) throw Error("los datos están incompletos");
  return x;
}

export class Datos {
  constructor(almacen) { this.almacen = almacen; this.error = null; this.d = this.leer(); }
  leer() {
    const t = this.almacen.getItem(CLAVE); if (!t) return vacio();
    try { return migrar(JSON.parse(t)); } catch (x) {
      // Algo no se pudo leer: se aparta una copia y no se pisa.
      this.almacen.setItem(`${CLAVE}:roto:${Date.now()}`, t); this.error = `No se pudo leer lo guardado (${x.message}). Quedó una copia aparte.`; return vacio();
    }
  }
  guardar() { try { this.almacen.setItem(CLAVE, JSON.stringify(this.d)); this.error = null; return true; } catch { this.error = "El teléfono no dejó guardar. Hacé una copia de seguridad ahora."; return false; } }
}

let ultimo = 0;
/** Identificador que ordena por fecha y no se repite aunque se carguen dos cosas en el mismo instante. */
export const nuevoId = (p) => { ultimo = Math.max(Date.now(), ultimo + 1); return `${p}${ultimo.toString(36)}${Math.random().toString(36).slice(2, 5)}`; };
const entero = (n, que = "La cantidad") => { const x = Number(String(n).trim().replace(",", ".")); if (!Number.isInteger(x) || x < 0 || x > 1e6) throw Error(`${que} tiene que ser un número entero, sin signo.`); return x; };
const limpio = (t) => String(t ?? "").trim().replace(/\s+/g, " ");
export const igual = (t) => limpio(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/* ---------- Consultas ---------- */
export const piezas = (d) => Object.values(d.piezas).filter((p) => !p.borrada).sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { numeric: true }));
export const proyectos = (d) => Object.values(d.proyectos).filter((p) => !p.borrado).sort((a, b) => !!a.terminado - !!b.terminado || b.desde - a.desde);
const suma = (l) => l.reduce((a, m) => a + m.n, 0);
export const cantidad = (d, pieza) => suma(d.movimientos.filter((m) => m.pieza === pieza));
/** Las que ya salieron para ese proyecto, menos las que volvieron. */
export const usadas = (d, proyecto, pieza) => -suma(d.movimientos.filter((m) => m.pieza === pieza && m.proyecto === proyecto)) || 0;
/**
 * Reparte lo que hay entre los proyectos abiertos: el que pidió primero reserva primero.
 * Devuelve { hay, libres, faltan, partes: [{ proyecto, pide, reservadas, faltan }] }, contando solo lo que todavía no salió.
 */
export function reparto(d, pieza) {
  const hay = cantidad(d, pieza); let libres = Math.max(0, hay), faltan = 0;
  const partes = Object.values(d.pedidos).filter((x) => x.pieza === pieza && x.n > 0 && d.proyectos[x.proyecto] && !d.proyectos[x.proyecto].borrado && !d.proyectos[x.proyecto].terminado).sort((a, b) => a.desde - b.desde)
    .map((x) => { const pide = Math.max(0, x.n - usadas(d, x.proyecto, pieza)), reservadas = Math.min(libres, pide); libres -= reservadas; faltan += pide - reservadas; return { proyecto: x.proyecto, pide, reservadas, faltan: pide - reservadas }; });
  return { hay, libres, faltan, partes };
}
/** Lista de un proyecto: [{ pieza, n, usadas, reservadas, faltan }] en el orden en que se pidió. */
export function lista(d, proyecto) {
  return Object.values(d.pedidos).filter((x) => x.proyecto === proyecto && x.n > 0 && d.piezas[x.pieza]).sort((a, b) => a.desde - b.desde).map((x) => {
    const r = reparto(d, x.pieza).partes.find((p) => p.proyecto === proyecto); return { pieza: d.piezas[x.pieza], n: x.n, usadas: usadas(d, proyecto, x.pieza), reservadas: r?.reservadas || 0, faltan: r?.faltan || 0 };
  });
}
export const pocas = (d, p) => p.minimo > 0 && reparto(d, p.id).libres < p.minimo;

/* ---------- Cambios ---------- */
export const TIPOS = { entro: "Entró", salio: "Salió", rompio: "Se rompió", conteo: "Conteo" };
export function mover(d, { pieza, tipo, n, proyecto, nota }, ahora = Date.now()) {
  if (!TIPOS[tipo] || !d.piezas[pieza]) throw Error("Ese movimiento no existe."); const hay = cantidad(d, pieza); let x = entero(n);
  if (tipo === "conteo") { x -= hay; if (!x) return null; } else if (!x) throw Error("Poné cuántas.");
  if (tipo === "salio" || tipo === "rompio") { if (x > hay) throw Error(hay ? `Hay ${hay}: no pueden salir ${x}. Si hay más, corregí con «Contar de nuevo».` : "No hay ninguna cargada. Si hay, corregí con «Contar de nuevo»."); x = -x; }
  const m = { id: nuevoId("m"), t: ahora, pieza, tipo, n: x }; if (proyecto) m.proyecto = proyecto; if (limpio(nota)) m.nota = limpio(nota);
  d.movimientos.push(m); d.desde ||= ahora; return m;
}
export function guardarPieza(d, { id, nombre, tipo, lugar, minimo, nota, cantidad: n }, ahora = Date.now()) {
  nombre = limpio(nombre); if (!nombre) throw Error("Ponele un nombre."); const otra = piezas(d).find((p) => p.id !== id && igual(p.nombre) === igual(nombre)); if (otra) throw Error(`Ya está cargada «${otra.nombre}». Buscala y sumale con «Entró».`);
  const min = entero(minimo || 0, "El aviso"), cuantas = id ? 0 : entero(n || 0), p = { id: id || nuevoId("p"), nombre, tipo: limpio(tipo), lugar: limpio(lugar), minimo: min, nota: String(nota ?? "").trim(), t: ahora };
  d.piezas[p.id] = p; d.desde ||= ahora; if (cuantas) mover(d, { pieza: p.id, tipo: "entro", n: cuantas, nota: "Carga inicial" }, ahora); return p;
}
export function borrarPieza(d, id, ahora = Date.now()) {
  const en = Object.values(d.pedidos).find((x) => x.pieza === id && x.n > 0 && !d.proyectos[x.proyecto]?.borrado && !d.proyectos[x.proyecto]?.terminado); if (en) throw Error(`La pide el proyecto «${d.proyectos[en.proyecto].nombre}». Sacala primero de ahí.`);
  Object.assign(d.piezas[id], { borrada: true, t: ahora });
}
export function guardarProyecto(d, { id, nombre, nota, terminado }, ahora = Date.now()) {
  nombre = limpio(nombre); if (!nombre) throw Error("Ponele un nombre."); if (proyectos(d).some((p) => p.id !== id && igual(p.nombre) === igual(nombre))) throw Error("Ya hay un proyecto con ese nombre.");
  const v = d.proyectos[id], p = { id: id || nuevoId("y"), nombre, nota: String(nota ?? "").trim(), terminado: !!terminado, desde: v?.desde || ahora, t: ahora }; d.proyectos[p.id] = p; d.desde ||= ahora; return p;
}
/** Cuántas de esa pieza lleva el proyecto. Con 0 se saca de la lista. */
export function pedir(d, proyecto, pieza, n, ahora = Date.now()) {
  const k = `${proyecto}|${pieza}`, v = d.pedidos[k], x = entero(n), ya = usadas(d, proyecto, pieza); if (x < ya) throw Error(`Ya usaste ${ya} en este proyecto. Si volvieron, anotalo primero en la pieza.`);
  d.pedidos[k] = { proyecto, pieza, n: x, desde: v?.n ? v.desde : ahora, t: ahora };
}
/** Saca del stock todo lo que el proyecto tiene reservado. */
export function usarReservadas(d, proyecto, ahora = Date.now()) { const l = lista(d, proyecto).filter((x) => x.reservadas); for (const x of l) mover(d, { pieza: x.pieza.id, tipo: "salio", n: x.reservadas, proyecto }, ahora); return l.length; }

/** Lo que se va viendo en una práctica: { modo, paso, sub, dijo, vio, texto, hecha: { t, placa, dijo } }. Entrenamiento lee «hecha». */
export function anotarPractica(d, id, x, ahora = Date.now()) { d.practicas[id] = { ...d.practicas[id], ...x, t: ahora }; d.desde ||= ahora; }

/* ---------- Copias y salidas ---------- */
export const copia = (d, ahora = new Date()) => ({ app: "laboratorio", exportado: ahora.toISOString(), datos: { ...d, ultimaCopia: ahora.toISOString() } });
/** Junta una copia con lo que ya hay: suma lo que falta y, si algo cambió en los dos lados, gana lo último. */
export function juntar(actual, archivo) {
  if (archivo?.app !== "laboratorio") throw Error("ese archivo no es una copia de esta app");
  const o = migrar(archivo.datos), r = structuredClone(actual), antes = r.movimientos.length;
  for (const c of ["piezas", "proyectos", "pedidos"]) for (const [k, x] of Object.entries(o[c])) if (!r[c][k] || x.t > r[c][k].t) r[c][k] = x;
  for (const [k, x] of Object.entries(o.practicas)) { const y = r.practicas[k], [nueva, vieja] = !y || x.t > y.t ? [x, y] : [y, x]; r.practicas[k] = { ...nueva, hecha: nueva.hecha || vieja?.hecha, texto: nueva.texto || vieja?.texto }; } // una práctica empezada de nuevo no borra la que ya se terminó
  const m = new Map([...actual.movimientos, ...o.movimientos].map((x) => [x.id, x])); r.movimientos = [...m.values()].sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
  r.desde = Math.min(actual.desde || Infinity, o.desde || Infinity); if (!Number.isFinite(r.desde)) r.desde = null; return { datos: r, movimientos: r.movimientos.length - antes };
}
const celda = (x) => { let t = String(x ?? ""); if (/^[=+\-@\t\r]/.test(t) && !/^-?\d+$/.test(t)) t = "'" + t; return /[";\n\r]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
export function csv(d) {
  const f = [["nombre", "tipo", "lugar", "cantidad", "reservadas", "libres", "avisar_con_menos_de", "nota"], ...piezas(d).map((p) => { const r = reparto(d, p.id); return [p.nombre, p.tipo, p.lugar, r.hay, Math.max(0, r.hay - r.libres), r.libres, p.minimo || "", p.nota]; })];
  return "\ufeff" + f.map((l) => l.map(celda).join(";")).join("\r\n") + "\r\n";
}
const linea = (d, p) => { const r = reparto(d, p.id), x = [`${r.hay} en total`, `${r.libres} libres`]; return `- ${p.nombre}: ${x.join(", ")}${p.tipo ? `; ${p.tipo}` : ""}${p.nota ? `; ${p.nota.replace(/\s+/g, " ")}` : ""}`; };
/** Texto para pegar en un chat: solo consulta, la IA no puede cambiar nada. */
export function consulta(d, instrucciones, pregunta, proyecto) {
  const t = [instrucciones.trim(), "", "## Lo que tengo", ...(piezas(d).length ? piezas(d).map((p) => linea(d, p)) : ["- Nada cargado todavía."])];
  if (proyecto) { const p = d.proyectos[proyecto]; t.push("", `## El proyecto: ${p.nombre}`); if (p.nota) t.push(p.nota); t.push(...lista(d, proyecto).map((x) => `- ${x.pieza.nombre}: lleva ${x.n}${x.usadas ? `, ya puse ${x.usadas}` : ""}${x.reservadas ? `, ${x.reservadas} reservadas` : ""}${x.faltan ? `, faltan ${x.faltan}` : ""}`)); }
  t.push("", "## Mi pregunta", pregunta.trim() || "(la escribo acá)"); return t.join("\n");
}
export function compras(d) { return piezas(d).map((p) => { const r = reparto(d, p.id), n = Math.max(r.faltan, r.faltan + (p.minimo || 0) - r.libres); return { pieza: p, faltan: r.faltan, comprar: Math.max(0, n) }; }).filter((x) => x.comprar > 0); }
