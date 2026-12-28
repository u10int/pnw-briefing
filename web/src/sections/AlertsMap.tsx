import * as React from "react"

import * as maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"
import { ChevronRight } from "lucide-react"

import { AlertDetail } from "@/components/AlertDetail"
import { Button } from "@/components/ui/button"
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover"
import type { Alert } from "@/types"
import { addHillshade, addOutlines, FALLBACK, legibleLabels, mainMapLook, setBasemapDark, STYLE_URL, withKey } from "@/lib/basemap"

type Geom = { type: "Polygon"; coordinates: number[][][] } | { type: "MultiPolygon"; coordinates: number[][][][] }

/** One alert for the map: its own polygon, or the NWS zones it covers ("forecast/WAZ558"). */
export interface MapAlert {
  id: string; event: string; color: string; rank: number; source: "nws" | "eccc"
  sender?: string | null; area?: string | null; onset?: string | null; ends?: string | null
  geometry?: Geom | null; zones?: string[]; url?: string | null
  /** the alert in full, for the popover */
  alert?: Alert
}

type Zones = Record<string, { name: string; g: Geom }>
const zoneFiles: Record<string, Promise<Zones>> = {}
/** A zone key's file: marine zones (PZZ…) come as "forecast/PZZ…" in alerts. */
const zoneType = (k: string) => (/\/PZZ/.test(k) ? "marine" : k.split("/")[0])
/** The NWS zone outlines of the types the alerts name (web/public/geo, built by
 *  scripts/nws_zones.py), each file loaded once. */
const loadZones = async (types: string[]): Promise<Zones> => {
  const parts = await Promise.all(types.filter((t) => ["forecast", "county", "fire", "marine"].includes(t)).map((t) =>
    (zoneFiles[t] ??= fetch(`geo/nws-zones-${t}.json`).then((r) => r.json()).then((j) => j.zones as Zones).catch(() => ({})))))
  return Object.assign({}, ...parts)
}

/** Whether any of a shape's outer-ring points fall in the box. */
function touches(g: Geom, [[w, s], [e, n]]: [[number, number], [number, number]]) {
  const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates
  return polys.some((p) => p[0].some(([x, y]) => x >= w && x <= e && y >= s && y <= n))
}

const PT = "America/Los_Angeles"
const when = (s?: string | null) => (s ? new Date(s).toLocaleString("en-US", { weekday: "short", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: PT }).replace(":00", "").replace(",", "") : "")

/**
 * Every active alert in the area, NWS and Environment Canada, drawn over its area in the alert's
 * colour (warnings over watches over advisories). Hovering lists each alert at that spot with its
 * times; clicking shows them in full in a popover. Styled as the main map: its basemap
 * (light or dark), terrain shading and coastline outlines as set in Map options, zoom buttons, and
 * a Legend button over the map (closed until opened).
 */
