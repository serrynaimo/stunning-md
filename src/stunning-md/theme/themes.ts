import type { CSSProperties } from "react"
import type { Appearance, FontPairingId, PaletteId, ThemeChoice } from "../types"

export type PaletteTokens = {
  bg: string
  /** Cards, code blocks and tinted section bands. */
  surface: string
  fg: string
  /** Secondary text. */
  muted: string
  border: string
  accent: string
  accentFg: string
  /**
   * A second colour, where the theme has one: quotations are set in it — a band
   * across the page for a quotation that is a section of its own, a block for one
   * inside an article — so the page has more than one note to play.
   */
  highlight?: { bg: string; fg: string }
  /** The colours of a `block` cover, where it is not simply the accent: a colour too bright to set links in can still open the page. */
  cover?: { bg: string; fg: string }
}

/**
 * Chart drawing styles: `linework` is monochrome print-style ink with hatching,
 * `instrument` has rounded, saturated marks on calm surfaces, `soft` adds
 * gradients and depth, and `flat` is plain solid colour.
 */
export type ChartStyle = "linework" | "instrument" | "soft" | "flat"

/**
 * How a text-led hero is set: `wash` tints the page with a soft glow of the
 * accent; `block` is a cover in the accent colour itself; `ink` is a cover in
 * the theme's darkest tone, the page's colours reversed.
 */
export type HeroTone = "wash" | "block" | "ink"

/**
 * What a theme does with the page beyond colour and type. Each value names a
 * treatment in `looks.css`; together they are what keeps two themes with similar
 * colours from being the same page twice.
 */
export type ThemeForm = {
  /** What the page is made of. */
  ground: "plain" | "fibre" | "kraft" | "dots" | "polka" | "grid" | "glow" | "stars" | "scanlines"
  /** What is drawn on a text-led hero. */
  cover:
    | "open"
    | "letter"
    | "void"
    | "sweep"
    | "hills"
    | "sky"
    | "panel"
    | "ticks"
    | "frame"
    | "title-page"
    | "drawing"
    | "aurora"
    | "arch"
    | "window-light"
    | "confetti"
    | "masthead"
    | "hazard"
    | "waves"
    | "curtain"
    | "billboard"
    | "label"
    | "prompt"
  align: "start" | "centre"
  /** `aside` hangs headings beside the text, `book` sets one narrow centred column, `stack` puts headings on top of the full width. */
  column: "aside" | "book" | "stack"
  headings: "plain" | "underline" | "rule" | "topline" | "sprig" | "sunrise" | "spot" | "index" | "numeral" | "pilcrow" | "balloon" | "beam" | "vow" | "swash" | "plate" | "ripple" | "ornament" | "boxed" | "double" | "hash"
  cards: "outline" | "rule" | "lift" | "fill" | "postcard" | "bento" | "ticks" | "frame" | "catalogue" | "sheet" | "glass" | "petal" | "bare" | "sticker" | "column" | "plate" | "bubble" | "playbill" | "block" | "menu" | "ascii"
  quote: "bar" | "block" | "centred" | "mark" | "ruled" | "bubble" | "prompt"
  table: "box" | "ruled" | "striped" | "heavy" | "dashed"
  marker: "dot" | "square" | "dash" | "diamond" | "leaf" | "ring" | "arrow" | "bright" | "caret"
  /** How much air there is between sections. */
  pace: "close" | "even" | "open"
  /** Charts are drawn on the page itself, or on a panel of the card colour — for pages too deep in tone to plot on. */
  plot: "page" | "card"
  /** The first paragraph of the first section opens with a large initial. */
  initial?: boolean
}

/** The families the themes fall into by how they feel — how the picker is arranged. */
export type ThemeMood = "calm" | "warm" | "crisp" | "grand" | "bold" | "after-dark"

export const themeMoods: { id: ThemeMood; name: string }[] = [
  { id: "calm", name: "Calm" },
  { id: "warm", name: "Warm" },
  { id: "crisp", name: "Crisp" },
  { id: "grand", name: "Grand" },
  { id: "bold", name: "Bold" },
  { id: "after-dark", name: "After dark" },
]

export type Theme = {
  id: PaletteId
  /** What readers pick it by: a name that calls up the look, not a colour or a subject. */
  name: string
  /** The family it belongs to. */
  mood: ThemeMood
  /** Its feeling in two words, beside the name in the picker. */
  feel: string
  /**
   * How it looks and feels: its colours, its type, then its mood in a few words —
   * and, after its name, all the classifier reads when choosing one. Name no subjects: a theme is
   * picked for its atmosphere, so mulled wine can be `rose` and a smoked brisket
   * `espresso`. Words that describe plain writing ("precise", "formal") draw in
   * every matter-of-fact page; prefer ones that describe a place or a feeling.
   */
  description: string
  /** Its key colours in a few plain words, for people reading the list; the classifier does not see it. */
  look: string
  /** Typography used unless the caller picks another. */
  fonts: FontPairingId
  /** 0 = soft and rounded … 1 = sharp and formal. Sets the corner radius. */
  formality: number
  /** How charts are drawn under this theme. */
  chart: ChartStyle
  /** How the opening of the page is set off from the rest. */
  hero: HeroTone
  /** Its ground, cover, headings, cards and the rest of what makes it a look of its own. */
  form: ThemeForm
  /** A look that only exists after dark: `light` is then its dusk rather than its day, and is drawn as a dark page. */
  night?: boolean
  /** Fallback matching when no classifier is configured. */
  keywords: RegExp
  light: PaletteTokens
  dark: PaletteTokens
}

type Pair = [bg: string, fg: string]

const tokens = (
  bg: string,
  surface: string,
  fg: string,
  muted: string,
  border: string,
  accent: string,
  accentFg: string,
  extra: { highlight?: Pair; cover?: Pair } = {},
): PaletteTokens => ({
  bg,
  surface,
  fg,
  muted,
  border,
  accent,
  accentFg,
  ...(extra.highlight ? { highlight: { bg: extra.highlight[0], fg: extra.highlight[1] } } : {}),
  ...(extra.cover ? { cover: { bg: extra.cover[0], fg: extra.cover[1] } } : {}),
})

