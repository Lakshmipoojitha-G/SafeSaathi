const messageTime = /(?:^|\s)\d{1,2}[:.]\d{2}\s?(?:am|pm)?[\s\p{P}\p{S}]*$/iu;

/**
 * Removes screenshot clutter and joins wrapped lines. A phone breaks sentences
 * wherever the screen ends, but the scam rules look at whole sentences.
 */
export function cleanText(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) =>
      paragraph
        .split("\n")
        .map((line) => {
          const cleaned = line.replace(messageTime, "").replace(/\s+/g, " ").trim();
          // Without two letters or digits together it's usually a misread icon.
          const kept = /[\p{L}\p{M}\p{N}]{2}/u.test(cleaned) ? cleaned : "";
          // The time is shown at the end of a message, so a new one starts next.
          return messageTime.test(line) ? `${kept}\n` : kept;
        })
        .filter(Boolean)
        .join(" ")
        .replace(/ *\n+ */g, "\n")
        .trim(),
    )
    .filter(Boolean)
    .join("\n");
}
