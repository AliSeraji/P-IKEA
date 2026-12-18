// Read-only IPPanel diagnostics: lists the account's sender numbers and the OTP pattern. Never prints the API key.
// Usage: npm run sms:check
import { readFileSync } from "node:fs";

const envFile = process.argv[2];
const env = Object.fromEntries(
  readFileSync(envFile, "utf8")
    .split(/\r?\n/)
    .filter((line) => /^[A-Z_]+=/.test(line))
    .map((line) => [
      line.slice(0, line.indexOf("=")),
      line.slice(line.indexOf("=") + 1).trim(),
    ]),
);
const key = env.IPPANEL_API_KEY;
if (!key) throw new Error("IPPANEL_API_KEY not set");
const pattern = env.IPPANEL_PATTERN_CODE || "efa0jtbqficph9i";
const base = "https://edge.ippanel.com/v1";

async function get(path) {
  const res = await fetch(base + path, {
    headers: { Authorization: key, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15000),
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = { nonJson: text.slice(0, 120) };
  }
  return { status: res.status, body };
}

const numbers = await get("/api/number/numbers?page=1&per_page=50");
console.log(
  "NUMBERS HTTP",
  numbers.status,
  "meta:",
  JSON.stringify(numbers.body.meta ?? numbers.body),
);
for (const n of numbers.body.data ?? []) {
  console.log(
    "  line:",
    JSON.stringify({
      number: n.number,
      alias: n.alias,
      operator_id: n.operator_id,
      gets: n.gets,
    }),
  );
}

const p = await get(`/api/patterns/${encodeURIComponent(pattern)}`);
console.log(
  "PATTERN HTTP",
  p.status,
  "meta:",
  JSON.stringify(p.body.meta ?? p.body),
);
const d = p.body.data;
if (d) {
  const {
    pattern_code,
    pattern_message,
    pattern_status,
    pattern_is_share,
    type,
    variable,
    delimiter,
    pattern_type,
  } = d;
  console.log(
    JSON.stringify(
      {
        pattern_code,
        pattern_status,
        pattern_is_share,
        type,
        pattern_type,
        delimiter,
        variable,
        pattern_message,
      },
      null,
      2,
    ),
  );
}
console.log("configured sender:", env.IPPANEL_SENDER_NUMBER);