export const themes: Record<PaletteId, Theme> = {
  // A letter kept in a drawer: soft paper, a postmark, one quiet column.
  paper: {
    id: "paper",
    name: "Old Letters",
    mood: "warm",
    feel: "gentle, nostalgic",
    description: "warm cream and terracotta, bookish serif; intimate, gentle, nostalgic",
    look: "cream letter paper, terracotta postmark",
    fonts: "editorial",
    formality: 0.6,
    chart: "flat",
    hero: "wash",
    form: { ground: "fibre", cover: "letter", align: "start", column: "book", headings: "plain", cards: "rule", quote: "centred", table: "ruled", marker: "dash", pace: "even", plot: "page", initial: true },
    keywords: /\b(essay|story|chapter|novel|memoir|poem|letter|journal|philosophy|opinion|notebook|writing)\b/gi,
    light: tokens("#f8efde", "#fffaf0", "#2a2019", "#53463a", "#dbcab0", "#a23f17", "#ffffff"),
    dark: tokens("#1c1713", "#2a231c", "#f3ecdf", "#bdb1a0", "#43392e", "#f0a070", "#1a120c"),
  },
  // An empty room: thin type, a great deal of nothing, hairlines.
  ink: {
    id: "ink",
    name: "Stark",
    mood: "calm",
    feel: "silent, austere",
    description: "stark black and white; silent, mournful, austere, modernist, future",
    look: "white page, tall black cover, no colour",
    fonts: "austere",
    formality: 1,
    chart: "linework",
    hero: "ink",
    form: { ground: "plain", cover: "void", align: "start", column: "aside", headings: "topline", cards: "rule", quote: "bar", table: "ruled", marker: "square", pace: "open", plot: "page" },
    keywords: /\b(design|minimal|typography|studio|portfolio|notes|memo|manifesto)\b/gi,
    light: tokens("#ffffff", "#f1f1f2", "#000000", "#505056", "#d4d4d8", "#111111", "#ffffff"),
    dark: tokens("#000000", "#161618", "#ffffff", "#a8a8b0", "#2e2e33", "#f4f4f5", "#0a0a0a"),
  },
  // The annual report of a company that is doing well.
  ocean: {
    id: "ocean",
    name: "Boardroom",
    mood: "crisp",
    feel: "confident, polished",
    description: "cool blue and amber; confident, polished, prosperous",
    look: "cool white, deep blue sweep, amber",
    fonts: "polished",
    formality: 0.45,
    chart: "soft",
    hero: "block",
    form: { ground: "plain", cover: "sweep", align: "start", column: "aside", headings: "rule", cards: "lift", quote: "block", table: "box", marker: "dot", pace: "even", plot: "card" },
    keywords: /\b(revenue|profit|quarter|q[1-4]|market|investor|financial|growth|customers?|sales|strategy|kpi|forecast|budget|margin|earnings|business)\b/gi,
    light: tokens("#eef4fa", "#ffffff", "#0a1f33", "#374c63", "#cbd9e8", "#0a55a8", "#ffffff", { highlight: ["#f5b93f", "#0a1f33"] }),
    dark: tokens("#081527", "#11243f", "#eaf2fb", "#a4b9d0", "#223d61", "#6cb8ff", "#06121d", { highlight: ["#f5b93f", "#081527"], cover: ["#0b4a92", "#ffffff"] }),
  },
  // A clearing: hills in layers, leaves for bullets, soft green cards.
  forest: {
    id: "forest",
    name: "Woodland",
    mood: "calm",
    feel: "fresh, peaceful",
    description: "sage and deep green; fresh, earthy, peaceful",
    look: "sage page, layered green hills",
    fonts: "earthy",
    formality: 0.2,
    chart: "instrument",
    hero: "wash",
    form: { ground: "fibre", cover: "hills", align: "start", column: "aside", headings: "sprig", cards: "fill", quote: "mark", table: "striped", marker: "leaf", pace: "even", plot: "page" },
    keywords: /\b(nature|climate|forest|garden|plants?|sustainab\w+|environment\w*|organic|wildlife|hiking|ecology|carbon|farm\w*|valley|trail)\b/gi,
    light: tokens("#e4ecd6", "#f6f9ee", "#14261b", "#3a4e3e", "#c1d0b0", "#1f6535", "#ffffff"),
    dark: tokens("#0f2117", "#193224", "#e8f2e4", "#aec4b0", "#2d4c38", "#8fdc9c", "#0b160e"),
  },
  // The last hour of a long drive along the sea.
  sunset: {
    id: "sunset",
    name: "Golden Hour",
    mood: "warm",
    feel: "sun-warmed, carefree",
    description: "apricot and burnt orange, elegant serif; sun-warmed, adventurous, carefree",
    look: "apricot page, evening sky cover, low sun",
    fonts: "elegant",
    formality: 0.6,
    chart: "soft",
    hero: "block",
    form: { ground: "glow", cover: "sky", align: "start", column: "stack", headings: "sunrise", cards: "postcard", quote: "mark", table: "striped", marker: "dot", pace: "even", plot: "page" },
    keywords: /\b(travel|trip|beach|hotel|festival|holiday|itinerary|adventure|temples?|shrine|guesthouse|city|walks?|journey|island)\b/gi,
    light: tokens("#fde0c9", "#fff8f0", "#2e130c", "#673f31", "#eec0a2", "#a8310e", "#ffffff"),
    dark: tokens("#27111c", "#3a1c2a", "#fdeee6", "#d3ada1", "#54303f", "#ff9a62", "#200e06", { cover: ["#8f2a1c", "#fff3ea"] }),
  },
  // Launch day: one big rounded panel, a bento of loud tiles.
  violet: {
    id: "violet",
    name: "Ultraviolet",
    mood: "bold",
    feel: "upbeat, futuristic",
    description: "glowing purple and lime; electric, upbeat, futuristic, daring",
    look: "lavender page, glowing purple panel, lime",
    fonts: "future",
    formality: 0,
    chart: "instrument",
    hero: "block",
    form: { ground: "plain", cover: "panel", align: "start", column: "stack", headings: "spot", cards: "bento", quote: "block", table: "box", marker: "arrow", pace: "even", plot: "card" },
    keywords: /\b(product|startup|launch|ai|model|platform|features?|app|saas|creative|innovation|roadmap|pricing|beta)\b/gi,
    light: tokens("#ece6ff", "#ffffff", "#17112e", "#4a4169", "#d0c5f6", "#5a2be0", "#ffffff", { highlight: ["#c8f560", "#17112e"] }),
    dark: tokens("#130c30", "#20164e", "#f0ebff", "#b8aede", "#382a78", "#b39dff", "#120b2a", { highlight: ["#c8f560", "#130c30"], cover: ["#5426d6", "#ffffff"] }),
  },
  // The page a project is explained on: nothing to notice but the words, the code and the links.
  plain: {
    id: "plain",
    name: "Workbench",
    mood: "crisp",
    feel: "plain, hands-on",
    description: "white page, grey code boxes, link blue; technical, hands-on, tinkering",
    look: "white page, light grey boxes, link blue",
    fonts: "modern",
    formality: 0.8,
    chart: "flat",
    hero: "wash",
    form: { ground: "plain", cover: "open", align: "start", column: "stack", headings: "underline", cards: "outline", quote: "bar", table: "box", marker: "dot", pace: "close", plot: "page" },
    keywords: /\b(readme|install\w*|npm|usage|api|cli|config\w*|repository|functions?|library|git|sdk|compile\w*|typescript|javascript|python|packages?|modules?|plugins?|options?|changelog|release notes|contributing|documentation|docs|commits?|patch|debug\w*)\b/gi,
    light: tokens("#ffffff", "#f5f7f9", "#1c2127", "#474e57", "#d6dbe1", "#0b5cc2", "#ffffff"),
    dark: tokens("#0f1318", "#181d24", "#e6eaef", "#adb6c1", "#2d353f", "#6cb0ff", "#06121f"),
  },
  // An instrument panel: corner ticks, a dot matrix, figures in line.
  terminal: {
    id: "terminal",
    name: "Control Room",
    mood: "crisp",
    feel: "cerebral, exact",
    description: "cool grey dot matrix, dark slate, teal; cerebral, clinical, machine-like",
    look: "cool grey dot matrix, dark slate cover, teal, amber",
    fonts: "technical",
    formality: 1,
    chart: "flat",
    hero: "ink",
    form: { ground: "dots", cover: "ticks", align: "start", column: "aside", headings: "index", cards: "ticks", quote: "bar", table: "ruled", marker: "square", pace: "close", plot: "page" },
    keywords: /\b(servers?|deploy\w*|docker|kubernetes|clusters?|endpoints?|latency|throughput|benchmarks?|gpu|cpu|telemetry|monitor\w*|metrics|uptime|inference|firmware|drivers?|kernel)\b/gi,
    light: tokens("#e8edef", "#f7fafa", "#0b1a20", "#33454d", "#b9c7cd", "#0a6661", "#ffffff", { highlight: ["#ffb000", "#0b1a20"] }),
    dark: tokens("#0a1114", "#131f24", "#e2ecef", "#9db1ba", "#273a43", "#45dcc2", "#04201b", { highlight: ["#ffb000", "#0a1114"] }),
  },
  // A charter: capitals cut in stone, gold frames, Roman numerals.
  chambers: {
    id: "chambers",
    name: "Ceremony",
    mood: "grand",
    feel: "stately, prestigious",
    description: "ivory, navy and gold, classic serif; stately, ceremonial, dignified",
    look: "ivory, navy cover in a gold frame",
    fonts: "inscription",
    formality: 1,
    chart: "flat",
    hero: "block",
    form: { ground: "plain", cover: "frame", align: "centre", column: "aside", headings: "numeral", cards: "frame", quote: "centred", table: "ruled", marker: "diamond", pace: "even", plot: "page" },
    keywords: /\b(agreement|contract|clause|shall|court|law|legal|policy|regulation|act|statute|party|parties|compliance|hereby|pursuant|terms)\b/gi,
    light: tokens("#faf6ea", "#fffdf6", "#111a2e", "#3f485c", "#d8ccac", "#1c3566", "#ffffff", { highlight: ["#c9a54f", "#111a2e"] }),
    dark: tokens("#0d1424", "#172139", "#efe9da", "#adb3c2", "#2f3b5a", "#d4b46a", "#1a1405", { highlight: ["#c9a54f", "#0d1424"], cover: ["#152648", "#f6efdc"] }),
  },
  // The title page of an old book, rubricated.
  academia: {
    id: "academia",
    name: "Old Library",
    mood: "grand",
    feel: "learned, antique",
    description: "parchment and oxblood, old-style serif; learned, antique, contemplative",
    look: "aged parchment, oxblood rubrics, ruled title page",
    fonts: "scholarly",
    formality: 1,
    chart: "flat",
    hero: "wash",
    form: { ground: "fibre", cover: "title-page", align: "centre", column: "book", headings: "pilcrow", cards: "catalogue", quote: "centred", table: "ruled", marker: "diamond", pace: "even", plot: "page", initial: true },
    keywords: /\b(research|study|abstract|hypothesis|methodology|findings|literature|thesis|theorem|proof|citation|journal|university|experiment)\b/gi,
    light: tokens("#eadcb8", "#f8efd8", "#20180e", "#483d2b", "#c4b081", "#771a1f", "#ffffff"),
    dark: tokens("#1d150f", "#2c2119", "#f1e8d3", "#beb196", "#4a392c", "#f09a94", "#240808"),
  },
  // A drawing sheet: graph paper, balloons, dimension lines.
  blueprint: {
    id: "blueprint",
    name: "Blueprint",
    mood: "crisp",
    feel: "inventive, engineered",
    description: "drafting blue, cobalt, marker yellow; inventive, structured, engineered",
    look: "graph paper, cobalt drawing sheet, marker yellow",
    fonts: "drafting",
    formality: 1,
    chart: "flat",
    hero: "block",
    form: { ground: "grid", cover: "drawing", align: "start", column: "aside", headings: "balloon", cards: "sheet", quote: "block", table: "box", marker: "square", pace: "even", plot: "card" },
    keywords: /\b(specification|architecture|system|design doc|requirements?|protocol|diagram|engineering|hardware|sensor|circuit|tolerance|proposal|rfc)\b/gi,
    light: tokens("#e0eafb", "#fbfdff", "#0a1836", "#394a6f", "#aec4ec", "#1140c0", "#ffffff", { highlight: ["#ffd54a", "#0a1836"] }),
    dark: tokens("#0b2263", "#081949", "#eaf1ff", "#b9c9ee", "#3657a8", "#9cbdff", "#05102a", { highlight: ["#ffd54a", "#0b2263"], cover: ["#0f3cae", "#ffffff"] }),
  },
  // The night sky, in both modes.
  midnight: {
    id: "midnight",
    name: "Night Sky",
    mood: "after-dark",
    feel: "mysterious, cosmic",
    description: "starlit indigo, neon cyan and magenta; mysterious, nocturnal, spellbinding, otherworldly",
    look: "starlit indigo, electric cyan, magenta",
    fonts: "cosmic",
    formality: 0.15,
    chart: "instrument",
    hero: "wash",
    night: true,
    form: { ground: "stars", cover: "aurora", align: "start", column: "stack", headings: "beam", cards: "glass", quote: "centred", table: "ruled", marker: "ring", pace: "open", plot: "page" },
    keywords: /\b(space|galaxy|stars?|orbit|planet|astronom\w+|game|gaming|cyber\w*|future|sci-?fi|night|dark|dusk|cinematic|neon|milky way)\b/gi,
    light: tokens("#171445", "#232060", "#f1efff", "#c0bdee", "#3d3989", "#74e4ff", "#04121c", { highlight: ["#ff7ade", "#171445"] }),
    dark: tokens("#060620", "#101038", "#ecebff", "#a9a8d8", "#27276c", "#5ee6ff", "#03141a", { highlight: ["#ff5ad6", "#060620"] }),
  },
  // An invitation: an arch, italics, candlelight.
  rose: {
    id: "rose",
    name: "Candlelight",
    mood: "warm",
    feel: "romantic, tender",
    description: "blush pink and wine red, fine serif; romantic, cosy, festive, tender",
    look: "blush page, candle glow, wine red italics",
    fonts: "luxe",
    formality: 0,
    chart: "soft",
    hero: "wash",
    form: { ground: "glow", cover: "arch", align: "centre", column: "book", headings: "vow", cards: "petal", quote: "centred", table: "ruled", marker: "diamond", pace: "open", plot: "page" },
    keywords: /\b(wedding|bride|beauty|fashion|skincare|romance|love|invitation|bouquet|engagement|anniversary|bridal)\b/gi,
    light: tokens("#fae1e1", "#fff7f5", "#33121b", "#673c4a", "#ecc3c6", "#96193f", "#ffffff"),
    dark: tokens("#280d17", "#3a1623", "#fdeaee", "#d6abb7", "#59283a", "#ff9bb8", "#2a0a14"),
  },
  // A plaster wall with the evening sun on it.
  sand: {
    id: "sand",
    name: "Quiet Stone",
    mood: "calm",
    feel: "serene, understated",
    description: "stone beige and olive, fine serif; serene, tidy, understated luxury",
    look: "stone wall, slanting window light, olive",
    fonts: "serene",
    formality: 1,
    chart: "flat",
    hero: "wash",
    form: { ground: "plain", cover: "window-light", align: "start", column: "aside", headings: "plain", cards: "bare", quote: "bar", table: "ruled", marker: "dash", pace: "open", plot: "page" },
    keywords: /\b(interior|furniture|ceramics?|craft|atelier|linen|slow living|minimalis[mt]|gallery|curated|artisan)\b/gi,
    light: tokens("#ddd5c7", "#ebe5da", "#25221c", "#443f35", "#c2b8a5", "#4b571f", "#ffffff"),
    dark: tokens("#1f1d18", "#2b2822", "#eee8db", "#bdb5a4", "#464136", "#c3d184", "#171a08"),
  },
  // Sticker sheet, polka dots, confetti.
  citrus: {
    id: "citrus",
    name: "Confetti",
    mood: "bold",
    feel: "playful, cheerful",
    description: "sunny yellow and orange, round letters; playful, cheerful, childlike",
    look: "sunny yellow polka dots, bright orange cover, sky blue",
    fonts: "rounded",
    formality: 0,
    chart: "instrument",
    hero: "block",
    form: { ground: "polka", cover: "confetti", align: "start", column: "stack", headings: "swash", cards: "sticker", quote: "bubble", table: "heavy", marker: "bright", pace: "even", plot: "card" },
    keywords: /\b(kids?|children|school|classroom|play|fun|games?|party|club|camp|volunteers?|community|activities|learn\w*)\b/gi,
    light: tokens("#ffe066", "#fffdf0", "#261b00", "#54460c", "#e6bd2e", "#a83800", "#ffffff", { highlight: ["#8edcff", "#261b00"], cover: ["#ff8f2b", "#261300"] }),
    dark: tokens("#241c02", "#372c08", "#fff8d0", "#d0c484", "#5a4c12", "#ffd23f", "#1c1600", { highlight: ["#8edcff", "#241c02"], cover: ["#ff8f2b", "#261300"] }),
  },
  // The front page on the worst day of the year.
  crimson: {
    id: "crimson",
    name: "Front Page",
    mood: "bold",
    feel: "urgent, dramatic",
    description: "white newsprint, bold red; urgent, dramatic, tense",
    look: "newsprint white, black headline, red masthead",
    fonts: "gazette",
    formality: 1,
    chart: "flat",
    hero: "wash",
    form: { ground: "plain", cover: "masthead", align: "start", column: "aside", headings: "topline", cards: "column", quote: "ruled", table: "ruled", marker: "square", pace: "close", plot: "page", initial: true },
    keywords: /\b(news|report(ed|er|ing)?|press release|journalis\w+|election|government|minister|breaking|investigation|headline|spokesperson|announced)\b/gi,
    light: tokens("#f9f7f3", "#efebe4", "#0f0b0b", "#4f4444", "#d3cac3", "#b00d1a", "#ffffff"),
    dark: tokens("#120b0b", "#211515", "#f8efef", "#bfadad", "#3f2a2a", "#ff6b73", "#170204", { cover: ["#b00d1a", "#ffffff"] }),
  },
  // Plant floor: hazard tape, bolted plates, stencil capitals.
  slate: {
    id: "slate",
    name: "Heavy Duty",
    mood: "crisp",
    feel: "rugged, industrial",
    description: "steel grey, safety orange, sturdy capitals; rugged, heavy-duty, industrial",
    look: "steel grey, safety orange cover, hazard tape",
    fonts: "industrial",
    formality: 0.9,
    chart: "flat",
    hero: "block",
    form: { ground: "plain", cover: "hazard", align: "start", column: "aside", headings: "plate", cards: "plate", quote: "block", table: "heavy", marker: "square", pace: "close", plot: "card" },
    keywords: /\b(manual|procedure|maintenance|safety|inspection|operations?|runbook|checklist|equipment|construction|logistics|warehouse|incident)\b/gi,
    light: tokens("#ced5d9", "#eef1f3", "#11181d", "#333e45", "#a4b0b7", "#863200", "#ffffff", { highlight: ["#ffd400", "#11181d"], cover: ["#ff7a1c", "#160d05"] }),
    dark: tokens("#14191d", "#212a30", "#e5ecf0", "#aab7bf", "#3a4851", "#ff9248", "#1e0d02", { highlight: ["#ffd400", "#14191d"], cover: ["#ff7a1c", "#160d05"] }),
  },
  // Shallow water in the morning.
  lagoon: {
    id: "lagoon",
    name: "Lagoon",
    mood: "calm",
    feel: "airy, soothing",
    description: "aqua, teal and coral; airy, soothing, refreshing",
    look: "pale aqua, slow waves, coral",
    fonts: "airy",
    formality: 0,
    chart: "soft",
    hero: "wash",
    form: { ground: "glow", cover: "waves", align: "start", column: "stack", headings: "ripple", cards: "bubble", quote: "mark", table: "striped", marker: "ring", pace: "open", plot: "page" },
    keywords: /\b(health\w*|medical|patients?|clinic\w*|treatment|symptoms?|doctor|nurse|therapy|wellness|wellbeing|diagnos\w+|care|vaccine)\b/gi,
    light: tokens("#d9f3f2", "#fbffff", "#08262c", "#30535a", "#a9dbdc", "#07646d", "#ffffff", { highlight: ["#ff8b76", "#08262c"] }),
    dark: tokens("#062a31", "#0d3d47", "#e2f6f7", "#abd1d5", "#1b5963", "#5fdbe6", "#031a1d", { highlight: ["#ff8b76", "#062a31"] }),
  },
  // Red plush and gilt, five minutes before curtain.
  plum: {
    id: "plum",
    name: "Velvet",
    mood: "grand",
    feel: "theatrical, opulent",
    description: "plum velvet, mauve and gold light; theatrical, decadent, sensual, mystical",
    look: "mauve page, plum velvet curtain, gold",
    fonts: "opera",
    formality: 0.7,
    chart: "soft",
    hero: "block",
    form: { ground: "plain", cover: "curtain", align: "centre", column: "aside", headings: "ornament", cards: "playbill", quote: "block", table: "ruled", marker: "diamond", pace: "even", plot: "page" },
    keywords: /\b(art|artist|music|concert|theatre|theater|film|exhibition|gallery|opera|dance|festival|programme|culture|orchestra)\b/gi,
    light: tokens("#ecd6e8", "#fbf3fa", "#280f23", "#583a51", "#d3b0cd", "#6c1a5e", "#ffffff", { highlight: ["#e0b346", "#280f23"], cover: ["#5a1450", "#fff3e0"] }),
    dark: tokens("#1f0c20", "#331733", "#f7e9f3", "#ccaec6", "#532f53", "#f3addc", "#2a0a22", { highlight: ["#e0b346", "#1f0c20"], cover: ["#4c1145", "#fff3e0"] }),
  },
  // Fly-posted overnight.
  poster: {
    id: "poster",
    name: "Billboard",
    mood: "bold",
    feel: "loud, defiant",
    description: "huge headlines, electric blue, neon yellow; loud, athletic, thrilling, defiant",
    look: "stark black and white, electric blue billboard, neon yellow",
    fonts: "poster",
    formality: 1,
    chart: "flat",
    hero: "block",
    form: { ground: "plain", cover: "billboard", align: "start", column: "stack", headings: "boxed", cards: "block", quote: "block", table: "heavy", marker: "arrow", pace: "close", plot: "page" },
    keywords: /\b(event|tickets?|match|league|team|championship|tournament|race|drop|lineup|kick-?off|season|score|win)\b/gi,
    light: tokens("#ffffff", "#f0f0f0", "#000000", "#4d4d4d", "#111111", "#1a3cff", "#ffffff", { highlight: ["#e8ff3a", "#000000"] }),
    dark: tokens("#000000", "#171717", "#ffffff", "#b4b4b4", "#5a5a5a", "#e8ff3a", "#101400", { highlight: ["#1a3cff", "#ffffff"] }),
  },
  // A bag of beans: kraft paper, a dark roast label, wood type.
  espresso: {
    id: "espresso",
    name: "Dark Roast",
    mood: "warm",
    feel: "rustic, hearty",
    description: "dark roasted brown and caramel, slab serif; rustic, hearty, savoury",
    look: "kraft paper, dark roast cover, caramel stamp",
    fonts: "woodtype",
    formality: 0.85,
    chart: "flat",
    hero: "ink",
    form: { ground: "kraft", cover: "label", align: "start", column: "aside", headings: "double", cards: "menu", quote: "mark", table: "dashed", marker: "dot", pace: "even", plot: "card" },
    keywords: /\b(recipe|food|restaurant|cook\w*|bak\w+|coffee|cafe|menu|ingredients?|wine|taste|kitchen|dinner|chef|flavou?r)\b/gi,
    light: tokens("#dcc29b", "#f8edda", "#26150a", "#442e1d", "#b9996b", "#78340a", "#ffffff"),
    dark: tokens("#1d120b", "#2f2015", "#f5e8d9", "#c9b29d", "#4d3825", "#ecab66", "#241204"),
  },
  // A screen that has been on since 1983 — in both modes.
  console: {
    id: "console",
    name: "Hacker",
    mood: "after-dark",
    feel: "raw, retro",
    description: "black screen, phosphor green; rebellious, underground, eighties arcade",
    look: "black screen, phosphor green, amber",
    fonts: "phosphor",
    formality: 1,
    chart: "flat",
    hero: "wash",
    night: true,
    form: { ground: "scanlines", cover: "prompt", align: "start", column: "stack", headings: "hash", cards: "ascii", quote: "prompt", table: "dashed", marker: "caret", pace: "close", plot: "page" },
    keywords: /\b(exploits?|vulnerabilit\w+|cve|payload|shellcode|malware|ctf|hack(?:ers?|ing|ed)|reverse[- ]engineer\w*|disassembl\w+|phreak\w*|arcade|8-bit)\b/gi,
    light: tokens("#07140b", "#0e2214", "#d6fbd0", "#98c493", "#28502f", "#5cf25c", "#021002", { highlight: ["#ffb000", "#07140b"] }),
    dark: tokens("#020602", "#0a140a", "#cdf5c6", "#8bb385", "#1f3a20", "#5cf25c", "#021002", { highlight: ["#ffb000", "#020602"] }),
  },
}

