import { ExternalLink } from "lucide-react"

import type { Alert } from "@/types"

const PT = "America/Los_Angeles"
const when = (s?: string | null) => (s ? new Date(s).toLocaleString("en-US", { weekday: "short", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: PT }).replace(":00", "") : "")

/** An alert's text as paragraphs: NWS and Environment Canada hard-wrap their lines, with blank
 *  lines between paragraphs and "* WHAT..." style bullets. */
function paragraphs(t: string) {
  return t.replace(/\r/g, "").split(/\n\s*\n/).map((p) => p.replace(/\n(?!\* )/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean)
}

/** An NWS "* WHAT...text" paragraph as a label and its text, else null. */
const bullet = (p: string) => {
  const m = /^\* ([A-Z][A-Z /]+?)\.\.\.\s*(.*)$/.exec(p)
  return m ? { k: m[1].charAt(0) + m[1].slice(1).toLowerCase(), v: m[2] } : null
}

/**
 * One alert in full, for a popover: its name and colour, when it's in effect, who issued it for
 * where, then its text and instructions, with the original source linked at the end.
 */
export function AlertDetail({ a, color }: { a: Alert; color: string }) {
  const text = a.description ?? a.text ?? null
  const paras = text ? paragraphs(text) : []
  return (
    <article className="space-y-2.5 text-sm">
      <header className="space-y-1">
        <h3 className="flex items-center gap-2 font-semibold leading-tight">
          <span className="size-3 shrink-0 rounded-[3px] ring-1 ring-black/15" style={{ background: color }} aria-hidden />{a.event}
        </h3>
        <p className="text-xs text-muted-foreground">
          {a.onset && a.ends ? `${when(a.onset)} – ${when(a.ends)} Pacific` : a.ends ? `Until ${when(a.ends)} Pacific` : a.onset ? `From ${when(a.onset)} Pacific` : ""}
          {a.sender && <> · {a.sender}</>}
        </p>
        {a.areaDesc && <p className="text-xs text-muted-foreground">{a.areaDesc}</p>}
      </header>
      {a.headline && !text?.startsWith(a.headline) && <p className="font-medium">{a.headline}</p>}
      {paras.length > 0 ? (
        <div className="space-y-2 leading-relaxed">
          {paras.map((p, i) => {
            const b = bullet(p)
            return b ? <p key={i}><span className="font-medium">{b.k}:</span> {b.v}</p> : <p key={i}>{p}</p>
          })}
        </div>
      ) : (
        <p className="text-muted-foreground">No text came with this alert.</p>
      )}
      {a.instruction && (
        <div className="space-y-1">
          <h4 className="font-medium">What to do</h4>
          {paragraphs(a.instruction).map((p, i) => <p key={i} className="leading-relaxed">{p}</p>)}
        </div>
      )}
      {a.url && (
        <p className="pt-1 text-xs">
          <a href={a.url} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground hover:underline">
            Original on {a.source === "eccc" ? "weather.gc.ca" : "weather.gov"}<ExternalLink className="size-3" aria-hidden />
          </a>
        </p>
      )}
    </article>
  )
}
