// Servidor local para probar: node herramientas/servidor.mjs [puerto]. Solo se ve desde esta máquina.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), puerto = Number(process.argv[2] || 8123);
const TIPO = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json", ".png": "image/png", ".woff": "font/woff", ".svg": "image/svg+xml", ".md": "text/markdown; charset=utf-8" };
http.createServer((q, r) => {
  let f = path.join(raiz, decodeURIComponent(new URL(q.url, "http://x").pathname)); if (f.endsWith(path.sep)) f += "index.html";
  if (!f.startsWith(raiz + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end("no está"); }
  r.writeHead(200, { "content-type": TIPO[path.extname(f)] || "application/octet-stream", "cache-control": "max-age=600" }); fs.createReadStream(f).pipe(r);
}).listen(puerto, "127.0.0.1", () => console.log(`http://localhost:${puerto}/`));
