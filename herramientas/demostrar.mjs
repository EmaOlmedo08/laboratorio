// Comprueba por cálculo lo que dice la práctica «Arranque y parada», con la cuenta que corre en la placa.
//   node herramientas/demostrar.mjs
import { ARRANQUE as p } from "../practicas/arranque.js"; import { cortar, sinParada, seTocan } from "../js/circuito.js";
const dice = { para: "para solo", frena: "parada lo frena", sin: "SIN PARADA" }, lin = (a, b, c) => console.log(a.padEnd(24) + b.padEnd(20) + c);
console.log("Con el motor en marcha se corta un cable y después se aprieta «parada»:\n"); lin("Cable cortado", "Contacto cerrado", "Contacto abierto");
for (const c of p.cables) lin(c.nombre, dice[cortar(p, c.id, true)], dice[cortar(p, c.id, false)]);
console.log(`\ncontacto cerrado: ${sinParada(p, true).length} de ${p.cables.length} cortes te dejan sin parada\ncontacto abierto: ${sinParada(p, false).length} de ${p.cables.length} cortes te dejan sin parada`);
console.log("\nEl límite. Dos puntos que se tocan, con contacto cerrado:");
for (const { par, pasa } of seTocan(p, true)) if (pasa !== "para") console.log(`  ${par.join(" con ").padEnd(16)} ${pasa === "corto" ? "corto o pata forzada" : "la parada deja de servir"}`);
