// Serve the installed axe-core build so the local game page can load it for
// an accessibility audit. Dev only; not part of the game.
// Run: node test/axe-server.mjs [port]
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.argv[2] || 8124);

createServer(async (req, res) => {
  try {
    const body = await readFile(join(root, "node_modules", "axe-core", "axe.min.js"));
    res.writeHead(200, {
      "content-type": "text/javascript; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "no-store",
    });
    res.end(body);
  } catch {
    res.writeHead(404).end("axe-core not installed: npm install --no-save axe-core");
  }
}).listen(port, "127.0.0.1", () => console.log(`axe-core at http://localhost:${port}/axe.min.js`));
