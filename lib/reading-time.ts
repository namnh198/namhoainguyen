const WORDS_PER_MINUTE = 200;

/** Minutes to read a note body, 1 at least. Fenced code and diagrams are skimmed, so they do not count. */
export function readingMinutes(body: string) {
  const prose = body.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, "");
  // A token with no letter or digit is markdown syntax ("##", "-", "---"), not a word.
  const words = prose.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}