export function AlertsMap({ alerts, bounds }: { alerts: MapAlert[]; bounds: [[number, number], [number, number]] }) {
  const el = React.useRef<HTMLDivElement>(null)
  const map = React.useRef<maplibregl.Map | null>(null)
  const ready = React.useRef<Promise<maplibregl.Map> | null>(null)
  const [zones, setZones] = React.useState<Zones | null>(null)
  const [hover, setHover] = React.useState<{ x: number; y: number; items: MapAlert[] } | null>(null)
  const [legendOpen, setLegendOpen] = React.useState(false)
  // the alerts shown in full: those at a clicked spot, or one type picked from the legend
  // (`keys`: opened from a button, so focus moves into the popover)
  const [picked, setPicked] = React.useState<{ x: number; y: number; items: MapAlert[]; keys?: boolean } | null>(null)
  const opener = React.useRef<HTMLButtonElement | null>(null)
  const byId = React.useMemo(() => new Map(alerts.map((a) => [a.id, a])), [alerts])

  const types = [...new Set(alerts.flatMap((a) => (a.geometry ? [] : (a.zones ?? []).map(zoneType))))].sort().join(",")
  React.useEffect(() => {
    let live = true
    loadZones(types ? types.split(",") : []).then((z) => { if (live) setZones(z) })
    return () => { live = false }
  }, [types])

  React.useEffect(() => {
    if (!el.current) return
    const m = new maplibregl.Map({
      container: el.current, style: STYLE_URL, transformRequest: withKey, attributionControl: { compact: true },
      bounds, fitBoundsOptions: { padding: 12 }, dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: true,
    })
    m.touchZoomRotate.disableRotation()
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right")
    map.current = m
    const look = mainMapLook()
    let fellBack = false, loaded = false
    m.on("error", () => { if (!loaded && !fellBack && !m.isStyleLoaded()) { fellBack = true; m.setStyle(FALLBACK) } })
    ready.current = new Promise((res) => m.on("load", async () => {
      loaded = true
      el.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show")
      const labels = m.getStyle().layers.find((l) => l.type === "symbol")?.id
      m.addSource("alerts", { type: "geojson", data: { type: "FeatureCollection", features: [] } })
      m.addLayer({ id: "alerts-fill", type: "fill", source: "alerts", paint: { "fill-color": ["get", "color"], "fill-opacity": 0.5 } }, labels)
      m.addLayer({ id: "alerts-line", type: "line", source: "alerts",
                   paint: { "line-color": ["get", "color"], "line-width": 1.2, "line-opacity": 0.9 } }, labels)
      if (look.terrain) addHillshade(m, labels)
      if (look.outlines) addOutlines(m, labels)
      if (look.dark) await setBasemapDark(m, true).catch(() => {})
      legibleLabels(m, look.dark)
      const at = (p: maplibregl.PointLike) => {
        const ids = [...new Set(m.queryRenderedFeatures(p, { layers: ["alerts-fill"] }).map((f) => f.properties.id as string))]
        return ids.map((id) => byIdRef.current.get(id)).filter((a): a is MapAlert => !!a).sort((a, b) => a.rank - b.rank)
      }
      m.on("mousemove", (e) => {
        const items = at(e.point)
        m.getCanvas().style.cursor = items.length ? "pointer" : ""
        setHover(items.length ? { x: e.point.x, y: e.point.y, items } : null)
      })
      m.on("mouseout", () => setHover(null))
      m.on("click", (e) => {
        const items = at(e.point)
        setHover(null)
        setPicked(items.length ? { x: e.point.x, y: e.point.y, items } : null)
      })
      m.on("movestart", () => setPicked(null))
      res(m)
    }))
    const ro = new ResizeObserver(() => m.resize())
    ro.observe(el.current)
    return () => { ro.disconnect(); m.remove(); map.current = null }
  }, [bounds])

  const byIdRef = React.useRef(byId)
  byIdRef.current = byId

  // each alert's shapes, keeping the alerts that reach the map (statewide requests bring in eastern
  // Washington and southern Oregon too)
  const shaped = React.useMemo(() => {
    if (!zones) return []
    return alerts.map((a) => ({ a, gs: a.geometry ? [a.geometry]
      : (a.zones ?? []).map((k) => (zones[k] ?? zones[`marine/${k.split("/")[1]}`])?.g).filter((g): g is Geom => !!g) }))
      .filter(({ gs }) => gs.some((g) => touches(g, bounds)))
  }, [alerts, zones, bounds])

  // drawn least serious first, so warnings sit over watches over advisories
  React.useEffect(() => {
    const feats: GeoJSON.Feature[] = [...shaped].sort((x, y) => y.a.rank - x.a.rank)
      .flatMap(({ a, gs }) => gs.map((g) => ({ type: "Feature" as const, geometry: g, properties: { id: a.id, color: a.color } })))
    ready.current?.then((m) => (m.getSource("alerts") as maplibregl.GeoJSONSource | undefined)?.setData({ type: "FeatureCollection", features: feats }))
  }, [shaped])

  const legend = React.useMemo(() => {
    const seen = new Map<string, MapAlert>()
    for (const { a } of [...shaped].sort((x, y) => x.a.rank - y.a.rank)) if (!seen.has(`${a.event}|${a.color}`)) seen.set(`${a.event}|${a.color}`, a)
    return [...seen.values()]
  }, [shaped])

  return (
    <figure className="space-y-2">
      <div className="relative overflow-hidden rounded-lg border">
        <div ref={el} role="img" aria-label={`Map of active alerts: ${legend.map((a) => a.event).join(", ") || "none"}`} className="h-[440px] w-full max-sm:h-[360px]" />
        <Popover open={!!picked} onOpenChange={(o) => { if (!o) setPicked(null) }}>
          <PopoverAnchor asChild>
            <span className="pointer-events-none absolute size-0" style={{ left: picked?.x ?? 0, top: picked?.y ?? 0 }} />
          </PopoverAnchor>
          <PopoverContent className="max-h-[min(560px,var(--radix-popover-content-available-height))] w-[min(92vw,440px)] divide-y overflow-y-auto p-0"
                          onOpenAutoFocus={(e) => { if (!picked?.keys) e.preventDefault() }}
                          onCloseAutoFocus={(e) => { if (opener.current) { e.preventDefault(); opener.current.focus(); opener.current = null } }}>
            {picked?.items.map((a) => (
              <div key={a.id} className="p-4">
                <AlertDetail a={a.alert ?? { id: a.id, event: a.event, severity: null, certainty: null, urgency: null, headline: null, onset: a.onset ?? null,
                  ends: a.ends ?? null, sender: a.sender ?? null, areaDesc: a.area ?? null, points: [], url: a.url ?? null }} color={a.color} />
              </div>
            ))}
          </PopoverContent>
        </Popover>
        {hover && !picked && (
          <div className="pointer-events-none absolute z-10 max-w-[300px] rounded-md bg-popover px-2 py-1 text-xs shadow-md ring-1 ring-border"
               style={{ left: Math.max(8, Math.min(hover.x + 12, (el.current?.clientWidth ?? 600) - 310)), top: hover.y + 12 }}>
            {hover.items.slice(0, 4).map((a) => (
              <div key={a.id} className="py-0.5">
                <div className="flex items-center gap-1.5 font-medium">
                  <span className="inline-block size-2.5 shrink-0 rounded-[2px] ring-1 ring-black/15" style={{ background: a.color }} />{a.event}
                </div>
                <div className="text-muted-foreground">{a.onset && a.ends ? `${when(a.onset)} – ${when(a.ends)}` : when(a.ends ?? a.onset)}</div>
              </div>
            ))}
            {hover.items.length > 4 && <div className="text-muted-foreground">and {hover.items.length - 4} more</div>}
          </div>
        )}
        {/* the title chip, as on the main map */}
        <div className="pointer-events-none absolute top-2 left-2 max-w-[70%] rounded-md bg-card/95 px-2.5 py-1.5 text-xs shadow-sm ring-1 ring-border">
          <div className="font-medium">Active alerts</div>
          <div className="text-muted-foreground">{zones && !shaped.length ? "None in the area right now" : "NWS and Environment Canada"}</div>
        </div>
        {legend.length > 0 && (
          <div className="absolute top-[78px] right-2.5 z-10 flex max-w-[calc(100%-20px)] flex-col items-end gap-1.5">
            <Button variant="outline" size="sm" className="h-7 gap-1 bg-card px-2 text-xs shadow-sm" onClick={() => setLegendOpen((o) => !o)} aria-expanded={legendOpen}>
              Legend<ChevronRight className={`size-3.5 transition-transform ${legendOpen ? "-rotate-90" : "rotate-90"}`} aria-hidden />
            </Button>
            {legendOpen && (
              <ul className="max-h-[300px] w-[240px] max-w-full space-y-1 overflow-y-auto rounded-lg border bg-card/95 p-2.5 text-xs shadow-lg backdrop-blur">
                {/* each type opens its alerts in full: the keyboard's (and a screen reader's) way to
                    what the map only shows on hover and click */}
                {legend.map((a) => {
                  const items = shaped.map((x) => x.a).filter((x) => x.event === a.event && x.color === a.color)
                  return (
                    <li key={`${a.event}|${a.color}`}>
                      <button type="button" className="-mx-1 flex w-[calc(100%+0.5rem)] items-center gap-2 rounded px-1 py-0.5 text-left hover:bg-muted"
                              aria-label={`${a.event}: ${items.length} ${items.length === 1 ? "alert" : "alerts"}, show in full`}
                              onClick={(e) => {
                                opener.current = e.currentTarget
                                const r = e.currentTarget.getBoundingClientRect(), box = el.current!.getBoundingClientRect()
                                setHover(null)
                                setPicked({ x: r.left - box.left, y: r.top - box.top + r.height / 2, items, keys: true })
                              }}>
                        <span className="inline-block h-3 w-4 shrink-0 rounded-[2px] ring-1 ring-black/15" style={{ background: a.color }} aria-hidden />
                        <span className="min-w-0 flex-1">{a.event}</span>
                        {items.length > 1 && <span className="text-muted-foreground tabular-nums">{items.length}</span>}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}
      </div>
    </figure>
  )
}
