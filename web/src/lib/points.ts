import type { Briefing, Point } from "@/types"

/** What the locations outside the comparison regions (the B.C. ones) are grouped as. */
export const OTHER_GROUP = "Southwest B.C."

/** The B.C. group's id, where a region id would go. */
export const OTHER_ID = "other"
/** The Cascades passes' group: the regions' mountain locations, kept apart so their snow, cold
 *  and wind don't sit among (or average into) the lowland and coast values. */
export const CASCADES_ID = "cascades"
export const CASCADES_GROUP = "Cascades"

/** The group a location belongs to: the B.C. group, the Cascades (a region's passes), or its region. */
export const groupOf = (p: Point) => (!p.region ? OTHER_ID : p.kind === "pass" ? CASCADES_ID : p.region)

/** The groups the per-location tables use, in order: Southwest B.C., each region, then the Cascades. */
export function matrixGroups(data: Briefing): { id: string; name: string; short: string }[] {
  const has = (id: string) => data.points.some((p) => groupOf(p) === id)
  return [
    ...(has(OTHER_ID) ? [{ id: OTHER_ID, name: OTHER_GROUP, short: "SW BC" }] : []),
    ...data.regions.filter((r) => has(r.id)).map((r) => ({ id: r.id, name: r.name, short: r.short })),
    ...(has(CASCADES_ID) ? [{ id: CASCADES_ID, name: CASCADES_GROUP, short: "Cascades" }] : []),
  ]
}

/** Locations in reading order: by group (Southwest B.C., each region, the Cascades), and within
 *  each north to south, west to east across the same ~0.2° band of latitude. Applied once where
 *  the briefing loads, so every list and matrix follows it. */
export function orderPoints(data: Briefing): Briefing {
  const order = matrixGroups(data).map((g) => g.id)
  const rank = (p: Point) => order.indexOf(groupOf(p))
  const band = (p: Point) => Math.round(p.lat * 5)
  const points = [...data.points].sort((a, b) => rank(a) - rank(b) || band(b) - band(a) || a.lon - b.lon)
  return { ...data, points }
}

/** Locations grouped as the pages list them, in point order. */
export function pointGroups(data: Briefing): { id: string; name: string; pts: Point[] }[] {
  return matrixGroups(data).map((g) => ({ id: g.id, name: g.name, pts: data.points.filter((p) => groupOf(p) === g.id) }))
}
