// Renders the app icons from one SVG mark. Run with: npm run icons
// The drawing matches src/components/brand/brand-mark.tsx.
import { writeFileSync } from "node:fs";
import sharp from "sharp";

const BLUE = "#4169F5";
const BLUE_SOFT = "#6C8DFF";
const VIOLET = "#9273F6";

/**
 * A hub: one centre node joined to four satellites, on the brand gradient.
 * `scale` shrinks the mark into the maskable safe zone; `rounded` is false for
 * icons the platform masks itself.
 */
function mark(scale = 1, rounded = true) {
  const k = 1.18 * scale; // mark size relative to the 512px tile
  const d = 100 * k; // centre → satellite
  const nodes = [
    [256, 256 - d],
    [256 + d, 256],
    [256, 256 + d],
    [256 - d, 256],
  ];
  const lines = nodes
    .map(([x, y]) => `<line x1="256" y1="256" x2="${x}" y2="${y}" stroke="#fff" stroke-width="${25 * k}" stroke-linecap="round"/>`)
    .join("");
  const dots = nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${29 * k}" fill="#fff"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${BLUE_SOFT}"/>
      <stop offset="0.45" stop-color="${BLUE}"/>
      <stop offset="1" stop-color="${VIOLET}"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.18"/>
      <stop offset="0.5" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${rounded ? 154 : 0}" fill="url(#g)"/>
  <rect width="512" height="512" rx="${rounded ? 154 : 0}" fill="url(#sheen)"/>
  ${lines}${dots}
  <circle cx="256" cy="256" r="${50 * k}" fill="#fff"/>
  <circle cx="256" cy="256" r="${22 * k}" fill="${BLUE}"/>
</svg>`;
}

const out = new URL("../public/icons/", import.meta.url);
writeFileSync(new URL("favicon.svg", out), mark());

const render = (svg, size, name) => sharp(Buffer.from(svg)).resize(size, size).png().toFile(new URL(name, out).pathname.replace(/^\/([A-Za-z]:)/, "$1"));

await render(mark(), 192, "icon-192.png");
await render(mark(), 512, "icon-512.png");
// Maskable: full-bleed background, mark inside the central 80% safe zone.
await render(mark(0.78, false), 512, "maskable-512.png");
await render(mark(0.78, false), 192, "maskable-192.png");
// iOS adds its own rounding.
await render(mark(0.92, false), 180, "apple-touch-icon.png");
console.log("icons written to public/icons");
