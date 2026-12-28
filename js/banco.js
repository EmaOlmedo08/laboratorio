// El Banco: elegir una práctica, armarla, romperla y guardar lo que se vio. Lo que se anota vive en datos.practicas.
import * as L from "./datos.js"; import { h, boton } from "./base.js";
import { PRACTICAS } from "../practicas/arranque.js"; import { estado, cortar, sinParada } from "./circuito.js"; import { dibujo } from "./protoboard.js";
const MUESTRA = 260, TITULOS = ["", "Armar", "Probar que anda", "Cortar el cable", "Cambiar la parada", "Cortarlo otra vez"], DIAS = { day: "numeric", month: "numeric" };
/** «**esto**» va en negrita. */
const rico = (t) => t.split("**").map((x, i) => (i % 2 ? h("b", {}, x) : x)), parrafo = (t, cls = "paso") => h("p", { class: cls }, rico(t));
const renglon = (t, de, a) => h("a", { href: a }, h("span", { class: "n" }, t), h("span", { class: "d" }, de));

/** app: { d, cambiar, ir, pintar }. Devuelve las pantallas que usa app.js. */
export function crearBanco({ d, cambiar, ir, pintar }) {
  let e = {}, no = null, visto = {}, cual = null; // lo que muestra el dibujo ahora: no se guarda
  const limpiar = (x = {}) => { e = { cerrado: true, marcha: false, parada: false, motor: false, corte: null, ...x }; visto = {}; no = null; };
  const de = (p) => d().practicas[p.id], hechaDe = (p) => de(p)?.hecha, anotar = (p, x) => cambiar((y) => L.anotarPractica(y, p.id, x));
  const correr = () => { e.motor = estado(cual, e).motor; if (e.motor) visto.anduvo = true; else if (visto.anduvo) visto.paro = true; if (e.corte && visto.anduvo) visto.corte = true; if (visto.corte && e.parada) visto.apreto = true; };
  /** Aprieta y suelta un pulsador, o saca y pone el puente. */
  function tocar(que) {
    if (que === "parada" && e.cerrado) { e.parada = !e.parada; correr(); return pintar(true); }
    e[que] = true; correr(); pintar(true); setTimeout(() => { e[que] = false; correr(); if (document.querySelector("#app .mesa")) pintar(true); }, MUESTRA);
  }
  const mando = (...l) => h("div", { class: "mandos" }, l.map(([t, f]) => boton(t, f, "boton sec")));
  const marcha = ["Apretar marcha", () => tocar("marcha")], parada = () => [e.cerrado ? (e.parada ? "Poner el puente" : "Sacar el puente") : "Apretar parada", () => tocar("parada")];
  const mesa = (p, op, abajo) => h("div", { class: "mesa" }, dibujo(p, { e, ...op }), abajo && h("div", { class: "lectura", role: "status" }, h("span", { class: e.motor ? "si" : "" }, e.motor ? "Motor en marcha" : "Motor parado"), h("span", {}, abajo)));
  const arriba = (texto, volver, t, paso, total) => h("header", {}, h("div", { class: "barra" }, boton(texto, volver, "salir", { "data-i": "volver" }), h("span", { class: "donde" }, t)), total && h("div", { class: "pasos", role: "img", "aria-label": `Paso ${paso} de ${total}` }, Array.from({ length: total }, (_, i) => h("i", { class: i < paso ? "ya" : "" }))));

  /* ---------- Qué piezas hay ---------- */
  function piezas(p) {
    const hay = L.piezas(d()).map((x) => ({ t: L.igual(`${x.nombre} ${x.tipo}`), n: Math.max(0, L.cantidad(d(), x.id)) }));
    return p.piezas.map((x) => { const n = hay.filter((y) => x.es.test(y.t) && !x.no?.test(y.t)).reduce((a, y) => a + y.n, 0); return { ...x, hay: n, esta: n >= x.n }; });
  }
  const nombrar = (x) => (x.hay && x.uno) || x.que, unir = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} y ${l.at(-1)}`);
  function lleva(p) {
    const l = piezas(p), faltan = l.filter((x) => !x.esta), nada = l.every((x) => !x.hay);
    return h("details", { class: "lleva" }, h("summary", {}, nada ? "Qué piezas lleva" : faltan.length ? `Tenés ${l.length - faltan.length} de ${l.length} tipos de pieza` : "Tenés todas las piezas"),
      faltan.length > 0 && !nada && h("p", { class: "chico" }, `Según tu inventario, falta${faltan.length > 1 || /^(dos|ocho|más) /.test(nombrar(faltan[0])) ? "n" : ""} ${unir(faltan.map(nombrar))}.`),
      h("ul", { class: "res" }, l.map((x) => h("li", {}, h("span", {}, x.que[0].toUpperCase() + x.que.slice(1)), h("span", { class: x.esta ? "listo" : "" }, x.esta ? "Hay" : nada ? "" : x.hay ? `Hay ${x.hay}` : "Falta")))), h("p", { class: "chico suave", style: "margin-top:8px" }, p.notaPiezas));
  }

  /* ---------- Pantalla de inicio ---------- */
  const empezar = (p, modo) => { limpiar(); anotar(p, { modo, paso: modo === "placa" ? 1 : 2, sub: 1, dijo: {}, vio: {} }); ir(`practica/${p.id}`); };
  function verBanco() {
    const hechas = PRACTICAS.filter(hechaDe);
    return { main: [h("h1", {}, "¿Qué armás hoy?"),
      PRACTICAS.map((p) => { const r = de(p), media = r?.paso && r.paso < 6, otra = hechaDe(p);
        return h("section", { class: "practica" }, dibujo(p, { e: { cerrado: true, motor: true }, recorte: "6 166 348 150" }), h("div", {}, h("h2", {}, p.nombre), h("p", {}, p.gancho), lleva(p),
          media ? [boton("Seguir donde quedaste", () => { limpiar({ cerrado: r.paso < 4 }); ir(`practica/${p.id}`); }), boton("Empezar de nuevo", () => empezar(p, r.modo), "enlace")]
            : [boton(otra ? "Armarla otra vez" : "Armarla", () => empezar(p, "placa")), boton("Probarla en el dibujo", () => empezar(p, "dibujo"), "boton sec")])); }),
      h("h2", {}, "Lo que ya hiciste"), hechas.length ? h("div", { class: "renglones", style: "margin-top:0" }, hechas.map((p) => { const r = hechaDe(p); return boton([h("span", { class: "n" }, p.nombre), h("span", { class: "d" }, `${r.placa ? "Armada con la placa" : "En el dibujo"}, ${new Date(r.t).toLocaleDateString("es-AR", DIAS)}`)], () => { limpiar(); anotar(p, { paso: 6 }); ir(`practica/${p.id}`); }, ""); })) : h("p", { class: "chico suave" }, "Cada práctica que termines queda acá, con lo que viste y lo que escribiste."),
      h("h2", {}, "La placa"), h("div", { class: "renglones", style: "margin-top:0" }, renglon("Manejarla desde el celular", "Prender, apagar y medir", "#placa"), renglon("Cargarle el programa", "Con el cable, una sola vez", "cargar.html"), renglon("Armar la placa", "Un LED y un sensor de temperatura", "guias/armar-la-placa.html"), renglon("Probar un relé", "Antes de conectarle cualquier cosa", "guias/probar-un-rele.html"))] };
  }

  /* ---------- La práctica, paso a paso ---------- */
  const salir = () => { limpiar(); ir("banco"); };
  function verPractica(id) {
    const p = PRACTICAS.find((x) => x.id === id), r = p && de(p); if (!r?.paso) return null;
    cual = p; if (e.cerrado === undefined) limpiar({ cerrado: r.paso !== 4 && r.paso !== 5 });
    if (no !== null) return noAnda(p); if (r.paso === 6) return final(p, r);
    const placa = r.modo === "placa", sigue = (paso) => () => { limpiar({ cerrado: paso < 4 }); anotar(p, { paso, sub: 1 }); pintar(); };
    let cuerpo, pie, op = { tocar }, abajo = `Parada: contacto ${e.cerrado ? "cerrado" : "abierto"}`;
    if (r.paso === 1) {
      const [a, b] = p.armar[r.sub - 1], n = p.armar.length, mover = (x) => () => { anotar(p, { sub: r.sub + x }); pintar(); }; op = { hasta: r.sub, nuevo: r.sub }; abajo = null;
      cuerpo = [parrafo(a), h("p", { class: "chico suave", style: "margin-top:8px" }, b), r.sub === 1 && h("a", { class: "enlace alto", href: "cargar.html" }, "Cargarle el programa")];
      pie = [boton("Atrás", r.sub > 1 ? mover(-1) : salir, "boton sec"), boton(r.sub < n ? "Ya está, sigue" : "Revisado: enchufar", r.sub < n ? mover(1) : sigue(2))];
    } else if (r.paso === 2) {
      cuerpo = placa ? [parrafo("Apretá **marcha** y soltá: el LED tiene que quedar prendido. Después sacá de la fila 10 la punta del puente: se apaga."), h("p", { class: "chico suave", style: "margin-top:8px" }, "Hacelo en tu mesa. El dibujo responde igual, por si querés comparar."), mando(marcha, parada())]
        : [parrafo("Apretá **marcha**: el LED hace de motor y tiene que quedar prendido. Después **sacá el puente**, que hace de parada: se apaga."), mando(marcha, parada())];
      pie = placa ? [boton("No anda", () => { no = 0; visto.mal = false; pintar(); }, "boton sec"), boton("Anda", sigue(3))] : boton("Anda", sigue(3), "boton", { disabled: !(visto.anduvo && visto.paro) });
    } else if (r.paso === 4) {
      cuerpo = placa ? [parrafo("Desenchufá. Sacá el puente y poné el **otro pulsador** en esas filas, 10 y 12, sin mover los cables. Enchufá y, en la página de la placa, elegí **Contacto abierto**."), parrafo("Probalo: arranca y para. **Parece igual de bueno.**"), mando(marcha, parada())]
        : [parrafo("Ahora la parada es un **pulsador común**, abierto: deja pasar solo mientras lo apretás. El programa lo sabe y espera eso."), parrafo("Probalo: arranca y para. **Parece igual de bueno.**"), mando(marcha, parada())];
      pie = boton("Anda igual", sigue(5), "boton", { disabled: !placa && !(visto.anduvo && visto.paro) });
    } else {
      const k = r.paso === 3 ? "cerrado" : "abierto", dijo = r.dijo[k], paso = r.vio[k], bien = k === "cerrado" ? "para" : "sigue", decir = (x) => () => { anotar(p, { dijo: { ...r.dijo, [k]: x } }); pintar(); }, ver = (x) => () => { anotar(p, { vio: { ...r.vio, [k]: x } }); pintar(); };
      if (e.corte) abajo = "Cable azul cortado";
      if (!dijo) { op = {}; cuerpo = [parrafo(`Con el motor en marcha **se corta el cable azul**, el de la parada.${k === "abierto" ? " Vas y apretás «parada»." : ""}`), h("p", { class: "pregunta" }, "¿Qué hace el motor?")]; pie = [boton("Para", decir("para"), "boton sec"), boton("Sigue andando", decir("sigue"), "boton sec")]; }
      else if (!paso) {
        const listo = placa || (visto.corte && (k === "cerrado" || visto.apreto)), cable = [e.corte ? "Volver a unirlo" : "Cortar el cable", () => { e.corte = e.corte ? null : "p2"; correr(); pintar(true); }];
        cuerpo = [parrafo(`Dijiste: **${dijo === "para" ? "para" : "sigue andando"}**. Ahora hacelo: ponelo en marcha y ${placa ? "sacá el cable azul de la fila 12, sin que la punta toque nada" : "cortá el cable azul"}${k === "abierto" ? ". Después apretá «parada»" : ""}.`), mando(marcha, cable, ...(k === "abierto" ? [parada()] : [])), h("p", { class: "pregunta" }, placa ? "¿Qué pasó en tu mesa?" : "¿Qué pasó?")];
        pie = [boton("Paró", ver("para"), "boton sec", { disabled: !listo }), boton("Sigue andando", ver("sigue"), "boton sec", { disabled: !listo })];
      } else if (paso !== bien) {
        cuerpo = [h("p", { class: "pregunta" }, "Eso no es lo que esperábamos."), parrafo(placa ? `Mirá que «Parada cableada con» diga **Contacto ${k}** en la página de la placa, y que el cable azul esté suelto de verdad.` : "Mirá de nuevo el LED del dibujo después de cortar el cable.")];
        pie = boton("Probar de nuevo", () => { limpiar({ cerrado: k === "cerrado" }); const x = { ...r.vio }; delete x[k]; anotar(p, { vio: x }); pintar(); });
      } else {
        const acerto = dijo === bien; e = { ...e, parada: false, corte: "p2" }; e.motor = estado(p, { ...e, motor: true }).motor; op = {}; abajo = "Cable azul cortado"; // el dibujo muestra lo que se cuenta
        cuerpo = k === "cerrado" ? [parrafo(`**${acerto ? "Como dijiste: para." : "Para, aunque habías dicho que no."}** Al cortarse, la pata 19 deja de recibir 3,3 V. Para la placa es lo mismo que si hubieras apretado «parada».`)]
          : [parrafo(`**${acerto ? "Como dijiste: sigue." : "Sigue, aunque habías dicho que no."}** Con el contacto abierto, un cable cortado se ve igual que un botón sin apretar. Nadie se entera hasta que hace falta parar.`), placa && h("p", { class: "aviso" }, "Para frenarlo te queda desenchufar la placa.")];
        pie = boton(k === "cerrado" ? "Ahora, la trampa" : "Cerrar la práctica", k === "cerrado" ? sigue(4) : () => { terminar(p, r); });
      }
    }
    const n = placa ? 5 : 4, i = placa ? r.paso : r.paso - 1;
    return { header: arriba("Salir", salir, r.paso === 1 ? `Armar, ${r.sub} de ${p.armar.length}` : TITULOS[r.paso], i, n), main: [mesa(p, op, abajo), cuerpo], footer: Array.isArray(pie) ? h("div", { class: "dos" }, pie) : pie };
  }
  function terminar(p, r) { limpiar(); anotar(p, { paso: 6, hecha: { t: Date.now(), placa: r.modo === "placa" || !!r.hecha?.placa, dijo: r.dijo } }); pintar(); }
  function final(p, r) {
    const q = h("textarea", { "aria-label": "Tu explicación", placeholder: "Si la parada es normalmente abierta y se corta el cable…" }), dijo = r.hecha.dijo, di = (x) => (x === "para" ? "para" : "sigue"); q.value = r.texto || "";
    const guardar = () => anotar(p, { texto: q.value.trim() }), fila = (a, b, c, cls) => h("tr", {}, h("td", {}, a), h("td", {}, di(b)), h("td", { class: cls }, c));
    q.addEventListener("change", guardar); // también si se va sin tocar el botón
    return { header: arriba("Volver", () => { guardar(); salir(); }, p.nombre), main: [h("h1", {}, r.hecha.placa ? "Lo rompiste y lo entendiste" : "Lo probaste y lo entendiste"),
      h("div", { class: "chapa", style: "margin-top:14px" }, h("p", { class: "regla", style: "margin-top:0" }, p.regla), h("p", { class: "nota" }, p.reglaLimite)),
      h("table", { class: "tabla" }, h("tr", {}, h("th", {}, "Se cortó el cable"), h("th", {}, "Dijiste"), h("th", {}, "Pasó")), fila("Contacto cerrado", dijo.cerrado, "para", "listo"), fila("Contacto abierto", dijo.abierto, "sigue", "falto")),
      h("h2", {}, "Contalo con tus palabras"), h("p", { class: "chico suave" }, "Como se lo explicarías a alguien que recién entra a la planta."), q,
      h("div", { class: "nocreas" }, h("h2", {}, "No nos creas"), h("p", {}, `Cortaste un cable. Hay ${["", "", "", "", "", "", "seis", "siete", "ocho"][p.cables.length] || p.cables.length}. Cortá los que quieras y fijate si la regla aguanta.`), boton("Cortar cualquier cable", () => { guardar(); limpiar({ motor: true }); visto.cables = new Set(); ir(`cortar/${p.id}`); }, "boton sec")),
      r.modo === "placa" && h("p", { class: "chico suave", style: "margin-top:14px" }, "Antes de guardar la placa, dejala otra vez con el puente y «Contacto cerrado».")], footer: boton("Listo", () => { guardar(); salir(); }) };
  }

  /* ---------- No anda ---------- */
  function noAnda(p) {
    const [pide, hacer] = p.noAnda[no] || [], n = p.noAnda.length, ir_ = (x, mal = false) => () => { no = x; visto.mal = mal; pintar(); }, fin = () => { limpiar(); pintar(); };
    const header = arriba("Volver", fin, `No anda, ${Math.min(no + 1, n)} de ${n}`, Math.min(no + 1, n), n);
    if (!pide) return { header, main: [h("h1", {}, "Ya anda"), parrafo("Todo contesta como tiene que contestar. Probalo de nuevo: marcha, soltar y sacar el puente.")], footer: boton("Probar de nuevo", fin) };
    if (visto.mal) return { header, main: [h("h1", {}, "Es acá"), parrafo(hacer), h("p", { class: "aviso" }, "Desenchufá la placa antes de mover un cable.")], footer: boton("Lo arreglé, mirar otra vez", ir_(no)) };
    return { header, main: [h("h1", {}, "Miremos de a una cosa"), parrafo(pide), h("p", { class: "chico suave", style: "margin-top:12px" }, "Conectado al wifi «Lab», abrí ", h("a", { href: "http://192.168.4.1/", target: "_blank", rel: "noopener" }, "la página de la placa"), ".")], footer: h("div", { class: "dos" }, boton("No", ir_(no, true), "boton sec"), boton("Sí", ir_(no + 1), "boton sec")) };
  }

  /* ---------- Cortar cualquier cable ---------- */
  const DICE = { para: ["Para solo", "listo"], frena: ["Parada lo frena", ""], sin: ["Sin parada", "falto"] };
  function verCortar(id) {
    const p = PRACTICAS.find((x) => x.id === id); if (!p) return null; cual = p; if (!visto.cables) { limpiar({ motor: true }); visto.cables = new Set(); }
    const v = visto.cables, n = p.cables.length, todo = v.size === n, celda = (c, cerrado) => { const [t, cls] = v.has(c.id) ? DICE[cortar(p, c.id, cerrado)] : ["?", "suave"]; return h("td", { class: cls }, cls === "falto" ? h("b", {}, t) : t); };
    const probar = (c) => () => { v.add(c.id); e.corte = c.id; e.motor = estado(p, { ...e, motor: true }).motor; pintar(true); };
    const vuelta = () => { limpiar(); ir(de(p)?.hecha ? `practica/${p.id}` : "banco"); };
    return { header: arriba("Volver", vuelta, `${v.size} de ${n} cables`), main: [mesa(p, {}, "Contacto cerrado"),
      todo ? h("div", { class: "chapa", style: "margin-top:14px" }, h("p", { class: "regla", style: "margin-top:0" }, `Con contacto cerrado, ${sinParada(p, true).length} de ${n} cortes te dejan sin parada. Con contacto abierto, ${sinParada(p, false).length} de ${n}.`), h("p", { class: "nota" }, "Lo acabás de comprobar. Vale para cables cortados: si dos cables se tocan, la parada cerrada también puede fallar. Por eso las de emergencia llevan dos canales.")) : parrafo("Tocá un cable: se corta con el motor en marcha y después se aprieta «parada»."),
      h("table", { class: "tabla cortes" }, h("tr", {}, h("th", {}, "Se corta"), h("th", {}, "Contacto cerrado"), h("th", {}, "Contacto abierto")), p.cables.map((c) => h("tr", {}, h("td", {}, boton(c.nombre, probar(c), "boton sec", { "aria-pressed": String(e.corte === c.id) })), celda(c, true), celda(c, false))))],
      footer: todo ? boton("Listo", vuelta) : boton("Cortar los que faltan", () => { for (const c of p.cables) v.add(c.id); e.corte = null; e.motor = true; pintar(); }, "boton sec") };
  }
  return { verBanco, verPractica, verCortar };
}
