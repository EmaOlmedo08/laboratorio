// Pone en sw.js la lista de archivos y una huella del contenido. Correlo antes de cada commit que cambie la app:
// si la huella no cambia, el celular sigue mostrando la versión vieja.
//   node herramientas/sellar.mjs            escribe
//   node herramientas/sellar.mjs --revisar  solo avisa si falta sellar
import fs from "node:fs"; import path from "node:path"; import crypto from "node:crypto"; import { fileURLToPath } from "node:url";
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lista = ["index.html", "cargar.html", "estilo.css", "manifest.webmanifest", "docs/para-gemini.md", ...["js", "practicas", "guias", "iconos", "letras"].flatMap((d) => fs.readdirSync(path.join(raiz, d)).sort().map((f) => `${d}/${f}`))]; // cargador/ no va: cargar por cable se hace con internet
const h = crypto.createHash("sha256");
for (const f of lista) h.update(f + "\0").update(fs.readFileSync(path.join(raiz, f)));
const archivo = path.join(raiz, "sw.js"), viejo = fs.readFileSync(archivo, "utf8");
const nuevo = viejo.replace(/const VERSION = .*;/, `const VERSION = "${h.digest("hex").slice(0, 10)}";`).replace(/const ARCHIVOS = .*;/, `const ARCHIVOS = ${JSON.stringify(["./", ...lista])};`);
if (process.argv[2] === "--revisar") { if (nuevo !== viejo) { console.error("Falta sellar: node herramientas/sellar.mjs"); process.exit(1); } console.log("sellado"); }
else { fs.writeFileSync(archivo, nuevo); console.log(nuevo === viejo ? "ya estaba sellado" : "sellado"); }
