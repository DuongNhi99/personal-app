// Verifies that every locale file has exactly the same keys as en.json and
// uses the same ICU placeholders in each message. Static keys used in code are
// checked by TypeScript (messages are typed from en.json in src/global.d.ts).
import { readFileSync } from "node:fs";

const LOCALES = ["en", "vi"];
const load = (locale) => JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"));

function flatten(obj, prefix = "", out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object") flatten(value, path, out);
    else out[path] = String(value);
  }
  return out;
}

/** Top-level argument names: "{count, plural, ...}" and "{name}" give count and name. */
function placeholders(message) {
  const names = new Set();
  let depth = 0;
  for (let i = 0; i < message.length; i++) {
    if (message[i] === "{") {
      if (depth === 0) {
        const match = /^\{\s*([A-Za-z_]\w*)/.exec(message.slice(i));
        if (match) names.add(match[1]);
      }
      depth++;
    } else if (message[i] === "}") depth--;
  }
  return [...names].sort().join(",");
}

const [reference, ...others] = LOCALES.map((locale) => ({ locale, messages: flatten(load(locale)) }));
const problems = [];
for (const { locale, messages } of others) {
  for (const key of Object.keys(reference.messages)) {
    if (!(key in messages)) problems.push(`${locale}: missing ${key}`);
    else if (placeholders(messages[key]) !== placeholders(reference.messages[key]))
      problems.push(`${locale}: ${key} uses {${placeholders(messages[key])}} but en uses {${placeholders(reference.messages[key])}}`);
    if (messages[key] === "") problems.push(`${locale}: ${key} is empty`);
  }
  for (const key of Object.keys(messages)) if (!(key in reference.messages)) problems.push(`${locale}: extra key ${key}`);
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s) found.`);
  process.exit(1);
}
console.log(`Translations OK: ${Object.keys(reference.messages).length} keys in ${LOCALES.join(", ")}.`);
