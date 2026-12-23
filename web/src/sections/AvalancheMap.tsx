import * as React from "react"

import * as maplibregl from "maplibre-gl"
import "maplibre-gl/dist/maplibre-gl.css"

import { AVY, AVY_LABEL } from "@/lib/avalanche"
import { addOutlines, FALLBACK, legibleLabels, STYLE_URL, withKey } from "@/lib/basemap"
import type { Avalanche } from "@/types"

type Geom = { type: "Polygon"; coordinates: number[][][] } | { type: "MultiPolygon"; coordinates: number[][][][] }

/** The bounds of every zone's outline. */
function bounds(gs: Geom[]): [[number, number], [number, number]] {
  let w = 180, s = 90, e = -180, n = -90
  for (const g of gs) {
    const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates
    for (const p of polys) for (const [x, y] of p[0]) { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y) }
  }
  return [[w, s], [e, n]]
}

/**
 * NWAC's forecast zones coloured by today's danger rating (the zone's highest band), labelled
 * with their names. Hovering a zone names it and its rating; clicking opens its forecast.
 */
export function AvalancheMap({ av }: { av: Avalanche }) {
  const el = React.useRef<HTMLDivElement>(null)
  const [hover, setHover] = React.useState<{ name: string; level: number } | null>(null)
  const zones = React.useMemo(() => av.zones.filter((z) => z.shape), [av])

  React.useEffect(() => {
    if (!zones.length || !el.current) return
    const b = bounds(zones.map((z) => z.shape as Geom))
    const m = new maplibregl.Map({
      container: el.current, style: STYLE_URL, transformRequest: withKey, attributionControl: { compact: true },
      bounds: b, fitBoundsOptions: { padding: 16 }, dragRotate: false, pitchWithRotate: false, touchPitch: false,
      scrollZoom: false, cooperativeGestures: true,
    })
    m.touchZoomRotate.disableRotation()
    let loaded = false, fellBack = false
    m.on("error", () => { if (!loaded && !fellBack && !m.isStyleLoaded()) { fellBack = true; m.setStyle(FALLBACK) } })
    m.on("load", () => {
      loaded = true
      el.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show")
      const labels = m.getStyle().layers.find((l) => l.type === "symbol")?.id
      const font = (m.getStyle().layers.find((l) => l.type === "symbol" && (l.layout as Record<string, unknown> | undefined)?.["text-font"])
        ?.layout as Record<string, unknown> | undefined)?.["text-font"] as string[] | undefined
      m.addSource("avy", { type: "geojson", data: { type: "FeatureCollection", features: zones.map((z, i) => ({
        type: "Feature", id: i, geometry: z.shape as Geom,
        properties: { name: z.name, level: Math.max(0, z.level), color: AVY[Math.max(0, z.level)] ?? AVY[0], link: z.link } })) } })
      m.addLayer({ id: "avy-fill", type: "fill", source: "avy",
                   paint: { "fill-color": ["get", "color"],
                            "fill-opacity": ["case", ["boolean", ["feature-state", "hover"], false], 0.85, ["==", ["get", "level"], 0], 0.35, 0.65] } }, labels)
      addOutlines(m, labels)
      m.addLayer({ id: "avy-line", type: "line", source: "avy",
                   paint: { "line-color": "#1b1f24", "line-opacity": 0.6,
                            "line-width": ["case", ["boolean", ["feature-state", "hover"], false], 2, 1] } })
      m.addLayer({ id: "avy-name", type: "symbol", source: "avy",
                   layout: { "text-field": ["get", "name"], "text-size": 11.5, "text-max-width": 7, "text-padding": 2,
                             ...(font ? { "text-font": font } : {}) },
                   paint: { "text-color": "#1b1f24", "text-halo-color": "rgba(255,255,255,0.92)", "text-halo-width": 1.5 } })
      legibleLabels(m, false)
      let hovered: number | null = null
      const setH = (id: number | null) => {
        if (hovered != null) m.setFeatureState({ source: "avy", id: hovered }, { hover: false })
        hovered = id
        if (id != null) m.setFeatureState({ source: "avy", id }, { hover: true })
      }
      m.on("mousemove", "avy-fill", (e) => {
        const f = e.features?.[0]
        if (!f) return
        m.getCanvas().style.cursor = "pointer"
        setH(f.id as number)
        setHover({ name: f.properties.name as string, level: f.properties.level as number })
      })
      m.on("mouseleave", "avy-fill", () => { m.getCanvas().style.cursor = ""; setH(null); setHover(null) })
      m.on("click", "avy-fill", (e) => {
        const link = e.features?.[0]?.properties.link as string | undefined
        if (link) window.open(link, "_blank", "noopener")
      })
    })
    const ro = new ResizeObserver(() => { m.resize(); m.fitBounds(b, { padding: 16, animate: false }) })
    ro.observe(el.current)
    return () => { ro.disconnect(); m.remove() }
  }, [zones])

  if (!zones.length) return null
  const levels = [...new Set(zones.map((z) => Math.max(0, z.level)))].sort((a, b) => a - b)
  return (
    <figure className="space-y-2">
      <div className="relative overflow-hidden rounded-lg border">
        <div ref={el} role="img" aria-label={`Map of avalanche forecast zones coloured by today's danger: ${zones.map((z) => `${z.name} ${z.level >= 1 ? z.label : "no rating"}`).join(", ")}`}
             className="h-[420px] w-full max-sm:h-[340px]" />
        {hover && (
          <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-md bg-background/95 px-2 py-1 text-xs shadow-xs">
            <span className="font-medium">{hover.name}</span>: {AVY_LABEL[hover.level]}
          </div>
        )}
      </div>
      <figcaption className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>Today's danger, each zone's highest elevation band:</span>
        {levels.map((l) => (
          <span key={l} className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3 w-4 rounded-[2px]" style={{ background: AVY[l], opacity: l ? 1 : 0.6, boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.15)" }} />
            {AVY_LABEL[l]}
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
