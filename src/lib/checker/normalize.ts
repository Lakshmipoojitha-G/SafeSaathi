/**
 * Makes different ways of typing the same thing look the same. Used on both
 * messages and patterns, so the two always agree.
 */
export function normalizeScript(text: string) {
  return text
    .normalize("NFKC")
    .replace(/[\u200b-\u200f\u2060\ufeff\u00ad]/g, "") // invisible characters
    .normalize("NFD")
    .replace(/\u093c/g, "") // Hindi dot: फ़ and फ
    .normalize("NFC")
    .replace(/\u0901/g, "\u0902"); // बताएँ and बताएं
}

export function normalizeMessage(text: string) {
  return (
    normalizeScript(text)
      .toLowerCase()
      .replace(/[\u0c66-\u0c6f]/g, (d) => String(d.charCodeAt(0) - 0x0c66))
      .replace(/[\u0966-\u096f]/g, (d) => String(d.charCodeAt(0) - 0x0966))
      .replace(/[‘’`]/g, "'")
      // "o.t.p" and "k y c" are common tricks to get past filters.
      .replace(/\b[a-z](?:[ .][a-z]){2,5}\b/g, (s) => s.replace(/[ .]/g, ""))
      .replace(/\brs\./g, "rs ")
      .replace(/[^\S\n]+/g, " ")
      .trim()
  );
}
