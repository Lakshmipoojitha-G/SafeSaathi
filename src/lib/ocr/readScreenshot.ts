import { cleanText } from "./cleanText";

const LANGUAGES = "eng+tel+hin";
const MAX_WIDTH = 1440;
const MAX_PIXELS = 8_000_000;
const TIMEOUT_MS = 90_000;
/** Below this score (out of 100) the reader was mostly guessing. */
const UNCLEAR_BELOW = 70;

export type ScreenshotText = { text: string; isUnclear: boolean };

/**
 * Reads the text in a picture inside the browser. The picture is never uploaded.
 * Rejects if it can't be opened, takes too long, or `signal` is aborted.
 */
export async function readScreenshot(
  file: File,
  onProgress: (fraction: number) => void,
  signal: AbortSignal,
): Promise<ScreenshotText> {
  const stop = AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]);
  // The reader never settles after being stopped, so race it against this.
  const stopped = new Promise<never>((_, reject) => {
    stop.addEventListener("abort", () => reject(stop.reason), { once: true });
  });
  // If we fail before racing it, a later abort must not become a stray error.
  stopped.catch(() => {});

  const image = await prepareImage(file);
  stop.throwIfAborted();

  // Loaded only when needed, so the first page stays small.
  const { createWorker } = await import("tesseract.js");
  const starting = createWorker(LANGUAGES, 1, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr",
    langPath: "/ocr",
    workerBlobURL: false,
    logger: ({ status, progress }) => {
      if (status === "recognizing text" && !stop.aborted) onProgress(progress);
    },
  });

  try {
    const worker = await Promise.race([starting, stopped]);
    const { data } = await Promise.race([worker.recognize(image), stopped]);
    return { text: cleanText(data.text), isUnclear: data.confidence < UNCLEAR_BELOW };
  } finally {
    // Frees a lot of memory, which matters on older phones.
    void starting.then((worker) => worker.terminate()).catch(() => {});
  }
}

/** Shrinks very large pictures so older phones don't run out of memory. */
async function prepareImage(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    MAX_WIDTH / bitmap.width,
    Math.sqrt(MAX_PIXELS / (bitmap.width * bitmap.height)),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available");
  context.fillStyle = "#fff"; // Transparent pictures would turn black.
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}