export const themeList = Object.values(themes)

export type FontPairing = {
  id: FontPairingId
  name: string
  /** The headline typeface and its character, in a few words — read by the classifier. */
  look: string
  heading: string
  body: string
  mono: string
  /** Google Fonts `family=` parameters. */
  google: string[]
  headingWeight: number
  /** Heading letter-spacing in em. */
  tracking: number
  /** Heading size against the others: a wide face is set smaller, a condensed one larger. Default 1. */
  scale?: number
  /** Heading line height at display size. Default 1.02. */
  leading?: number
  /** Headings are set in capitals. */
  caps?: boolean
  /** Text size against the others. Default 1. */
  bodyScale?: number
  /** Holds the face to one optical size: a Didone cut for headlines loses its hairlines on a screen. */
  opticalSize?: number
}

const MONO = `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`
const MONO_GOOGLE = "JetBrains+Mono:wght@400;600"
const SANS = "system-ui, sans-serif"
const SERIF = "Georgia, serif"

export const fontPairings: Record<FontPairingId, FontPairing> = {
  editorial: {
    id: "editorial",
    name: "Editorial",
    look: "Fraunces, literary serif",
    heading: `"Fraunces", ${SERIF}`,
    body: `"Newsreader", ${SERIF}`,
    mono: MONO,
    google: ["Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700", "Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600", MONO_GOOGLE],
    headingWeight: 560,
    tracking: -0.02,
  },
  modern: {
    id: "modern",
    name: "Modern",
    look: "Inter, neutral sans",
    heading: `"Inter Tight", "Inter", ${SANS}`,
    body: `"Inter", ${SANS}`,
    mono: MONO,
    google: ["Inter+Tight:wght@500..800", "Inter:wght@400..700", MONO_GOOGLE],
    headingWeight: 680,
    tracking: -0.02,
  },
  technical: {
    id: "technical",
    name: "Technical",
    look: "Space Grotesk, engineered sans",
    heading: `"Space Grotesk", ${SANS}`,
    body: `"IBM Plex Sans", ${SANS}`,
    mono: MONO,
    google: ["Space+Grotesk:wght@400..700", "IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400", MONO_GOOGLE],
    headingWeight: 600,
    tracking: -0.03,
  },
  elegant: {
    id: "elegant",
    name: "Elegant",
    look: "Playfair Display, display serif",
    heading: `"Playfair Display", ${SERIF}`,
    body: `"Source Sans 3", ${SANS}`,
    mono: MONO,
    google: ["Playfair+Display:ital,wght@0,400..800;1,400..800", "Source+Sans+3:ital,wght@0,400..700;1,400..700", MONO_GOOGLE],
    headingWeight: 600,
    tracking: -0.015,
  },
  friendly: {
    id: "friendly",
    name: "Friendly",
    look: "Bricolage Grotesque, warm sans",
    heading: `"Bricolage Grotesque", ${SANS}`,
    body: `"DM Sans", ${SANS}`,
    mono: MONO,
    google: ["Bricolage+Grotesque:opsz,wght@12..96,400..800", "DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700", MONO_GOOGLE],
    headingWeight: 700,
    tracking: -0.03,
  },
  classic: {
    id: "classic",
    name: "Classic",
    look: "Spectral, book serif",
    heading: `"Spectral", ${SERIF}`,
    body: `"Public Sans", ${SANS}`,
    mono: MONO,
    google: ["Spectral:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500", "Public+Sans:ital,wght@0,400..700;1,400..700", MONO_GOOGLE],
    headingWeight: 600,
    tracking: -0.012,
  },
  scholarly: {
    id: "scholarly",
    name: "Scholarly",
    look: "EB Garamond, old-style serif",
    heading: `"EB Garamond", ${SERIF}`,
    body: `"EB Garamond", ${SERIF}`,
    mono: MONO,
    google: ["EB+Garamond:ital,wght@0,400..700;1,400..700", MONO_GOOGLE],
    headingWeight: 600,
    tracking: -0.01,
  },
  geometric: {
    id: "geometric",
    name: "Geometric",
    look: "Sora, geometric sans",
    heading: `"Sora", ${SANS}`,
    body: `"Manrope", ${SANS}`,
    mono: MONO,
    google: ["Sora:wght@400..700", "Manrope:wght@400..700", MONO_GOOGLE],
    headingWeight: 600,
    tracking: -0.035,
  },
  luxe: {
    id: "luxe",
    name: "Luxe",
    look: "Cormorant Garamond, fashion serif",
    heading: `"Cormorant Garamond", ${SERIF}`,
    body: `"Jost", ${SANS}`,
    mono: MONO,
    google: ["Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500", "Jost:ital,wght@0,400;0,500;0,600;1,400", MONO_GOOGLE],
    headingWeight: 500,
    tracking: -0.01,
  },
  rounded: {
    id: "rounded",
    name: "Rounded",
    look: "Fredoka, round and bouncy",
    heading: `"Fredoka", "Nunito", ${SANS}`,
    body: `"Nunito", ${SANS}`,
    mono: MONO,
    google: ["Fredoka:wght@400..700", "Nunito:ital,wght@0,400..800;1,400..800", MONO_GOOGLE],
    headingWeight: 650,
    tracking: -0.01,
  },
  gazette: {
    id: "gazette",
    name: "Gazette",
    look: "Playfair Display Black, newspaper serif",
    heading: `"Playfair Display", ${SERIF}`,
    body: `"Source Serif 4", ${SERIF}`,
    mono: MONO,
    google: ["Playfair+Display:ital,wght@0,400..900;1,400..900", "Source+Serif+4:ital,opsz,wght@0,8..60,400..700;1,8..60,400..700", MONO_GOOGLE],
    headingWeight: 900,
    tracking: -0.025,
    leading: 0.98,
  },
  slab: {
    id: "slab",
    name: "Slab",
    look: "Zilla Slab, sturdy slab serif",
    heading: `"Zilla Slab", ${SERIF}`,
    body: `"Work Sans", ${SANS}`,
    mono: MONO,
    google: ["Zilla+Slab:ital,wght@0,400;0,500;0,600;0,700;1,400", "Work+Sans:ital,wght@0,400;0,500;0,600;1,400", MONO_GOOGLE],
    headingWeight: 600,
    tracking: -0.015,
  },
  poster: {
    id: "poster",
    name: "Poster",
    look: "Anton, towering capitals",
    heading: `"Anton", "Archivo Black", ${SANS}`,
    body: `"Archivo", ${SANS}`,
    mono: MONO,
    google: ["Anton", "Archivo:ital,wght@0,400;0,500;0,600;0,700;1,400", MONO_GOOGLE],
    headingWeight: 400,
    tracking: -0.005,
    scale: 1.2,
    leading: 0.94,
    caps: true,
  },
  mono: {
    id: "mono",
    name: "Mono",
    look: "JetBrains Mono, monospace",
    heading: MONO,
    body: `"IBM Plex Sans", ${SANS}`,
    mono: MONO,
    google: ["JetBrains+Mono:wght@400;500;600;700", "IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400"],
    headingWeight: 600,
    tracking: -0.04,
  },
  austere: {
    id: "austere",
    name: "Austere",
    look: "Inter Tight Light, thin and quiet",
    heading: `"Inter Tight", "Inter", ${SANS}`,
    body: `"Inter", ${SANS}`,
    mono: MONO,
    google: ["Inter+Tight:wght@300..700", "Inter:ital,wght@0,400..700;1,400..700", MONO_GOOGLE],
    headingWeight: 300,
    tracking: -0.045,
    scale: 1.12,
    leading: 1,
  },
  polished: {
    id: "polished",
    name: "Polished",
    look: "Plus Jakarta Sans, assured sans",
    heading: `"Plus Jakarta Sans", ${SANS}`,
    body: `"Plus Jakarta Sans", ${SANS}`,
    mono: MONO,
    google: ["Plus+Jakarta+Sans:ital,wght@0,400..800;1,400..800", MONO_GOOGLE],
    headingWeight: 700,
    tracking: -0.035,
    leading: 1.06,
    bodyScale: 0.97,
  },
  earthy: {
    id: "earthy",
    name: "Earthy",
    look: "Young Serif, soft heavy serif",
    heading: `"Young Serif", ${SERIF}`,
    body: `"Figtree", ${SANS}`,
    mono: MONO,
    google: ["Young+Serif", "Figtree:ital,wght@0,400..700;1,400..700", MONO_GOOGLE],
    headingWeight: 400,
    tracking: -0.02,
    leading: 1.06,
  },
  future: {
    id: "future",
    name: "Future",
    look: "Unbounded, wide and round",
    heading: `"Unbounded", ${SANS}`,
    body: `"DM Sans", ${SANS}`,
    mono: MONO,
    google: ["Unbounded:wght@400..800", "DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700", MONO_GOOGLE],
    headingWeight: 600,
    tracking: -0.045,
    scale: 0.8,
    leading: 1.1,
  },
  inscription: {
    id: "inscription",
    name: "Inscription",
    look: "Cinzel, Roman capitals",
    heading: `"Cinzel", ${SERIF}`,
    body: `"Spectral", ${SERIF}`,
    mono: MONO,
    google: ["Cinzel:wght@400..700", "Spectral:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500", MONO_GOOGLE],
    headingWeight: 500,
    tracking: 0.01,
    scale: 0.84,
    leading: 1.14,
  },
  drafting: {
    id: "drafting",
    name: "Drafting",
    look: "Chakra Petch, squared lettering",
    heading: `"Chakra Petch", ${SANS}`,
    body: `"IBM Plex Sans", ${SANS}`,
    mono: `"IBM Plex Mono", ${MONO}`,
    google: ["Chakra+Petch:wght@400;500;600;700", "IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;1,400", "IBM+Plex+Mono:wght@400;500;600"],
    headingWeight: 600,
    tracking: -0.02,
  },
  cosmic: {
    id: "cosmic",
    name: "Cosmic",
    look: "Sora Light, weightless geometric sans",
    heading: `"Sora", ${SANS}`,
    body: `"Manrope", ${SANS}`,
    mono: MONO,
    google: ["Sora:wght@200..600", "Manrope:wght@400..700", MONO_GOOGLE],
    headingWeight: 300,
    tracking: -0.04,
    leading: 1.08,
  },
  serene: {
    id: "serene",
    name: "Serene",
    look: "Marcellus, calm flared serif",
    heading: `"Marcellus", ${SERIF}`,
    body: `"Jost", ${SANS}`,
    mono: MONO,
    google: ["Marcellus", "Jost:ital,wght@0,400;0,500;0,600;1,400", MONO_GOOGLE],
    headingWeight: 400,
    tracking: -0.01,
    scale: 0.82,
    leading: 1.14,
  },
  industrial: {
    id: "industrial",
    name: "Industrial",
    look: "Barlow Condensed, sturdy capitals",
    heading: `"Barlow Condensed", ${SANS}`,
    body: `"Barlow", ${SANS}`,
    mono: MONO,
    google: ["Barlow+Condensed:wght@500;600;700;800", "Barlow:ital,wght@0,400;0,500;0,600;0,700;1,400", MONO_GOOGLE],
    headingWeight: 800,
    tracking: -0.005,
    scale: 1.2,
    leading: 0.92,
    caps: true,
  },
  airy: {
    id: "airy",
    name: "Airy",
    look: "Outfit Light, clear and open",
    heading: `"Outfit", ${SANS}`,
    body: `"Figtree", ${SANS}`,
    mono: MONO,
    google: ["Outfit:wght@200..600", "Figtree:ital,wght@0,400..700;1,400..700", MONO_GOOGLE],
    headingWeight: 350,
    tracking: -0.03,
    leading: 1.08,
  },
  opera: {
    id: "opera",
    name: "Opera",
    look: "Bodoni Moda, glamorous contrast",
    heading: `"Bodoni Moda", ${SERIF}`,
    body: `"Source Sans 3", ${SANS}`,
    mono: MONO,
    google: ["Bodoni+Moda:ital,opsz,wght@0,6..96,400..800;1,6..96,400..800", "Source+Sans+3:ital,wght@0,400..700;1,400..700", MONO_GOOGLE],
    headingWeight: 500,
    tracking: -0.015,
    leading: 1.06,
    opticalSize: 18,
  },
  woodtype: {
    id: "woodtype",
    name: "Wood type",
    look: "Alfa Slab One, chunky slab serif",
    heading: `"Alfa Slab One", ${SERIF}`,
    body: `"Zilla Slab", ${SERIF}`,
    mono: MONO,
    google: ["Alfa+Slab+One", "Zilla+Slab:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500", MONO_GOOGLE],
    headingWeight: 400,
    tracking: 0,
    scale: 0.88,
    leading: 1.08,
    bodyScale: 1.08,
  },
  phosphor: {
    id: "phosphor",
    name: "Phosphor",
    look: "VT323, screen characters",
    heading: `"VT323", ${MONO}`,
    body: `"JetBrains Mono", ${MONO}`,
    mono: MONO,
    google: ["VT323", "JetBrains+Mono:ital,wght@0,400..700;1,400..700"],
    headingWeight: 400,
    tracking: -0.01,
    scale: 1.28,
    leading: 0.9,
    bodyScale: 0.9,
  },
}

