import { afterEach, describe, expect, it, vi } from "vitest"
import { createRunChat } from "@/app/hermes"
import { ASIDE } from "@/stunning-md"

/** A host whose one run sends these events and then closes its stream. */
function host(events: object[]) {
  vi.stubGlobal("fetch", async (address: string, init?: RequestInit) => {
    if (init?.method === "POST") return Response.json({ run_id: "r1" })
    if (address.endsWith("/events")) return new Response(events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join(""))
    throw new Error(`unexpected request: ${address}`)
  })
}
const delta = (text: string) => ({ event: "message.delta", delta: text })
const interim = (text: string, already_streamed = true) => ({ event: "message.interim", text, already_streamed })
const tool = { event: "tool.started", tool: "web_search" }
const completed = (output: string) => ({ event: "run.completed", output })

/** What the chat hands the page: text joined up, remarks marked. */
async function reply() {
  const parts: string[] = [""]
  for await (const chunk of createRunChat()([{ role: "user", content: "Weather in Rome?" }])) {
    if (chunk === ASIDE) parts.push("")
    else parts[parts.length - 1] += chunk
  }
  return parts.map((part) => part.trim())
}

describe("a Hermes run", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("marks what the agent says beside a tool call as a remark", async () => {
    host([delta("Checking the "), delta("forecast."), interim("Checking the forecast."), tool, delta("\n\n"), delta("# Sunny"), delta("\n\nDry."), completed("# Sunny\n\nDry.")])
    expect(await reply()).toEqual(["Checking the forecast.", "# Sunny\n\nDry."])
  })

  it("takes what comes before a tool for a remark on a run that does not name its remarks", async () => {
    host([tool, delta("Two sources "), delta("differ."), tool, tool, delta("\n\n"), tool, delta("\n\nReading a third."), tool, delta("\n\n# Sunny"), completed("# Sunny")])
    expect(await reply()).toEqual(["Two sources differ.", "Reading a third.", "# Sunny"])
  })

  it("passes on a remark that was not streamed, once", async () => {
    host([interim("Checking the forecast.", false), delta("# Sunny"), completed("# Sunny")])
    expect(await reply()).toEqual(["Checking the forecast.", "# Sunny"])
    // Streamed in other words than it is reported in: what the reader has seen is not repeated.
    host([delta("Checking the forecast…"), interim("Checking the forecast.", false), delta("# Sunny"), completed("# Sunny")])
    expect(await reply()).toEqual(["Checking the forecast…", "# Sunny"])
  })

  it("still completes an answer whose end was not streamed", async () => {
    host([delta("Checking."), interim("Checking."), delta("\n\n# Sunny"), completed("# Sunny\n\nDry until Friday.")])
    expect(await reply()).toEqual(["Checking.", "# Sunny\n\nDry until Friday."])
  })
})
