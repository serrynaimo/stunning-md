"use client"

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react"
import { cn } from "@/lib/utils"
import { settledMarkdown, type Chat } from "../chat"
import type { Classify } from "../classifier"
import { chartThemeFor } from "../theme/chart"
import { fontPairings, googleFontsUrl, schemeOf, themeChoice, themeVars } from "../theme/themes"
import type { Appearance, DocumentPlan, PaletteId, ThemeChoice, TocEntry } from "../types"
import { ChatDock, SidebarContents } from "./chat-ui"
import { StunningProvider, type StunningContext } from "./context"
import { Nav, Sidebar, scrollToId, useReadingPosition, type View } from "./nav"
import { TurnView, useFonts, type TurnReport } from "./turn"
import { useChatSession } from "./use-chat"

export type StunningMarkdownProps = {
  /** The document to show. May be empty when `chat` is given: the page then starts blank. */
  markdown: string
  /**
   * The text is still being written — by a model, say — and `markdown` will
   * keep growing. The page is then laid out as the text arrives: a section at a
   * time, as each is completed, in a theme chosen once from the opening. Pass
   * the text so far on every update, and `false` (or nothing) when it is done.
   */
  streaming?: boolean
  /**
   * Turns the page into a conversation: a floating input sends requests to this
   * function, and each answer is laid out below as content while the model's
   * remarks about it stay in the sidebar.
   */
  chat?: Chat
  /**
   * More for the chat model to go on — who it is writing for, a house style —
   * added to `CHAT_INSTRUCTIONS` in the system message of every request.
   */
  chatInstructions?: string
  /**
   * A request sent to `chat` as soon as the page is open, as if the reader had
   * typed it — one passed in the address, say. It is sent once, and again only
   * when it changes or a different document is opened with it still given.
   */
  chatRequest?: string
  /**
   * A remark shown in the conversation as soon as the page is open, as if the
   * chat had made it — why a document could not be opened, say. Shown once, and
   * again only when it changes or a different document is opened with it still given.
   */
  chatRemark?: string
  /**
   * Answers the judgement calls structure cannot settle (theme, typography,
   * ambiguous tables, hero image). Without it everything is decided by rules.
   */
  classifier?: Classify
  /** Fixes parts of the theme — palette, typefaces or corner style — overriding everything else. */
  theme?: Partial<ThemeChoice>
  /**
   * Choose a theme to suit each document and each answer. Default `true`. Set
   * it to `false` to stay on one theme throughout — `theme.palette` if given,
   * otherwise `paper` — with nothing asked of the classifier about it. The
   * reader can switch it either way from the theme menu.
   */
  autoTheme?: boolean
  /** `auto` follows the reader's system setting. */
  appearance?: Appearance | "auto"
  /** Maps URLs in the markdown (e.g. relative image paths) to loadable ones. */
  resolveUrl?: (url: string) => string
  /** Let the reader edit the text in the markdown view. Edits stay in the page unless you handle `onMarkdownChange`. */
  editable?: boolean
  /** Called with the new text when the reader's edits are applied. */
  onMarkdownChange?: (markdown: string) => void
  /** Show the theme, layout and chart-form pickers. Default `true`. */
  controls?: boolean
  /** Load the theme's typefaces from Google Fonts. Default `true`. */
  loadFonts?: boolean
  /** Longest wait for an image to report its size, in ms. Default 2500. */
  settleMs?: number
  /**
   * Longest the loader stays up waiting for the classifier and fonts, in ms.
   * Normally it lifts much sooner — as soon as the theme is chosen and the first
   * sections have stopped moving. Default 8000.
   */
  maxWaitMs?: number
  /**
   * A control of your own — a single button or link with an icon — shown as a
   * round button to the left of the chat input.
   */
  chatAccessory?: React.ReactNode
  /**
   * Controls of your own for the top bar — a save or share button, say — shown
   * right after the page's title, and only while there is one. Given what the page
   * shows, as one markdown document.
   */
  barAccessory?: (page: PageContent) => React.ReactNode
  /**
   * Give the browser's own surfaces the colour of the page: `<meta name="theme-color">`
   * and the document's background follow the theme, so a phone's status bar, its
   * toolbar and the space past the ends of the page match. For when the component
   * is the whole page; it changes `<html>` and `<body>`, so it is off by default.
   */
  themeColor?: boolean
  className?: string
  /** Called whenever the plan or theme changes — useful for debugging and tooling. */
  onPlan?: (plan: DocumentPlan, theme: ThemeChoice) => void
}

