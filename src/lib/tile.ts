/**
 * How dark each of the 36 cells of the small grid in the headline is.
 * The grid is a picture of attention in a language model: in every row, a word looks at itself
 * and at the words before it, never at the words after it.
 */
export function tileOpacities(time: number): number[] {
  return Array.from({ length: 36 }, (_, i) => {
    const row = Math.floor(i / 6);
    const column = i % 6;
    return 0.06 + (column > row ? 0 : attention(row, column, time)) * 0.94;
  });
}

function attention(row: number, column: number, time: number): number {
  const focus = (row * 3 + time * 5) % (row + 1);
  const nearFocus = Math.exp(-Math.abs(column - focus) * 0.9) * 0.95;
  const itself = column === row ? 0.35 : 0;
  const noise = ((row * 7 + column * 13 + time * 11) % 10) / 60;
  return Math.min(1, nearFocus + itself + noise);
}
