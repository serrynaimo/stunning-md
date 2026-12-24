import { createTheme, type ChartTheme, type ChartThemeTokens, type ThemeId } from "generative-charts"
import type { Appearance, ThemeChoice } from "../types"
import { chartSeries } from "./series"
import { fontPairings, plotGround, schemeOf, themes, type ChartStyle, type PaletteTokens } from "./themes"

/** The chart library draws three distinct families; a fourth, plain look comes from using none of them. */
const FAMILY: Record<ChartStyle, ThemeId | null> = {
  linework: "mono-editorial",
  instrument: "neon-instruments",
  soft: "airform",
  flat: null,
}

function tokens(palette: PaletteTokens, series: string[], ground: string, mode: Appearance, style: ChartStyle, formality: number, fontFamily: string): Partial<ChartThemeTokens> {
  const mix = (amount: number) => `color-mix(in oklab, ${palette.fg} ${amount}%, ${ground})`
  const lead = series[0]
  // Linework charts are drawn in ink: series alternate between solid and dashed
  // strokes, as in print, so the second tone only needs to mark the legend.
  const ink = [palette.fg, palette.muted, palette.fg, palette.muted, palette.fg, palette.muted]
  const round = Math.round((1 - formality) * 9)
  return {
    background: "transparent",
    plotBackground: "transparent",
    surface: palette.surface,
    text: palette.fg,
    textMuted: palette.muted,
    grid: mix(10),
    axis: mix(28),
    border: "transparent",
    borderStrong: style === "linework" ? palette.fg : mix(28),
    zeroLine: style === "linework" ? palette.fg : mix(40),
    palette: style === "linework" ? ink : series,
    positive: style === "linework" ? palette.fg : lead,
    negative: style === "linework" ? palette.fg : mix(55),
    lineUnderlay: ground,
    areaStart: style === "linework" ? palette.fg : `color-mix(in oklab, ${lead} 38%, transparent)`,
    areaEnd: style === "linework" ? ground : `color-mix(in oklab, ${lead} 3%, transparent)`,
    pointFill: ground,
    pointStroke: style === "linework" ? palette.fg : lead,
    pointHalo: style === "linework" ? ground : `color-mix(in oklab, ${lead} 20%, transparent)`,
    markHighlight: style === "soft" ? "rgba(255,255,255,.5)" : style === "linework" ? ground : "rgba(255,255,255,.14)",
    markShadow:
      style === "soft"
        ? `0 10px 22px color-mix(in oklab, ${palette.fg} ${mode === "dark" ? 0 : 16}%, transparent)`
        : "0 0 0 transparent",
    tooltipBackground: palette.fg,
    tooltipText: palette.bg,
    tooltipBorder: "transparent",
    focusRing: palette.accent,
    fontFamily,
    radius: 0,
    markRadius: style === "linework" ? 0 : style === "soft" ? Math.max(4, round) : round,
    shadow: "none",
  }
}

/**
 * The chart theme for a page theme: its own series colours, its typeface, its corner style, and the drawing family that suits its character.
 */
export function chartThemeFor(choice: ThemeChoice): ChartTheme {
  const theme = themes[choice.palette]
  const fonts = fontPairings[choice.fonts]
  const family = FAMILY[theme.chart]
  const font = theme.chart === "linework" ? fonts.mono : fonts.body
  const inMode = (appearance: Appearance) =>
    tokens(theme[appearance], chartSeries[theme.id][appearance], plotGround(theme.id, appearance), schemeOf(theme.id, appearance), theme.chart, choice.formality, font)
  return createTheme(family ?? "airform", {
    // A family's distinctive rendering is keyed on its id; any other id draws plainly.
    id: family ?? `stunning-${choice.palette}`,
    name: theme.name,
    light: inMode("light"),
    dark: inMode("dark"),
  })
}
