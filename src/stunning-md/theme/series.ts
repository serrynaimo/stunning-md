import type { Appearance, PaletteId } from "../types"

/**
 * The colours each theme's charts are drawn in: its accent, then colours that
 * belong to the same picture, in the order a chart uses them. Chosen by eye, then
 * moved as little as it took to keep neighbours apart — also for readers with
 * red-green colour-vision deficiency — and every one clear of what it is drawn
 * on. The rules are in `color.ts`, and a unit test holds every palette to them.
 */
export const chartSeries: Record<PaletteId, Record<Appearance, string[]>> = {
  // ink-bottle blue, ochre, plum
  paper: {
    light: ["#a4411a", "#356180", "#bb7e1c", "#72344b", "#668041", "#bc6b85", "#532d0f", "#418d8d"],
    dark: ["#ee9f6f", "#6895b6", "#a66078", "#799652", "#76c4c0", "#c69421", "#d67e9a", "#875d3f"],
  },
  // drawn in ink alone; for what has to have colour, the everyday set
  ink: {
    light: ["#0961c3", "#d37e00", "#189979", "#8b5aea", "#d34261", "#3a9ad1", "#957d05", "#ae4dae"],
    dark: ["#6aaefd", "#f39728", "#43be9a", "#9d7aef", "#f36980", "#8ad1ff", "#a69524", "#d877d7"],
  },
  // amber, sea, brick
  ocean: {
    light: ["#0b56a9", "#c98500", "#31a0b6", "#ae4b1d", "#19755d", "#685eb8", "#927811", "#5181bc"],
    dark: ["#6ab6fc", "#eeaa38", "#9383e2", "#d36f47", "#58b18a", "#66dbea", "#3c7dd4", "#b39c38"],
  },
  // lichen, lake, fern, bark
  forest: {
    light: ["#1d6333", "#a37d0d", "#388191", "#618f28", "#693a1a", "#c46c51", "#8c3f54", "#647621"],
    dark: ["#90dd9d", "#e2aa2e", "#b37c59", "#5cabb7", "#82a834", "#b25f7b", "#fb8c6c", "#718e3a"],
  },
  // low sun, dusk plum, pink cloud
  sunset: {
    light: ["#a8310e", "#ad7800", "#742652", "#d15c6d", "#4e498e", "#3e8c93", "#9f3b6a", "#7b6f00"],
    dark: ["#ff9d66", "#ae5685", "#ff6f90", "#7a77c4", "#59acb3", "#da8700", "#f0c75f", "#ce70a0"],
  },
  // lime, magenta, cyan
  violet: {
    light: ["#5828de", "#75a200", "#c519a2", "#019ed1", "#f26a45", "#907bf1", "#0d9979", "#b0205f"],
    dark: ["#b39dff", "#97c73e", "#e472c4", "#6bd0ff", "#ff9b76", "#8d7de3", "#3ebf9c", "#d45181"],
  },
  // the everyday set
  plain: {
    light: ["#0961c3", "#d37e00", "#189979", "#8b5aea", "#d34261", "#3a9ad1", "#957d05", "#ae4dae"],
    dark: ["#6aaefd", "#f39728", "#43be9a", "#9d7aef", "#f36980", "#8ad1ff", "#a69524", "#d877d7"],
  },
  // lamp amber, steel blue, alarm red
  terminal: {
    light: ["#096661", "#b27c00", "#4972ad", "#b94832", "#00978f", "#644f8a", "#689245", "#9c4f7a"],
    dark: ["#47dec4", "#efab22", "#6187c0", "#ef7259", "#40ac9e", "#b99bde", "#b56290", "#a5c258"],
  },
  // gold, burgundy, seal blue
  chambers: {
    light: ["#1d3667", "#ae8525", "#7a2438", "#6d8dbe", "#4f7a4a", "#4b4b8b", "#9a5d1f", "#846997"],
    dark: ["#d5b56b", "#81a1e2", "#be5868", "#75ac80", "#d7883a", "#8979bf", "#78c9c9", "#be8ca6"],
  },
  // gilt, ink blue, moss
  academia: {
    light: ["#791c21", "#a47519", "#3d6488", "#5e6115", "#4f3764", "#ac5344", "#448880", "#8d5e17"],
    dark: ["#f09a94", "#7e9fcb", "#e5b740", "#c06d44", "#8eae65", "#9f7aaf", "#85cfbe", "#b5986b"],
  },
  // marker yellow, cyan, correction red
  blueprint: {
    light: ["#0f3ebe", "#b78800", "#2a9bd4", "#d24a40", "#695ecf", "#1c8e79", "#9f6115", "#898ac4"],
    dark: ["#9dbdff", "#facb44", "#fe8977", "#a688e9", "#5ac294", "#6fe4fe", "#5b80e3", "#ce944f"],
  },
  // nebula pink, violet, starlight
  midnight: {
    light: ["#73e3fe", "#ff73d9", "#8a77f9", "#fec75f", "#46c9a9", "#ff8a70", "#66a1ff", "#bae184"],
    dark: ["#5ee6ff", "#ff73d9", "#8a77f9", "#fec75f", "#46c9a9", "#ff8a70", "#66a1ff", "#bae184"],
  },
  // dusty rose, mauve, gilt
  rose: {
    light: ["#971a40", "#b96e7e", "#7b4a87", "#a47c1d", "#4c2c5c", "#b15224", "#b94b93", "#657a4d"],
    dark: ["#ff9bb8", "#d4a147", "#b27cc0", "#d26744", "#7f5b91", "#d38b8d", "#b4c691", "#e564a1"],
  },
  // clay, slate blue, heather
  sand: {
    light: ["#4a561e", "#ab6736", "#57799e", "#70435c", "#5c824e", "#263b60", "#266d69", "#8a7505"],
    dark: ["#c2d083", "#d88d59", "#7faccf", "#a1718a", "#a1b37b", "#617fa7", "#ad9200", "#599d98"],
  },
  // sky, bubblegum, grass, grape
  citrus: {
    light: ["#aa3a04", "#289adb", "#e0508a", "#54a320", "#7954cf", "#df7500", "#219b95", "#a77400"],
    dark: ["#f9cc36", "#70c8ff", "#ee802c", "#ff7eb2", "#85c54f", "#b196ff", "#daa700", "#56d6c6"],
  },
  // navy, ochre, press blue
  crimson: {
    light: ["#ae0818", "#2c4c7a", "#c57f1a", "#6691b7", "#721734", "#4a8877", "#c65844", "#6061a1"],
    dark: ["#fe6a72", "#5e83b7", "#e99d3b", "#87b5de", "#bd576f", "#6aac9e", "#9990e4", "#ffa195"],
  },
  // steel blue, machine green, hazard yellow
  slate: {
    light: ["#853100", "#366685", "#439165", "#b27400", "#678bb1", "#965449", "#474671", "#9a5d00"],
    dark: ["#ff954f", "#679bbe", "#f1c830", "#78b788", "#bd7563", "#88bcdb", "#7373a2", "#cd8f37"],
  },
  // coral, deep water, seaweed
  lagoon: {
    light: ["#07646d", "#d46752", "#4181ca", "#009a79", "#a58304", "#c6679c", "#214680", "#607e08"],
    dark: ["#61dce7", "#fa8c77", "#5ca0f0", "#e4b74c", "#52b891", "#fe90c3", "#547dc0", "#9cb240"],
  },
  // gold, rose, midnight blue
  plum: {
    light: ["#6d1c5f", "#a77300", "#c85585", "#4c4796", "#8671b6", "#98283f", "#3d8289", "#b0513a"],
    dark: ["#f4aedd", "#deab41", "#db75ae", "#7875ce", "#cf7b53", "#b29ce8", "#589ca3", "#cc5465"],
  },
  // hot red, cyan, magenta
  poster: {
    light: ["#1b40ff", "#ff4d2e", "#009dd6", "#d70c88", "#27a55f", "#7b30e1", "#0063a8", "#b57a00"],
    dark: ["#cbe000", "#416dff", "#fc4c37", "#22c4ff", "#fd4daf", "#2bce88", "#ffa025", "#a579ff"],
  },
  // caramel, olive, enamel
  espresso: {
    light: ["#79350b", "#c5770b", "#6e671e", "#4c918f", "#b54a45", "#5a2f46", "#426387", "#95744a"],
    dark: ["#ebaa65", "#87863c", "#71b5ae", "#ea756d", "#99687f", "#cb882f", "#668aaf", "#c39f72"],
  },
  // amber, cyan, red: what a terminal has
  console: {
    light: ["#5af05a", "#e89f00", "#41d1c9", "#ff6c57", "#d07ae0", "#b4cc22", "#61a9ff", "#d5d78d"],
    dark: ["#5af05a", "#e89f00", "#41d1c9", "#ff6c57", "#d07ae0", "#b4cc22", "#61a9ff", "#d5d78d"],
  },
}
