# stunning-md

Markdown in. A beautifully designed website out.

[![A markdown file about a coffee roastery, rendered by stunning-md: a full-width photograph behind the title, and the contents pinned on the right](docs/roastery.jpg)](https://serrynaimo.github.io/stunning-md/?sample=roastery)

*[This markdown file](public/samples/roastery.md), rendered. [Open it live.](https://serrynaimo.github.io/stunning-md/?sample=roastery)*

`stunning-md` is a React component. Give it a markdown string and it lays the document out section by section — from its structure, the size of its images and the shape of its tables — then themes it to suit what it says. A small classifier model can be consulted for the judgement calls structure cannot settle; without one, rules decide everything.

The markdown can be a file, or a model's answer [as it streams in](#streaming-a-models-answer) — and with a chat model attached, the page itself [takes requests](#adding-chat-optional) and lays each answer out as it is written.

**[Try the live demo](https://serrynaimo.github.io/stunning-md/)** with your own file or one of the samples.

## Install

```bash
npm i stunning-md
```

It needs React 19 or newer. It does not need Tailwind, shadcn/ui or any other setup in your app: the package ships its own stylesheet.

## Use it

Import the two stylesheets once, at the root of your app:

```tsx
// app/layout.tsx
import "stunning-md/styles.css"
import "katex/dist/katex.min.css" // maths; installed with stunning-md
```

Then render a document:

```tsx
// app/page.tsx — a Next.js server component
import { readFile } from "node:fs/promises"
import { StunningMarkdown } from "stunning-md"

export default async function Page() {
  const markdown = await readFile("content/report.md", "utf8")
  return <StunningMarkdown markdown={markdown} />
}
```

That is the whole integration. The component is a client component (the package marks it so), so it can be rendered straight from a server component as above, or from any client component in a Vite or other React app.

It is meant to be the page: it brings its own top bar, hero and full-width sections, so give it the full width of the window rather than a narrow column.

### Images with relative paths

URLs in the markdown are used as written. If your documents refer to images by relative path, map them to something the browser can load:

```tsx
"use client"
import { StunningMarkdown } from "stunning-md"

const resolveUrl = (url: string) => (/^(https?:|data:|blob:|\/)/.test(url) ? url : `/content/${url}`)

export function Document({ markdown }: { markdown: string }) {
  return <StunningMarkdown markdown={markdown} resolveUrl={resolveUrl} />
}
```

Functions cannot cross from a server component to a client one, so props such as `resolveUrl`, `classifier` and `onPlan` are passed from a small client component like this. Define them outside the component (or memoise them) so they keep the same identity between renders.

### Adding a classifier (optional)

A [jev-compatible](https://huggingface.co/AnkitAI/TinyJev-4B) classifier lets a model choose the theme, decide whether a table's numbers are worth charting, and judge whether a leading image should be the hero. The API key must stay on your server, so the browser talks to a route of yours that adds it:

```ts
// app/api/classify/route.ts
import { createClassifierHandler } from "stunning-md/server"

export const POST = createClassifierHandler({
  url: process.env.STUNNING_MD_CLASSIFIER_URL,
  apiKey: process.env.STUNNING_MD_CLASSIFIER_KEY,
})
```

```tsx
// app/document.tsx
"use client"
import { StunningMarkdown, createClassifier } from "stunning-md"

const classifier = createClassifier({ endpoint: "/api/classify" })

export function Document({ markdown }: { markdown: string }) {
  return <StunningMarkdown markdown={markdown} classifier={classifier} />
}
```

Any endpoint that accepts `{ state, questions }` with `choice`, `noul` and `score` question types and returns `{ answers }` will work, and `classifier` can be any function of the `Classify` type if you would rather call something else.

What is sent: the title, section headings and the first 400 characters of prose; up to eight tables (header and first twelve rows each); and the leading image's alt text, file name and dimensions. The full document is never sent. With chat (below), the reader's message and single paragraphs of the model's reply are sent as well — up to a few hundred characters each — to tell conversation from content.

### Streaming a model's answer

In an AI interface the markdown arrives a little at a time. Pass what you have so far on every update and say that more is coming:

```tsx
"use client"
import { StunningMarkdown } from "stunning-md"

export function Answer({ text, done }: { text: string; done: boolean }) {
  return <StunningMarkdown markdown={text} streaming={!done} classifier={classifier} />
}
```

`text` is whatever your stream has produced so far — from the AI SDK's `useChat`, a `fetch` reader, anything. While `streaming` is set:

- the page is laid out as the text arrives, **a section at a time**: a section appears when the next one starts, so its layout is decided once and never shifts under the reader. The opening — title and first paragraphs — appears block by block;
- nothing half-written is shown: not the line in progress, not an open code fence or table, not unfinished frontmatter. A line under the page says which section is being written;
- the theme is chosen **once**, from the first few hundred characters, and kept. That is less to go on than a whole document, so the choice can differ from the one the finished file would get — set `theme` (or `theme:` in frontmatter) if the look should be fixed;
- there is no full-page loader, and updates do not reset the page. A text that starts over — a new answer in the same component — does.

When `streaming` goes back to `false`, the rest of the text is laid out and the page is final.

To do the same outside the component, `settledMarkdown(text)` returns the part of a growing text that is ready, and the heading being written. If your model wraps its answer in remarks ("Sure, here is…"), `sortReply` separates those from the content as it streams — that is what the chat below is built on.

It helps to tell the model what it is writing for. `CHAT_INSTRUCTIONS` is a short system prompt that does: whatever informs is content for a page, so give it a title and sections; write long-form where the subject allows it, and answer a simple question in a paragraph or two; prefer tables to prose for figures and `###` blurbs — which become cards — to runs of bullets; write data as a plain markdown table rather than describing or drawing a chart, since the page draws charts itself; add pictures only from image URLs it has looked up; and keep remarks to the reader apart from the content.

### Adding chat (optional)

Give the component a chat function and the page takes requests. A floating input at the bottom sends them to any OpenAI-compatible chat model; each answer is laid out below as its own designed section of the page, in a theme chosen for it, while the conversation itself lives in the sidebar.

```ts
// app/api/chat/route.ts
import { createChatHandler } from "stunning-md/server"

export const POST = createChatHandler({
  url: process.env.STUNNING_MD_CHAT_URL, // …/v1, or the full …/chat/completions address
  model: process.env.STUNNING_MD_CHAT_MODEL,
  apiKey: process.env.STUNNING_MD_CHAT_KEY, // optional — a local model needs none
})
```

```tsx
"use client"
import { StunningMarkdown, createChat, createClassifier } from "stunning-md"

const chat = createChat({ endpoint: "/api/chat" })
const classifier = createClassifier({ endpoint: "/api/classify" })

export function Document({ markdown }: { markdown: string }) {
  return <StunningMarkdown markdown={markdown} chat={chat} classifier={classifier} />
}
```

`markdown` may be an empty string: the page then starts blank and fills as you ask.

A model's reply is sorted as it streams, block by block, into two kinds of text:

- **Content** — the thing that was asked for — is rendered on the page by the usual rules. It appears a section at a time, as each section is completed, so a section's layout is decided once and does not shift. Turns are set apart by a band of bare page, black or white with the mode.
- **Commentary** — the model talking about its answer ("Sure, here is…", "Let me know if…") — is shown briefly above the input, then fades. It stays in the sidebar, where the whole conversation is kept in order: your messages, the model's remarks, and, in place of each answer, a short list of the headings it put on the page, which jump to them.

Not every message asks for a page. Before the reply arrives, the message itself is judged (`wantsContent`): a greeting, thanks or small talk gets its reply in the conversation and the page makes no room for it — unless the reply turns out to carry content after all. The classifier is asked this; without one, only messages that are plainly small talk count.

Likewise, a reply that is not an answer — the model does not know, cannot help, or asks a question back — puts nothing on the page: all of it is commentary, the place made for the turn is taken away again, and the reader is returned to where they were. The classifier is asked this of a reply's first paragraph, with the request beside it; without a classifier, the paragraph's opening words decide.

The conversation sits beside the page on a wide screen and in a sheet on a narrower one. It stays shut until the first reply starts to arrive, then opens by itself where there is room for it; after that the reader's own choice stands — except that a reply with no place on the page, such as the answer to small talk, opens it again, since the conversation is the only place to read it. The input is centred on the whole window and floats above the conversation, sheet included, so you can keep writing with the conversation in view — and while it is in view, remarks are not shown a second time above the input.

Each answer chooses its theme once, from its opening and the request, and keeps it; a new answer starts with a full window to itself, so it can be brought to the top before it is written. Until that choice is made the page keeps the chat's own plain, neutral look — the one its sidebar and input wear whatever the turns are wearing. While nothing has come back yet, the new turn shows the request itself beside a spinner; it fades as the answer starts, and the spinner stays until the turn is done. On a page with nothing on it yet, the request is shown this way at once, whatever kind of message it turns out to be.

Headings, lists, tables, code and images are always content. So is a link to an image file on a line of its own. A plain paragraph is judged by where it sits and how it reads: remarks come at the start or the end of a reply and usually announce themselves. The classifier is asked about the unclear ones — on its own it is not a reliable judge of this, so it never overrules both position and wording. Without a classifier, the first paragraph of a reply is taken as commentary, and so is the last.

An agent that looks things up before it answers says so on the way ("Let me check the forecast"). If yours reports which text that was, your `chat` function can pass it on: `yield ASIDE` after such a remark, and it goes to the conversation without anything being asked, while the answer — and the theme chosen from its opening — starts with what comes next. A text with headings in it stays on the page all the same.

The open document and the conversation so far are sent to the chat model with each request, after `CHAT_INSTRUCTIONS` as the system prompt. `chatInstructions` adds to that prompt — who the page is for, a house style, what the model may look up: `<StunningMarkdown chat={chat} chatInstructions="Write for a board of directors. Amounts in euros." />`. `chatSystemPrompt(document, instructions)` builds the same system message for a chat of your own.

### Props

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `markdown` | `string` | — | The document. |
| `streaming` | `boolean` | `false` | The text is still being written; lay it out as it grows. |
| `classifier` | `Classify` | — | Answers judgement calls; omit for rules only. |
| `chat` | `Chat` | — | Lets the reader ask for content; answers are laid out on the page. |
| `chatInstructions` | `string` | — | Added to `CHAT_INSTRUCTIONS` in the chat's system prompt. |
| `chatRequest` | `string` | — | Sent to the chat once, as soon as the page is open, as if the reader had typed it. |
| `chatRemark` | `string` | — | Shown in the conversation once, as soon as the page is open, as if the chat had said it. |
| `theme` | `Partial<ThemeChoice>` | — | Fix `palette`, `fonts` or `formality` (corner style). |
| `autoTheme` | `boolean` | `true` | Choose a theme to suit each document and answer. `false` stays on one theme. |
| `appearance` | `"auto" \| "light" \| "dark"` | `"auto"` | `auto` follows the system setting. |
| `resolveUrl` | `(url: string) => string` | identity | Map URLs in the markdown to loadable ones. |
| `controls` | `boolean` | `true` | Show the view switch and the theme, layout and chart pickers. |
| `editable` | `boolean` | `false` | Let the reader edit the text in the markdown view. |
| `onMarkdownChange` | `(markdown: string) => void` | — | Called when the reader's edits are applied. |
| `chatAccessory` | `ReactNode` | — | A button or link of your own, shown as a round button left of the chat input. |
| `themeColor` | `boolean` | `false` | Give the browser's bars and the document's background the page's colour. |
| `loadFonts` | `boolean` | `true` | Load the theme's typefaces from Google Fonts. |
| `settleMs` | `number` | `2500` | Longest wait for an image to report its size. |
| `maxWaitMs` | `number` | `8000` | Longest the loader waits for the classifier and fonts. |
| `className` | `string` | — | Added to the root element. |
| `onPlan` | `(plan, theme) => void` | — | Inspect the decisions that were made. |

A theme can also be set per document, in frontmatter: `theme: midnight`.

### On a phone

The page keeps clear of a phone's status bar and home indicator by itself: where it runs under them — your viewport has `viewport-fit=cover`, or the site is installed to the home screen — its top bar grows by the inset above it and the chat input sits above the one below. Nothing is needed for this, and nothing changes where the browser keeps its own bars there.

`themeColor` goes one step further and gives the browser's own surfaces the colour of the page: it keeps a `<meta name="theme-color">` and the background of `<html>` and `<body>` on the current theme's background, so the status bar, the toolbar and the space past the ends of the page match it as the theme changes. It is off by default because it reaches outside the component; turn it on when the component is the whole page.

To keep your own look throughout, switch the choosing off: `<StunningMarkdown markdown={text} autoTheme={false} theme={{ palette: "ocean" }} />` wears that one theme for the document and for everything a chat or a stream adds to it, and asks the classifier nothing about themes. Without a `palette` it stays on `paper`. Readers have the same switch — "Match the content", at the top of the theme menu: with it off, the theme they are looking at stays, and any theme they pick applies to the whole page.

### Entry points

| Import | Contents | Runs |
| --- | --- | --- |
| `stunning-md` | `StunningMarkdown`, `createClassifier`, `createChat`, themes, and everything in `core` | In the browser |
| `stunning-md/core` | `parseMarkdown`, `planDocument`, table inference, `judgeDocument`, `settledMarkdown`, `sortReply`, `wantsContent`, `CHAT_INSTRUCTIONS`, `chatSystemPrompt`, theme data | Anywhere — no React |
| `stunning-md/server` | `createClassifierHandler`, `createChatHandler` | On the server |
| `stunning-md/styles.css` | All styles for the component | — |

The analysis is plain TypeScript and useful on its own:

```ts
import { parseMarkdown, planDocument } from "stunning-md/core"

const plan = planDocument({ ...parseMarkdown(source), images: { "cover.jpg": { width: 2400, height: 1350 } } })
plan.sections.map((s) => [s.titleText, s.layout, s.reason])
```

## What it does

| Content | Becomes |
| --- | --- |
| Leading `# Title`, short opening paragraphs | Hero with title and lead — on the page, or as a cover in the theme's colour |
| Leading image, ≥ 1200 px wide and landscape, or ≥ 1600 × 900 px in any shape | Full-bleed banner behind the title |
| Leading image that is small, square or an SVG | Logo above a centred title |
| Badge images (shields.io and similar) | A badge row in the hero |
| Section with very few words | "Statement": large, centred, extra room |
| Section with one image and some text | Side-by-side split, alternating sides |
| Section with one very large image and little text | Full-screen image with text over it |
| Section whose sub-headings are each a short blurb | Card grid |
| Three or more images in a row | Slideshow with captions and a lightbox |
| Short list (≤ 8 brief items) | Large type with drawn numerals or bullets |
| Long list | Ordinary body-text list |
| Short blockquote | Pull quote, with `— attribution` split out |
| `> [!NOTE]` and friends | Callouts |
| Table: periods × measures | Line, area or bar chart |
| Table: categories × one measure | Bar chart, donut (parts of a whole) or stat tiles |
| Table: categories with long names × one measure | Ranked bars, each name on its own line above its bar |
| Table: dates × descriptions — or descriptions beside a column of years in order | Timeline |
| Table: short key–value pairs | Fact sheet |
| Any other table | A table, with horizontal scroll on small screens |
| Three or more titled sections | Sticky bar with reading progress and a contents list — pinned beside the page when it is at least 1400 px wide, in a slide-over menu otherwise |

Every chart keeps its data one click away: a small button opens the underlying table in a popover, and tables can be copied as tab-separated text for pasting into a spreadsheet.

A link to an image file on a line of its own is shown as the picture, whether it is written as the bare address or as `[what it shows](photo.jpg)`; if the file cannot be loaded, it is a link again. In a sentence, a list or a table it stays a link.

The rest of markdown works as you would expect: GFM tables, task lists, strikethrough, autolinks and footnotes; fenced code with syntax highlighting and a copy button; `$inline$` and `$$block$$` maths; YAML frontmatter (`title`, `description`, `image`, `theme`, `author`, `date`, `category`). Raw HTML is never injected — images, links, line breaks and text are recovered from it and the rest is dropped.

A hero is only built when there is something to build it from: a title, or a leading image large or logo-like enough to carry one. A document that opens with plain paragraphs simply starts with its text.

Readers stay in control. A three-position switch in the top bar moves between the markdown text, a plain conventional rendering, and the designed page; with `editable`, the text can be changed there and is laid out afresh on switching back. A theme picker — arranged by mood, each theme with its feeling beside its name, and a switch for whether themes should match the content at all — and a light/dark switch sit beside it, each section has a `⋯` menu offering only the layouts its content can fill, and each chart can be switched between the forms its data supports. `controls={false}` hides all of these.

## How decisions are made

1. **Parse** — markdown to an mdast tree (`parseMarkdown`).
2. **Measure** — each image is loaded in the browser to learn its natural size. An image that cannot be measured is never promoted to a hero or full-screen layout.
3. **Plan** — `planDocument` turns tree + image sizes into a `DocumentPlan`. It is a pure function: the same input always gives the same plan, and every section records the `reason` for its layout.
4. **Judge** *(optional)* — `judgeDocument` asks the classifier a handful of questions and each answer is fed back into the plan as it lands:
   - which theme suits the content — each option tells the classifier how the theme looks and feels, and it picks the one with the mood of the page;
   - whether a table's numbers are measurements to compare or reference values to look up;
   - whether rows are parts of a whole (donut) or independent (bar);
   - whether the leading image is fit to be the hero.

With a classifier, themes go by mood rather than by subject: a page on mulled wine can be `rose` and one on smoked brisket `espresso`, though both are recipes. Without a classifier, or when no theme stands out, the theme is chosen from the keywords in the text, which can only tell its subject.

While this happens the page shows a loader, with the document already laid out beneath it. Questions are asked top-down and all at once — nothing waits for scrolling. The loader lifts as soon as the theme and its fonts are in and no unanswered question concerns a block in the first two screens, so what the reader sees does not move; answers for tables further down are applied as they arrive. `maxWaitMs` caps the wait.

Chart forms follow a few fixed rules: one unit per axis (columns with different units or very different scales get separate charts), summary rows such as "Total" are left out of the plot, time runs left to right, and a handful of headline figures become stat tiles rather than a chart.

## Themes

There are 21 themes, each a complete look. The name is what readers pick it by; the id is what goes into `theme.palette`. Frontmatter takes either: `theme: midnight` or `theme: Night Sky`.

| Mood | Themes |
| --- | --- |
| Calm | **Stark** `ink` · **Woodland** `forest` · **Quiet Stone** `sand` · **Lagoon** `lagoon` |
| Warm | **Old Letters** `paper` · **Golden Hour** `sunset` · **Candlelight** `rose` · **Dark Roast** `espresso` |
| Crisp | **Boardroom** `ocean` · **Control Room** `terminal` · **Blueprint** `blueprint` · **Heavy Duty** `slate` |
| Grand | **Ceremony** `chambers` · **Old Library** `academia` · **Velvet** `plum` |
| Bold | **Ultraviolet** `violet` · **Confetti** `citrus` · **Front Page** `crimson` · **Billboard** `poster` |
| After dark | **Night Sky** `midnight` · **Hacker** `console` |

Two themes never share a page with the colours changed. Beside its light and dark colours and a typeface pairing of its own, each has a `form`: what the page is made of (paper, graph paper, a starry sky), what is drawn on its cover (hills, a velvet curtain, a front page), how headings, cards, quotations, tables and list markers are treated, whether text runs in one narrow column or beside its headings, and how much air there is between sections. Each value names a block of rules in `looks.css`, written against the theme's variables, so a new theme can reuse any of them. What is drawn stays plain — a few large shapes, light, a texture — so that the words are what is looked at.

Titles are as large as their length allows: a few words are set big, and a long title gets smaller until it fills two to four lines of its column, with its longest word always on one line.

A hero led by its text takes its colours one of three ways, set as `hero`: `wash` (the page's own), `block` (the accent, or a `cover` colour kept for it) or `ink` (the theme's darkest tone, the page's colours reversed). A hero with a photograph or a logo keeps the page as it is.

The two after-dark themes are `night` themes: a starlit sky or a phosphor screen only exists in the dark, so they are dark pages in light mode too, a shade lighter than at night. Every other theme follows the reader's setting.

About half the themes also carry a second colour (`highlight`): amber beside corporate blue, lime beside purple, coral beside teal. It runs through the page in small things, such as the marks over headings and the reading progress in the bar, and a quotation that is a section of its own is a band of it (in Lagoon and Night Sky, where that much of it would break the mood, a band of the cover's colours). Themes without one reverse into ink there instead.

Every theme has its own of the 27 typeface pairings, loaded from Google Fonts; `fonts` can be set to any of them.

Charts follow the theme too:

- **Colours** — each theme's series colours are grown from its accent. The accent leads; every further colour is the candidate that stays furthest from those before it, at the accent's own intensity, so a muted theme gets muted charts and a vivid one vivid charts. Every palette must keep neighbouring series apart for readers with red-green colour-vision deficiency as well as full colour vision, sit inside a legible lightness band, and hold 3:1 contrast against what the chart is drawn on — a unit test enforces this for all 21 themes in both modes.
- **Drawing style** — each theme names one of four chart styles: `linework` (monochrome ink with dashes and hatching, monospaced labels), `instrument` (rounded, saturated marks on a dotted grid), `soft` (gradients and depth) or `flat` (plain solid colour).

Themes are defined in `src/stunning-md/theme/themes.ts`, and fall into six moods, which is how the picker arranges them. A theme's `description` — its colours, its type and its mood in a few words — is, with the theme's name, all the classifier reads when choosing, so adding a theme means adding one entry there. Name no subjects, and prefer words for a place or a feeling: ones that describe plain writing, such as "precise" or "formal", draw in every matter-of-fact page. How often a theme is picked depends on the classifier as much as on the words, so try new wording on pages of your own. Keep it short — classifier latency grows with the total length of these strings.

Themes are applied as CSS variables scoped to the component, so the page around it is unaffected.

## The demo site

This repository is also the demo: a Next.js app that opens a markdown file — with its images, if you pick them together or choose the folder — and renders it.

```bash
git clone https://github.com/serrynaimo/stunning-md.git
cd stunning-md
npm install
cp .env.example .env.local   # optional: add a classifier address and key
npm run dev
```

Samples live in `public/samples/` and open directly with `?sample=annual-report`, `kyoto`, `readme`, `essay`, `after-dark` or `roastery`. Add `&stream` — `?sample=roastery&stream` — to have the sample played out a little at a time, as a model would write it, and see the `streaming` prop at work.

`?f=` opens the markdown it carries — the whole document, URL-encoded — and `?u=` the markdown file at an address, and `?q=` sends a request to the chat as soon as the page is open; given with either, the request is about that document. All three are taken out of the address once read, so a reload does not repeat them.

`?u=` reads a file on the same site, or on another one over https that lets other sites read its files (raw GitHub and Gist addresses do). The browser fetches it, not the server, and sends another site neither this site's cookies nor its address with the request. A web page, a file that is not text, or one over 1 MB is refused. Relative pictures and links in it point next to the file, and like any markdown it is only laid out, never run: HTML in it becomes plain text, pictures and links. When a document from `?f=` or `?u=` cannot be opened, the page opens without it and the chat says why, in plain words; a request that came with it is not sent.

To try the chat, add `STUNNING_MD_CHAT_URL` and `STUNNING_MD_CHAT_MODEL` (and `STUNNING_MD_CHAT_KEY` if the provider needs one) to `.env.local`. Without a model to hand, `node scripts/mock-chat.mjs` runs a stand-in that streams canned answers at `http://localhost:3490/v1/chat/completions`. With chat available, the landing page also offers to start from a blank page.

If the server has no classifier or chat model configured, the landing page offers a form for the visitor's own — an endpoint and key for the classifier; an address, model name and optional key for chat. Those are checked with one test question, kept only in that browser's `localStorage`, and sent straight from the browser to the endpoint — never through this site's server. The endpoint therefore has to allow cross-origin requests.

### Build settings

A few settings shape the demo at build time (`.env.local`, or the environment of the build):

| Setting | |
| --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | The sub-path the site is served from, e.g. `/stunning-md`. |
| `NEXT_PUBLIC_START=blank` | Open on a blank page to chat into, when the site has a chat model, where the landing page would be. The round button beside the input then starts a new blank page; `?open` in the address asks for the landing page. |
| `NEXT_PUBLIC_SITE_API=1` | For a static export copied to a host that answers `<base>/api/classify` and `<base>/api/chat` itself — a reverse proxy in front of a classifier and a chat model, say. A `GET` must answer `{"configured": true}` and a `POST` behave as the routes in `src/app/api` do; the page then uses them as it does on the server build, and no key is in the site. |
| `NEXT_PUBLIC_APP_NAME`, `NEXT_PUBLIC_APP_ICON` | A name, and the address of a square 512 px PNG, make the site installable to a phone's home screen under that name and icon. The icon has to be reachable without a login. |
| `APP_ICON_FILE` | The icon as a PNG file on the build machine (180 px is enough for a phone): it is written into the page and the manifest themselves, for a site where nothing is reachable without a login. The address, if given too, is then only the browser tab's icon. |

### Hosting it on GitHub Pages

```bash
npm run build:static                                        # served from a domain root
NEXT_PUBLIC_BASE_PATH=/stunning-md npm run build:static     # served from a sub-path
```

The result is in `out/`. `.github/workflows/pages.yml` does this on every push to `main` and deploys it — enable Pages with "GitHub Actions" as the source and it works as is. A static host cannot run the classifier proxy, so the static build leaves that route out and never contains a key; visitors who want classifier judgements paste their own.

## Development

```
src/stunning-md/          the library
  index.ts · core.ts · server.ts     the package's entry points
  parse.ts                markdown → mdast, HTML clean-up, frontmatter
  analyze/                layout planning, table inference, image probing
  classifier.ts           questions, client, applying answers
  chat.ts                 chat client, and sorting a reply into commentary and content
  theme/                  palettes, typefaces, chart colours and styles; looks.css, what each theme does with the page
  components/             React rendering
  stunning.css            typography and layouts, scoped to .smd
  package.css             entry for the stylesheet shipped to npm
src/components/ui/        shadcn/ui components, bundled into the package
src/app/                  the demo site
tests/                    unit tests
scripts/                  browser checks used during development
```

```bash
npm test              # parsing, planning, table inference, classifier logic, chat and streaming, theme and chart colours
npm run typecheck
npm run lint
npm run build         # the demo site
npm run build:lib     # the npm package, into dist/
```

The demo imports the library from source and styles it with its own Tailwind setup; the npm package is built separately by `build:lib`, which bundles the components with tsup and compiles the stylesheet with the Tailwind CLI so consumers need neither.

The files in `scripts/` drive a local Chrome through the samples while the dev server is running (`SMD_URL` overrides the default `http://localhost:3000`).

### Releasing to npm

```bash
npm login                      # once
npm version patch              # or minor / major; commits and tags
npm publish                    # runs typecheck, tests and build:lib first
git push --follow-tags
```

`npm pack --dry-run` shows exactly what would be published: `dist/`, this README, the licence and `package.json`. What changed in each version is in [CHANGELOG.md](CHANGELOG.md).

## Built with

| | |
| --- | --- |
| [Next.js](https://nextjs.org) | The demo app and its static export |
| [shadcn/ui](https://ui.shadcn.com) | Menus, sheets, dialogs, popovers and buttons |
| [Generative Charts](https://generativecharts.com) | Tables drawn as charts |
| [KaTeX](https://katex.org) | Typeset mathematics |
| [remark](https://remark.js.org) | Markdown parsed into a syntax tree |
| [TinyJev](https://huggingface.co/AnkitAI/TinyJev-4B) | The classifier the demo was built against |

Also [lowlight](https://github.com/wooorm/lowlight) for syntax highlighting and [Embla Carousel](https://www.embla-carousel.com) for slideshows. Sample photographs are served by [Lorem Picsum](https://picsum.photos) from Unsplash.

## License

MIT
