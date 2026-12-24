import type { CSSProperties } from "react"

/** Letters of these scripts are as wide as they are tall, twice an average Latin letter, and a line may end after any of them. */
const WIDE = /[\u1100-\u115f\u2e80-\u9fff\uac00-\ud7a3\uf900-\ufaff\uff00-\uff60]|\p{Extended_Pictographic}/gu

/** How much room a heading takes, and how much its longest word does, in average Latin letters. */
export function headingMeasure(text: string): { letters: number; word: number } {
  const wide = text.match(WIDE)?.length ?? 0
  const words = text.replace(WIDE, " ").split(/[\s\-–—/]+/)
  return { letters: [...text].length + wide, word: Math.max(wide ? 2 : 1, ...words.map((word) => [...word].length)) }
}

/**
 * What the stylesheet sizes a page's title by. `fill` is the size at which the title fills its lines, as a share of
 * the column's width: a short title may take two lines, a long one three or four, and never at the size of a short one.
 * `word` is the size at which its longest word just fits the column.
 */
export function titleStyle(text: string): CSSProperties {
  const { letters, word } = headingMeasure(text)
  const lines = 1.9 + letters / 60
  // More lines, closer to the size of text, want more air between them.
  const air = Math.min(0.08, Math.max(0, (letters - 36) / 900))
  return { "--smd-title-fill": ((1.7 * lines) / Math.max(letters, 1)).toFixed(4), "--smd-title-word": (1 / (0.62 * word)).toFixed(4), "--smd-title-air": air.toFixed(3) } as CSSProperties
}

/** Section headings are set at one size, until they are long enough to need a smaller one. */
export function headingStyle(text: string): CSSProperties | undefined {
  const { letters } = headingMeasure(text)
  return letters > 36 ? ({ "--smd-fit": Math.max(0.68, Math.sqrt(36 / letters)).toFixed(3) } as CSSProperties) : undefined
}