/** What the page shows, for the controls `barAccessory` puts in the top bar. */
export type PageContent = {
  /** Everything on the page as one markdown document: the opened document, then each answer below it. */
  markdown: string
  /** The title of the first part that has one, or "". */
  title: string
  /** A document or an answer is still being written, so the page is not finished. */
  busy: boolean
  /**
   * The theme the page wears now — the reader's pick, or the one chosen for the part being read.
   * `theme: <id>` in a document's frontmatter keeps it to that theme.
   */
  theme: PaletteId
  /**
   * For a popup of your own: the class and style that give it the sidebar's look — the
   * conversation's plain one with a chat, the page's otherwise — as the contents sheet has.
   */
  portal: { className: string; style: React.CSSProperties }
}

const identity = (url: string) => url
const noop = () => {}

function useSystemAppearance(): Appearance {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia("(prefers-color-scheme: dark)")
      query.addEventListener("change", notify)
      return () => query.removeEventListener("change", notify)
    },
    () => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
    () => "light",
  )
}

/** The component must be at least this wide, in px, before the contents sit beside the document. */
const SIDEBAR_MIN_WIDTH = 1400

/** Whether the element is wide enough — measured on the component, not the window, so embedding works. */
function useWide(target: React.RefObject<HTMLElement | null>, minWidth: number): boolean {
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const el = target.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= minWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [target, minWidth])
  return wide
}

/**
 * Gives the browser's own surfaces a colour, for as long as it is given one: the
 * status bar and toolbars take `theme-color` where they honour it, and show the
 * document's background everywhere else. What was there before is put back.
 */
function usePageColour(colour: string | null) {
  useEffect(() => {
    if (!colour) return
    const html = document.documentElement
    const body = document.body
    const before = { html: html.style.backgroundColor, body: body.style.backgroundColor }
    // The first `theme-color` in the document is the one browsers go by.
    const meta = document.createElement("meta")
    meta.name = "theme-color"
    meta.content = colour
    document.head.prepend(meta)
    html.style.backgroundColor = colour
    body.style.backgroundColor = colour
    return () => {
      meta.remove()
      html.style.backgroundColor = before.html
      body.style.backgroundColor = before.body
    }
  }, [colour])
}

/** The look of the chat itself — sidebar and input — whatever the turns are wearing. */
const CHAT_THEME: ThemeChoice = { ...themeChoice("ink"), fonts: "modern", formality: 0.7 }

/** How much of a document that is still being written must be there before its theme is chosen, in characters. */
const OPENING_LENGTH = 300
const FRONTMATTER = /^---[ \t]*\r?\n[\s\S]*?\n(---|\.\.\.)[ \t]*(\r?\n|$)/

/** The opened document is the first thing on the page; chat turns follow it. */
const DOCUMENT = "doc"

/** The first few words of some text, for pointing at a passage that has no heading. */
const opening = (text: string) => {
  const words = text.replace(/\s+/g, " ").trim().split(" ")
  return words.length > 9 ? `${words.slice(0, 9).join(" ")} …` : words.join(" ")
}

