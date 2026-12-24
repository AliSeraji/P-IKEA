// Splits docs/assets/background-pattern.svg by colour into optimized masks: light shapes (icons), dark shapes (letters) and the outline of the letters (their shine).
// Usage: npm run svg:optimize
import { readFileSync, writeFileSync } from "node:fs";
import { optimize } from "svgo";

const SOURCE = "docs/assets/background-pattern.svg";
const TARGETS = {
  icons: "public/patterns/background-pattern.svg",
  letters: "public/patterns/background-pattern-letters.svg",
  edges: "public/patterns/background-pattern-letters-edge.svg",
};

function isDark(path) {
  const hex = path.match(/\bfill="#([0-9a-f]{6})"/i)?.[1];
  if (!hex)
    throw new Error(`Path without a #rrggbb fill: ${path.slice(0, 80)}`);
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 48;
}

const source = readFileSync(SOURCE, "utf8");
const openTag = source.match(/<svg[^>]*>/)?.[0];
if (!openTag) throw new Error(`${SOURCE} is not an SVG`);
const paths = source.match(/<path[^>]*\/>/g) ?? [];

const letters = paths.filter(isDark);
const groups = {
  icons: paths.filter((path) => !isDark(path)),
  letters,
  edges: letters.map((path) =>
    path.replace(/\bfill="[^"]*"/, 'stroke="#ffffff" stroke-width="1.5"'),
  ),
};

for (const [name, target] of Object.entries(TARGETS)) {
  const { data } = optimize(`${openTag}${groups[name].join("")}</svg>`, {
    path: target,
    multipass: true,
    floatPrecision: 1,
  });
  writeFileSync(target, data);
  console.log(
    `${target}: ${groups[name].length} shapes, ${Math.round(data.length / 1024)} KB`,
  );
}
