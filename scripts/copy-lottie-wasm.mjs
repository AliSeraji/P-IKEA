import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const source = join(
  dirname(require.resolve("@lottiefiles/dotlottie-web")),
  "dotlottie-player.wasm",
);
const targetDir = join(process.cwd(), "public", "animations");

mkdirSync(targetDir, { recursive: true });
copyFileSync(source, join(targetDir, "dotlottie-player.wasm"));