function Page({
  markdown,
  streaming = false,
  chat,
  chatInstructions,
  chatRequest,
  chatRemark,
  chatAccessory,
  barAccessory,
  themeColor = false,
  editable = false,
  onMarkdownChange,
  classifier,
  theme: fixedTheme,
  autoTheme: autoThemeProp = true,
  appearance: appearanceProp = "auto",
  resolveUrl = identity,
  controls = true,
  loadFonts = true,
  settleMs = 2500,
  maxWaitMs = 8000,
  className,
  onPlan,
}: StunningMarkdownProps) {
  const root = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<View>("designed")
  const [appearancePick, setAppearancePick] = useState<Appearance | null>(null)
  const [palettePicks, setPalettePicks] = useState<Record<string, PaletteId>>({})
  const [reports, setReports] = useState<Record<string, TurnReport>>({})
  const [documentReady, setDocumentReady] = useState(false)

  // A document that arrives a little at a time is shown as far as it is complete.
  // Having grown on the page, it keeps the look it chose at the start — and there
  // was never a finished page to hold back behind a loader.
  const [streamed, setStreamed] = useState(streaming)
  if (streaming && !streamed) setStreamed(true)
  const settled = useMemo(() => (streaming ? settledMarkdown(markdown) : null), [streaming, markdown])
  const shown = settled ? settled.markdown : markdown
  const writing = settled?.writing ?? null
  // Its theme is chosen from everything written so far — once that is enough to
  // choose by, or all there is going to be.
  const themeBasis = !streaming || markdown.replace(FRONTMATTER, "").trim().length >= OPENING_LENGTH ? markdown : null

  const hasDocument = streaming || markdown.trim().length > 0
  // Whether the reader has opened or closed the sidebar themselves (see `sidebarWanted`).
  const [sidebarPick, setSidebarPick] = useState<boolean | null>(null)
  // Where the reader was before a turn took them to its place on the page.
  const before = useRef(0)
  const session = useChatSession({
    chat,
    classifier,
    document: hasDocument ? markdown : "",
    instructions: chatInstructions,
    // Bring the new turn into view; its content will appear there.
    onTurnStart: useCallback((turnId: string) => {
      before.current = window.scrollY
      setTimeout(() => scrollToId(`${turnId}-turn`), 80)
    }, []),
    // The model had nothing for the page: its place is gone, so go back to where the reader was.
    onTurnEmpty: useCallback(() => {
      setTimeout(() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        window.scrollTo({ top: before.current, behavior: reduce ? "auto" : "smooth" })
      }, 80)
    }, []),
    // The reply will only be in the conversation, so the conversation is shown — even if the reader had closed it.
    onTurnAside: useCallback(() => setSidebarPick(true), []),
  })
  const { send, say } = session
  const requested = useRef<string | null>(null)
  useEffect(() => {
    if (!chat || !chatRequest?.trim() || requested.current === chatRequest) return
    requested.current = chatRequest
    send(chatRequest)
  }, [chat, chatRequest, send])
  const remarked = useRef<string | null>(null)
  useEffect(() => {
    if (!chat || !chatRemark?.trim() || remarked.current === chatRemark) return
    remarked.current = chatRemark
    say(chatRemark)
  }, [chat, chatRemark, say])

  // The turns on the page, top to bottom. A turn with nothing to show takes no room.
  const turns = useMemo(() => {
    const placed = session.turns.filter((turn) => (turn.streaming && !turn.unanswered) || turn.markdown.trim())
    // On a page with nothing on it yet, the request is shown where the answer would
    // go before it is known to want one: there is nothing else there to look at.
    const blank = !hasDocument && placed.length === 0
    return [
      ...(hasDocument ? [{ id: DOCUMENT, prefix: "", markdown: shown, streaming, waiting: streaming && !markdown.trim(), writing, request: "", idle: false }] : []),
      ...(blank ? session.turns.filter((turn) => turn.streaming) : placed).map((turn) => ({ ...turn, prefix: `${turn.id}-`, idle: turn.unanswered })),
    ]
  }, [hasDocument, shown, streaming, markdown, writing, session.turns])

  const report = useCallback(
    (id: string, next: TurnReport) => {
      setReports((all) => (all[id]?.plan === next.plan && all[id]?.theme === next.theme ? all : { ...all, [id]: next }))
      if (id === DOCUMENT && next.theme) onPlan?.(next.plan, next.theme)
    },
    [onPlan],
  )

  // What a turn put on the page, as a short list: its title and headings, or —
  // if it has none — its opening words.
  const refsOf = useCallback(
    (turnId: string): TocEntry[] => {
      const plan = reports[turnId]?.plan
      if (!plan) return []
      const title: TocEntry[] = plan.hero.titleText ? [{ id: `${turnId}-turn`, text: plan.hero.titleText, depth: 0 }] : []
      if (title.length || plan.toc.length) return [...title, ...plan.toc]
      const text = plan.hero.lead.length
        ? plan.hero.lead.flat().map((node) => ("value" in node ? node.value : "")).join("")
        : (session.turns.find((turn) => turn.id === turnId)?.markdown ?? "")
      return text.trim() ? [{ id: `${turnId}-turn`, text: opening(text.replace(/[#*_`>|]/g, "")), depth: 0 }] : []
    },
    [reports, session.turns],
  )

  const documentPlan = hasDocument ? reports[DOCUMENT]?.plan : undefined
  const anchors = useMemo(
    () => turns.flatMap((turn) => [`${turn.id}-turn`, ...(reports[turn.id]?.plan.toc.map((entry) => entry.id) ?? [])]),
    [turns, reports],
  )
  const position = useReadingPosition(anchors, root)

  // The bar takes on the look of the turn being read — or, while a new turn has
  // yet to choose one, the plain look of the chat.
  const activeTurn = useMemo(() => {
    const active = position.active
    const owner = active && turns.find((turn) => active === `${turn.id}-turn` || reports[turn.id]?.plan.toc.some((entry) => entry.id === active))
    return (owner || turns[0])?.id ?? null
  }, [position.active, turns, reports])
  const system = useSystemAppearance()
  const appearance: Appearance = appearancePick ?? (appearanceProp === "auto" ? system : appearanceProp)
  // Themes follow the content, each turn its own — unless that is switched off,
  // in which case one theme is worn by the whole page and everything added to it.
  const [autoTheme, setAutoTheme] = useState(autoThemeProp)
  const [pagePick, setPagePick] = useState<PaletteId | null>(null)
  const pageTheme: PaletteId = pagePick ?? fixedTheme?.palette ?? "paper"
  const theme = useMemo<ThemeChoice>(
    () => ({
      ...(autoTheme ? (activeTurn && reports[activeTurn]?.theme) || themeChoice(palettePicks[""] ?? "ink") : themeChoice(pageTheme)),
      ...fixedTheme,
    }),
    [autoTheme, pageTheme, activeTurn, reports, palettePicks, fixedTheme],
  )
  const style = useMemo(() => themeVars(theme, appearance), [theme, appearance])
  usePageColour(themeColor ? ((style as Record<string, string>)["--background"] ?? null) : null)
  // The conversation is not part of any one answer: its sidebar and input keep a
  // plain look of their own while the turns beside them each wear their theme.
  const neutralStyle = useMemo(() => themeVars(CHAT_THEME, appearance), [appearance])
  const chatStyle = chat ? neutralStyle : undefined
  useFonts(googleFontsUrl(fontPairings[CHAT_THEME.fonts]), loadFonts && !!chat)
  const chartTheme = useMemo(() => chartThemeFor(theme), [theme])
  const context = useMemo<StunningContext>(
    () => ({
      resolveUrl,
      appearance,
      theme,
      chartTheme,
      portal: { className: cn("smd-portal", schemeOf(theme.palette, appearance) === "dark" && "dark"), style },
      controls,
      setLayout: noop,
      setViz: noop,
    }),
    [resolveUrl, appearance, theme, chartTheme, style, controls],
  )

  // Contents and conversation: beside the page when there is room for both, in a sheet otherwise.
  const hasContents = view !== "source" && (!!chat || !!documentPlan?.showToc)
  const wide = useWide(root, SIDEBAR_MIN_WIDTH)
  // A document's contents are open from the start. A conversation stays out of the
  // way until there is something in it: it opens when the first reply starts to
  // arrive. Either way, the reader's own choice then stands — until a reply that
  // has no place on the page opens it again, since that is the only place to read it.
  const replied = session.items.some((item) => item.type !== "user")
  const sidebarWanted = sidebarPick ?? (chat ? replied : true)
  const sidebarId = useId()
  const sidebar = useMemo(
    () => ({ available: wide && hasContents, open: sidebarWanted, toggle: () => setSidebarPick(!sidebarWanted), id: sidebarId }),
    [wide, hasContents, sidebarWanted, sidebarId],
  )
  const showSidebar = sidebar.available && sidebar.open
  // On a narrower screen the same contents open in a sheet over the page.
  const [sheetWanted, setSheetWanted] = useState(false)
  const menu = useMemo(() => ({ open: sheetWanted, onOpenChange: setSheetWanted }), [sheetWanted])
  const showSheet = sheetWanted && hasContents && !sidebar.available
  // What the conversation's end depends on: its entries, the headings listed for
  // each answer — which keep arriving after the entry itself — and whether a
  // reply is still being written.
  const listed = session.items.reduce((sum, item) => sum + (item.type === "contents" ? refsOf(item.turnId).length : 0), 0)
  const tail = session.items.length ? `${session.items.length}:${listed}:${session.busy}` : ""
  const meta = documentPlan ? `${documentPlan.readingTime} min read · ${documentPlan.sections.filter((s) => s.titleText).length} sections` : ""
  const renderContents = (navigate: (id: string) => void) => (
    <SidebarContents
      document={documentPlan ? { toc: documentPlan.toc, meta } : null}
      chat={!!chat}
      items={session.items}
      refsOf={refsOf}
      active={position.active}
      busy={session.busy}
      onNavigate={navigate}
    />
  )

  // The bar names the turn being read; a turn without a title of its own is named by its section alone.
  const title = (activeTurn && reports[activeTurn]?.plan.hero.titleText) || ""
  const crumb = useMemo(() => {
    for (const turn of turns) {
      const toc = reports[turn.id]?.plan.toc ?? []
      const index = toc.findIndex((entry) => entry.id === position.active)
      if (index >= 0) return (toc.slice(0, index + 1).findLast((entry) => entry.depth === 0) ?? toc[index]).text
    }
    return null
  }, [turns, reports, position.active])

  // The page as one document, for the host's own controls in the bar. Each answer was written to follow
  // what is above it; only the first part may open with frontmatter.
  const content = useMemo<PageContent | null>(() => {
    if (!barAccessory) return null
    const parts = turns.map((turn) => (turn.id === DOCUMENT ? markdown : turn.markdown)).filter((part) => part.trim())
    return {
      markdown: parts.map((part, index) => (index ? part.replace(FRONTMATTER, "") : part).trim()).join("\n\n") + (parts.length ? "\n" : ""),
      title: turns.map((turn) => reports[turn.id]?.plan.hero.titleText).find(Boolean) ?? "",
      busy: streaming || session.busy,
      theme: theme.palette,
      portal: { className: context.portal.className, style: chatStyle ?? context.portal.style },
    }
  }, [barAccessory, turns, markdown, reports, streaming, session.busy, theme.palette, context.portal, chatStyle])

  // The document is laid out under a loader until its top has settled; a blank page has nothing to wait for.
  const ready = !hasDocument || documentReady || streamed
  const markReady = useCallback(() => setDocumentReady(true), [])

  const nav = (
    <Nav
      title={title}
      titleTarget={activeTurn ? `${activeTurn}-turn` : undefined}
      crumb={crumb}
      contents={
        hasContents
          ? { label: "Contents", description: meta, showTitle: !chat, style: chatStyle, docked: !!chat, tail, render: renderContents }
          : null
      }
      root={root}
      bar={position.bar}
      accessory={barAccessory && content ? barAccessory(content) : undefined}
      sidebar={sidebar}
      menu={menu}
      view={view}
      onView={setView}
      onPalette={(palette) => (autoTheme ? setPalettePicks((all) => ({ ...all, [activeTurn ?? ""]: palette })) : setPagePick(palette))}
      autoTheme={autoTheme}
      onAutoTheme={(next) => {
        // Staying on a theme means staying on the one in front of the reader.
        if (!next) setPagePick(theme.palette)
        setAutoTheme(next)
      }}
      onAppearance={setAppearancePick}
    />
  )

  return (
    <StunningProvider value={context}>
      <div
        ref={root}
        className={cn("smd", appearance === "dark" && "dark", className)}
        style={style}
        data-theme={theme.palette}
        data-ready={ready}
        data-chat={chat ? "" : undefined}
        aria-busy={!ready}
      >
        {!ready && (
          <div className="smd-loader" role="status" aria-live="polite">
            <div>
              <span className="smd-loader-mark" aria-hidden />
              <p>Stunnifying ...</p>
            </div>
          </div>
        )}
        {/* Laid out beneath the loader so its final shape can be measured before it is shown. */}
        <div className="smd-document" inert={!ready}>
          <a href={`#${turns[0] ? `${turns[0].id}-turn` : "smd-main"}`} className="smd-skip">
            Skip to content
          </a>
          {!chat && nav}
          <div className="smd-body" data-sidebar={sidebar.available ? (sidebar.open ? "open" : "closed") : undefined}>
            <div className="smd-content">
              {/* With chat, the bar belongs to the page; the conversation runs the full height beside both. */}
              {chat && nav}
              <main id="smd-main">
                {turns.map((turn, index) => (
                  <div key={turn.id} className="smd-turn-slot">
                    {/* Turns are set apart by a band of empty page. */}
                    {index > 0 && <div className="smd-turn-gap" aria-hidden />}
                    <TurnView
                      id={turn.id}
                      prefix={turn.prefix}
                      markdown={turn.markdown}
                      streaming={turn.streaming}
                      waiting={turn.waiting}
                      idle={turn.idle}
                      // Until the answer starts, the turn shows what was asked in its place.
                      asked={turn.request || undefined}
                      writing={turn.writing}
                      lockTheme={turn.id !== DOCUMENT || streamed}
                      themeContext={turn.request || undefined}
                      opening={turn.id === DOCUMENT && streamed ? themeBasis : undefined}
                      // A turn that has yet to choose its look waits in the plain one, whatever the page around it is wearing.
                      pendingStyle={turn.id !== DOCUMENT || streamed ? neutralStyle : undefined}
                      // The newest answer gets a full window to itself, so it can be brought to
                      // the top as soon as it starts and its content arrives in view.
                      fill={turn.id !== DOCUMENT && index === turns.length - 1}
                      onReady={turn.id === DOCUMENT && !streamed ? markReady : undefined}
                      classifier={classifier}
                      fixedTheme={fixedTheme}
                      palettePick={autoTheme ? (palettePicks[turn.id] ?? null) : pageTheme}
                      autoTheme={autoTheme}
                      appearance={appearance}
                      resolveUrl={resolveUrl}
                      controls={controls}
                      editable={editable && turn.id === DOCUMENT && !streaming}
                      loadFonts={loadFonts}
                      settleMs={settleMs}
                      maxWaitMs={maxWaitMs}
                      view={view}
                      onReport={report}
                      onMarkdownChange={turn.id === DOCUMENT ? onMarkdownChange : undefined}
                    />
                  </div>
                ))}
                {chat && turns.length === 0 && (
                  <div className="smd-empty">
                    <p>A blank page.</p>
                    <p>Ask for something below and it will be laid out here.</p>
                  </div>
                )}
              </main>
              {chat && (
                <ChatDock
                  notes={session.notes}
                  busy={session.busy}
                  quiet={showSidebar || showSheet}
                  over={showSheet}
                  accessory={chatAccessory}
                  style={chatStyle}
                  onSend={session.send}
                  onStop={session.stop}
                />
              )}
            </div>
            {/* Kept in place while shut, so that opening and closing can be shown as a movement. */}
            {sidebar.available && (
              <Sidebar
                hidden={!sidebar.open}
                id={sidebarId}
                title="Contents"
                showTitle={!chat}
                active={position.active}
                tail={tail}
                style={chatStyle}
              >
                {renderContents(scrollToId)}
              </Sidebar>
            )}
          </div>
        </div>
      </div>
    </StunningProvider>
  )
}

/**
 * Renders a markdown string as a designed, responsive page: a hero, sections
 * laid out by the shape of their content, charts for tabular data, a contents
 * menu, and a theme chosen to suit the text. With `chat`, the page also takes
 * requests, and lays each answer out below as it is written.
 */
export function StunningMarkdown(props: StunningMarkdownProps) {
  const { markdown, streaming = false, onMarkdownChange } = props
  // A different document starts from a clean slate — no stale sizes, judgements,
  // picks or conversation. The reader's own edit coming back through the
  // `markdown` prop is the same document, and must not reset anything. Nor must
  // a document that is still being written, for as long as it carries on from
  // what was there; one that starts over is a new document.
  const [identity, setIdentity] = useState<{ markdown: string; streaming: boolean; key: number; echo: string | null }>({ markdown, streaming, key: 0, echo: null })
  let current = identity
  if (markdown !== identity.markdown || streaming !== identity.streaming) {
    const grows = (streaming || identity.streaming) && markdown.startsWith(identity.markdown.slice(0, 64))
    const same = markdown === identity.markdown || markdown === identity.echo || grows
    current = { markdown, streaming, key: same ? identity.key : identity.key + 1, echo: identity.echo }
    setIdentity(current)
  }
  const handleChange = useCallback(
    (text: string) => {
      setIdentity((previous) => ({ ...previous, echo: text }))
      onMarkdownChange?.(text)
    },
    [onMarkdownChange],
  )
  return <Page key={current.key} {...props} onMarkdownChange={handleChange} />
}
