import test from "node:test"; import assert from "node:assert/strict"; import { bandas } from "../js/pieza.js";
test("las bandas de color son las del valor", () => {
  for (const [n, b] of [["Resistencia 330 Ω", [3, 3, 1]], ["Resistencia 4,7 kΩ", [4, 7, 2]], ["Resistencia 4k7", [4, 7, 2]], ["Resistencia 10k", [1, 0, 3]], ["Resistencias de 220", [2, 2, 1]], ["Resistencia 1 MΩ", [1, 0, 5]], ["Resistencia 47 ohm 1/4 W", [4, 7, 0]], ["Resistencia 1k 1/4 W", [1, 0, 2]]]) assert.deepEqual(bandas(n), b, n);
  for (const n of ["Resistencia", "Resistencia 1/4 W", "Resistencia 4,7 Ω", "Resistencia 332 Ω", "Resistencias surtidas x 100 unidades"]) assert.equal(bandas(n), null, n);
});
