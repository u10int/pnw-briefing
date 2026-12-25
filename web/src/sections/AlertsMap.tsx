import * as React from "react"

import * as maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"

import { addOutlines, FALLBACK, legibleLabels, STYLE_URL, withKey } from "@/lib/basemap"

type Geom = { type: "Polygon"; coordinates: number[][][] } | { type: "MultiPolygon"; coordinates: number[][][][] }

/** One alert for the map: its own polygon, or the NWS zones it covers ("forecast/WAZ558"). */
export interface MapAlert {
  id: string; event: string; color: string; rank: number; source: "nws" | "eccc"
  sender?: string | null; area?: string | null; onset?: string | null; ends?: string | null
  geometry?: Geom | null; zones?: string[]; url?: string | null
}

let zoneFile: Promise<Record<string, { name: string; g: Geom }>> | null = null
/** The NWS zone outlines (web/public/geo, built by scripts/nws_zones.py), loaded once. */
const loadZones = () => (zoneFile ??= fetch("geo/nws-zones.json").then((r) => r.json()).then((j) => j.zones).catch(() => ({})))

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
 * times; clicking opens the issuing office's page for it.
 */
export function AlertsMap({ alerts, bounds }: { alerts: MapAlert[]; bounds: [[number, number], [number, number]] }) {
  const el = React.useRef<HTMLDivElement>(null)
  const map = React.useRef<maplibregl.Map | null>(null)
  const ready = React.useRef<Promise<maplibregl.Map> | null>(null)
  const [zones, setZones] = React.useState<Record<string, { name: string; g: Geom }> | null>(null)
  const [hover, setHover] = React.useState<{ x: number; y: number; items: MapAlert[] } | null>(null)
  const byId = React.useMemo(() => new Map(alerts.map((a) => [a.id, a])), [alerts])

  React.useEffect(() => { loadZones().then(setZones) }, [])

  React.useEffect(() => {
    if (!el.current) return
    const m = new maplibregl.Map({
      container: el.current, style: STYLE_URL, transformRequest: withKey, attributionControl: { compact: true },
      bounds, fitBoundsOptions: { padding: 12 }, dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: true,
    })
    m.touchZoomRotate.disableRotation()
    map.current = m
    let fellBack = false, loaded = false
    m.on("error", () => { if (!loaded && !fellBack && !m.isStyleLoaded()) { fellBack = true; m.setStyle(FALLBACK) } })
    ready.current = new Promise((res) => m.on("load", () => {
      loaded = true
      el.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show")
      const labels = m.getStyle().layers.find((l) => l.type === "symbol")?.id
      m.addSource("alerts", { type: "geojson", data: { type: "FeatureCollection", features: [] } })
      m.addLayer({ id: "alerts-fill", type: "fill", source: "alerts", paint: { "fill-color": ["get", "color"], "fill-opacity": 0.5 } }, labels)
      m.addLayer({ id: "alerts-line", type: "line", source: "alerts",
                   paint: { "line-color": ["get", "color"], "line-width": 1.2, "line-opacity": 0.9 } }, labels)
      addOutlines(m, labels)
      legibleLabels(m, false)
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
        const a = at(e.point)[0]
        const url = a?.source === "eccc"
          ? `https://weather.gc.ca/en/location/index.html?coords=${e.lngLat.lat.toFixed(3)},${e.lngLat.lng.toFixed(3)}`
          : a?.url
        if (url) window.open(url, "_blank", "noopener")
      })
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
        {hover && (
          <div className="pointer-events-none absolute z-10 max-w-[300px] rounded-md border bg-background/95 px-2.5 py-1.5 text-xs shadow-sm"
               style={{ left: Math.min(hover.x + 12, (el.current?.clientWidth ?? 600) - 310), top: hover.y + 12 }}>
            {hover.items.slice(0, 4).map((a) => (
              <div key={a.id} className="py-0.5">
                <div className="flex items-center gap-1.5 font-medium">
                  <span className="inline-block size-2.5 shrink-0 rounded-[2px] ring-1 ring-black/15" style={{ background: a.color }} />{a.event}
                </div>
                <div className="text-muted-foreground">{[a.onset && a.ends ? `${when(a.onset)} – ${when(a.ends)}` : when(a.ends ?? a.onset), a.sender].filter(Boolean).join(" · ")}</div>
              </div>
            ))}
            {hover.items.length > 4 && <div className="text-muted-foreground">and {hover.items.length - 4} more</div>}
          </div>
        )}
        {zones && !shaped.length && (
          <div className="pointer-events-none absolute inset-x-0 top-3 mx-auto w-fit rounded-md bg-background/95 px-2.5 py-1 text-xs shadow-xs">No active alerts in the area</div>
        )}
      </div>
      {legend.length > 0 && (
        <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {legend.map((a) => (
            <span key={`${a.event}|${a.color}`} className="inline-flex items-center gap-1.5">
              <span className="inline-block h-3 w-4 rounded-[2px] ring-1 ring-black/15" style={{ background: a.color }} />{a.event}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  )
}
