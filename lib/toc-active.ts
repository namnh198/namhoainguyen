/** Index of the last heading whose top has reached `line` (px from the viewport top), or -1 before the first. */
export function activeHeading(tops: number[], line: number) {
  return tops.findLastIndex((top) => top <= line);
}
