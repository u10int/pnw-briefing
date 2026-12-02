import type { Briefing, Point } from "@/types"

/** What the locations outside the comparison regions (the B.C. ones) are grouped as. */
export const OTHER_GROUP = "Southwest B.C."

/** Locations in reading order: B.C. first, then each region (Western Washington, then Northwest
 *  Oregon), and within each north to south, west to east across the same ~0.2° band of latitude.
 *  Applied once where the briefing loads, so every list and matrix follows it. */
export function orderPoints(data: Briefing): Briefing {
  const rank = (p: Point) => (p.region ? 1 + Math.max(0, data.regions.findIndex((r) => r.id === p.region)) : 0)
  const band = (p: Point) => Math.round(p.lat * 5)
  const points = [...data.points].sort((a, b) => rank(a) - rank(b) || band(b) - band(a) || a.lon - b.lon)
  return { ...data, points }
}

/** Locations grouped as the pages list them: B.C. first, then the regions, in point order. */
export function pointGroups(data: Briefing): { id: string; name: string; pts: Point[] }[] {
  const other = data.points.filter((p) => !data.regions.some((r) => r.id === p.region))
  return [
    { id: "other", name: OTHER_GROUP, pts: other },
    ...data.regions.map((r) => ({ id: r.id, name: r.name, pts: data.points.filter((p) => p.region === r.id) })),
  ].filter((g) => g.pts.length)
}

/** The B.C. group's id, where a region id would go. */
export const OTHER_ID = "other"
/** The group a location belongs to: its region, or the B.C. group. */
export const groupOf = (p: Point) => p.region ?? OTHER_ID
/** The groups the per-location matrices use, north to south: Southwest B.C., then the regions. */
export function matrixGroups(data: Briefing): { id: string; name: string; short: string }[] {
  return [
    ...(data.points.some((p) => !p.region) ? [{ id: OTHER_ID, name: OTHER_GROUP, short: "SW BC" }] : []),
    ...data.regions.map((r) => ({ id: r.id, name: r.name, short: r.short })),
  ]
}