export const fontPairingList = Object.values(fontPairings)

export function googleFontsUrl(pairing: FontPairing): string {
  return `https://fonts.googleapis.com/css2?${pairing.google.map((family) => `family=${family}`).join("&")}&display=swap`
}

/**
 * What the classifier reads when choosing a theme: its name, look and feel, and
 * nothing else. The name is there because a classifier may show its model the
 * options without their ids. Kept terse on purpose — classifier latency grows
 * with every character here, across every theme.
 */
export function describeTheme(theme: Theme): string {
  return `${theme.name}: ${theme.description}`
}

const plainName = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "")

/** The theme meant by some text: its id (`midnight`) or the name readers know it by (`Night Sky`, `night-sky`). */
export function findTheme(text: string): PaletteId | null {
  const wanted = plainName(text)
  return themeList.find((theme) => theme.id === wanted || plainName(theme.name) === wanted)?.id ?? null
}

/** The complete default choice a theme stands for. */
export function themeChoice(id: PaletteId): ThemeChoice {
  const theme = themes[id]
  return { palette: id, fonts: theme.fonts, formality: theme.formality }
}

/**
 * The theme whose vocabulary stands out in the text, or `null` when none does.
 * This is evidence from the words themselves, independent of any classifier.
 */
export function matchTheme(text: string, stats: { codeBlocks: number; tables: number }): PaletteId | null {
  const words = Math.max(200, text.split(/\s+/).length)
  let best: PaletteId | null = null
  let bestScore = 0.6
  for (const theme of themeList) {
    let score = ((text.match(theme.keywords) ?? []).length / words) * 100
    // Code and tables hint at a genre, but only words can confirm it.
    if (theme.id === "plain") score += Math.min(3, stats.codeBlocks * 0.75)
    if (theme.id === "ocean" && score > 0) score += Math.min(0.6, stats.tables * 0.15)
    if (score > bestScore) [best, bestScore] = [theme.id, score]
  }
  return best
}

