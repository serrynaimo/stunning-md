import { expect, it } from "vitest"
import { headingMeasure, headingStyle, titleStyle } from "@/stunning-md/theme/title"

const size = (text: string) => titleStyle(text) as Record<string, string>
const fill = (text: string) => Number(size(text)["--smd-title-fill"])
const words = (letters: number) => "abcd ".repeat(Math.ceil(letters / 5)).slice(0, letters - 1) + "e"

it("a longer title is set smaller, smoothly, and takes more lines", () => {
  const lengths = [10, 20, 40, 60, 80, 120, 160, 240]
  const fills = lengths.map((n) => fill(words(n)))
  for (let i = 1; i < fills.length; i++) expect(fills[i], `${lengths[i]}`).toBeLessThan(fills[i - 1])
  // Length times size is the room it takes: that may only grow.
  for (let i = 1; i < fills.length; i++) expect(fills[i] * lengths[i]).toBeGreaterThan(fills[i - 1] * lengths[i - 1])
  // One letter more never makes a visible jump.
  for (let n = 20; n < 200; n++) expect(1 - fill(words(n + 1)) / fill(words(n))).toBeLessThan(0.05)
})

it("the longest word is what must fit on a line", () => {
  expect(headingMeasure("Die Rechtsschutzversicherung zahlt").word).toBe("Rechtsschutzversicherung".length)
  expect(headingMeasure("An on-demand service").word).toBe("service".length)
  expect(Number(size("Rechtsschutzversicherungsgesellschaften")["--smd-title-word"])).toBeLessThan(Number(size("Hello there")["--smd-title-word"]))
})

it("letters as wide as they are tall count twice, and break anywhere", () => {
  expect(headingMeasure("静かな朝")).toEqual({ letters: 8, word: 2 })
  expect(headingMeasure("").letters).toBe(0)
  expect(Number.isFinite(fill(""))).toBe(true)
})

it("a section heading keeps its size until it is long", () => {
  expect(headingStyle("What the paper remembers")).toBeUndefined()
  const fit = (n: number) => Number((headingStyle(words(n)) as Record<string, string>)["--smd-fit"])
  expect(fit(60)).toBeLessThan(1)
  expect(fit(90)).toBeLessThan(fit(60))
  expect(fit(400)).toBe(0.68)
})
