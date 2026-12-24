// Copies the screenshot reader into public/ocr so the app serves it itself and
// no outside website is contacted. Runs before `npm run dev` and `npm run build`.
import { copyFile, mkdir } from "node:fs/promises";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const target = join(root, "public", "ocr");

const files = [
  "tesseract.js/dist/worker.min.js",
  // The browser picks the fastest of these three that it supports.
  "tesseract.js-core/tesseract-core-lstm.wasm.js",
  "tesseract.js-core/tesseract-core-simd-lstm.wasm.js",
  "tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js",
  ...["eng", "tel", "hin"].map(
    (code) => `@tesseract.js-data/${code}/4.0.0_best_int/${code}.traineddata.gz`,
  ),
];

await mkdir(target, { recursive: true });
await Promise.all(
  files.map((file) => copyFile(join(root, "node_modules", file), join(target, basename(file)))),
);