/**
 * Picks a theme from the words in the document — the fallback when no classifier
 * is configured, and what the loader is drawn in while the classifier decides.
 */
export function guessTheme(text: string, stats: { codeBlocks: number; tables: number }): ThemeChoice {
  return themeChoice(matchTheme(text, stats) ?? "paper")
}

/** Whether a theme is drawn as a light or a dark page: a night theme is dark whatever the reader's setting. */
export function schemeOf(id: PaletteId, appearance: Appearance): Appearance {
  return themes[id].night ? "dark" : appearance
}

/** What charts are drawn on under a theme. */
export function plotGround(id: PaletteId, appearance: Appearance): string {
  const { form, [appearance]: tokens } = themes[id]
  return form.plot === "card" ? tokens.surface : tokens.bg
}

/** A theme's form as the data attributes `looks.css` goes by. */
export function formAttributes(id: PaletteId): Record<`data-${string}`, string | undefined> {
  const { form } = themes[id]
  return {
    "data-ground": form.ground,
    "data-align": form.align,
    "data-column": form.column,
    "data-headings": form.headings,
    "data-cards": form.cards,
    "data-quote": form.quote,
    "data-table": form.table,
    "data-marker": form.marker,
    "data-pace": form.pace,
    "data-plot": form.plot,
    "data-initial": form.initial ? "" : undefined,
  }
}

