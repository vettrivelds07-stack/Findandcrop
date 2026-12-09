// Netlify build step: writes the pages embedded in server.js (the ASSETS map of
// base64 strings) out as static files in dist/. It reads server.js as text and
// never runs it, because running it starts an HTTP server.
import { readFileSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
const source = readFileSync(join(root, "server.js"), "utf8");

const block = /var ASSETS = \{([\s\S]*?)\n\};/.exec(source);
if (!block) throw new Error("Could not find the ASSETS map in server.js");

const entry = /"(\/[^"]+)"\s*:\s*"([A-Za-z0-9+/=]*)"/g;
rmSync(out, { recursive: true, force: true });
let count = 0;
for (const [, urlPath, b64] of block[1].matchAll(entry)) {
  const file = join(out, urlPath);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, Buffer.from(b64, "base64"));
  console.log(`  ${urlPath}`);
  count++;
}
if (count === 0) throw new Error("ASSETS map in server.js is empty");
console.log(`Wrote ${count} files to dist/`);
