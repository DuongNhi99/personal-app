// Writes public/sw.js from src/sw/sw.template.js with a unique build id, so
// each deploy ships a byte-different worker and browsers pick up the update.
import { readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const id = process.env.SW_BUILD_ID || `${Date.now().toString(36)}-${randomBytes(3).toString("hex")}`;
const source = readFileSync(new URL("../src/sw/sw.template.js", import.meta.url), "utf8");
writeFileSync(new URL("../public/sw.js", import.meta.url), source.replace("__BUILD_ID__", id));
console.log(`service worker stamped: ${id}`);