/**
 * CSS custom properties for a theme. They use shadcn's token names, so every
 * shadcn component inside the scope picks the theme up without changes.
 */
export function themeVars(choice: ThemeChoice, appearance: Appearance): CSSProperties {
  const tokens = themes[choice.palette][appearance]
  const fonts = fontPairings[choice.fonts]
  const scheme = schemeOf(choice.palette, appearance)
  const radius = 0.25 + (1 - choice.formality) * 0.75
  const soft = `color-mix(in oklab, ${tokens.accent} 12%, ${tokens.bg})`
  const vars: Record<string, string> = {
    "--background": tokens.bg,
    "--foreground": tokens.fg,
    "--card": tokens.surface,
    "--card-foreground": tokens.fg,
    "--popover": scheme === "dark" ? tokens.surface : tokens.bg,
    "--popover-foreground": tokens.fg,
    "--primary": tokens.accent,
    "--primary-foreground": tokens.accentFg,
    "--secondary": tokens.surface,
    "--secondary-foreground": tokens.fg,
    "--muted": tokens.surface,
    "--muted-foreground": tokens.muted,
    "--accent": soft,
    "--accent-foreground": tokens.fg,
    "--border": tokens.border,
    "--input": tokens.border,
    "--ring": tokens.accent,
    "--radius": `${radius.toFixed(3)}rem`,
    "--smd-soft": soft,
    "--smd-bg": tokens.bg,
    "--smd-fg": tokens.fg,
    "--smd-surface": tokens.surface,
    "--smd-accent": tokens.accent,
    "--smd-accent-fg": tokens.accentFg,
    ...(tokens.highlight ? { "--smd-highlight": tokens.highlight.bg, "--smd-highlight-fg": tokens.highlight.fg } : {}),
    "--smd-cover": tokens.cover?.bg ?? tokens.accent,
    "--smd-cover-fg": tokens.cover?.fg ?? tokens.accentFg,
    // The other mode's accent is the one made to be read on this mode's text colour — which is what an `ink` cover is set on.
    "--smd-hero-accent": themes[choice.palette][appearance === "dark" ? "light" : "dark"].accent,
    "--smd-font-heading": fonts.heading,
    "--smd-font-body": fonts.body,
    "--smd-font-mono": fonts.mono,
    "--smd-heading-weight": String(fonts.headingWeight),
    "--smd-tracking": `${fonts.tracking}em`,
    "--smd-scale": String(fonts.scale ?? 1),
    "--smd-leading": String(fonts.leading ?? 1.02),
    "--smd-caps": fonts.caps ? "uppercase" : "none",
    "--smd-body-scale": String(fonts.bodyScale ?? 1),
    // A quotation is set lighter than a heading, never heavier.
    "--smd-quote-weight": String(Math.min(500, fonts.headingWeight)),
    ...(fonts.opticalSize ? { "--smd-variation": `"opsz" ${fonts.opticalSize}` } : {}),
    colorScheme: scheme,
  }
  return vars as CSSProperties
}
