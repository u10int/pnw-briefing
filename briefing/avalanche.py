"""Avalanche danger from the Northwest Avalanche Center (NWAC), via avalanche.org's public API.

The map layer gives every zone's overall danger for today (or "no rating" outside the forecast
season, with the early-season travel advice). In season, each zone's forecast adds danger by
elevation band (upper, middle, lower) for today and tomorrow, the avalanche problems and the
bottom line: one request per zone.
"""
from __future__ import annotations

import html
import logging
import re
from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from . import report

log = logging.getLogger(__name__)
API = "https://api.avalanche.org/v2/public"
LABELS = {1: "Low", 2: "Moderate", 3: "Considerable", 4: "High", 5: "Extreme"}
# west to east, north to south, the way NWAC lists them
ORDER = ["Olympics", "West Slopes North", "West Slopes Central", "West Slopes South", "Stevens Pass",
         "Snoqualmie Pass", "East Slopes North", "East Slopes Central", "East Slopes South", "Mt Hood"]


def _text(s):
    if not s:
        return None
    t = html.unescape(re.sub(r"<[^>]+>", " ", s))
    return re.sub(r"\s+", " ", t).strip() or None


def _bands(danger, day):
    d = next((x for x in danger or [] if x.get("valid_day") == day), None)
    if not d or all(d.get(k) in (None, 0, -1) for k in ("upper", "middle", "lower")):
        return None
    return {k: (d.get(k) if (d.get(k) or 0) >= 1 else None) for k in ("upper", "middle", "lower")}


def _local_date(iso, tz):
    if not iso:
        return None
    t = datetime.fromisoformat(iso.replace("Z", "+00:00"))
    t = t if t.tzinfo else t.replace(tzinfo=timezone.utc)   # naive map-layer times match the products' UTC times
    return t.astimezone(tz).date().isoformat()


def _rdp(pts, eps):
    """Douglas-Peucker on a ring of (lon, lat) points (iterative: rings run to thousands of points)."""
    if len(pts) < 3:
        return pts
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        i0, i1 = stack.pop()
        (x1, y1), (x2, y2) = pts[i0], pts[i1]
        dx, dy = x2 - x1, y2 - y1
        n = (dx * dx + dy * dy) ** 0.5
        far, k = -1.0, 0
        for i in range(i0 + 1, i1):
            x, y = pts[i]
            d = abs(dy * x - dx * y + x2 * y1 - y2 * x1) / n if n else ((x - x1) ** 2 + (y - y1) ** 2) ** 0.5
            if d > far:
                far, k = d, i
        if far > eps:
            keep[k] = True
            stack += [(i0, k), (k, i1)]
    return [p for p, f in zip(pts, keep) if f]


def _shape(geom, eps: float = 0.004, nd: int = 3):
    """A zone's outline for the page's map, simplified to ~400 m and rounded to 3 decimals
    (a few KB a zone instead of the API's full detail). None if it isn't a polygon."""
    if not geom or geom.get("type") not in ("Polygon", "MultiPolygon"):
        return None
    polys = [geom["coordinates"]] if geom["type"] == "Polygon" else geom["coordinates"]
    out = []
    for poly in polys:
        rings = []
        for ring in poly:
            r = _rdp([(float(x), float(y)) for x, y, *_ in ring], eps)
            r = [[round(x, nd), round(y, nd)] for x, y in r]
            if len(r) >= 4:
                rings.append(r if r[0] == r[-1] else r + [r[0]])
        if rings:
            out.append(rings)
    if not out:
        return None
    return {"type": "Polygon", "coordinates": out[0]} if len(out) == 1 else {"type": "MultiPolygon", "coordinates": out}


def fetch(cfg, demo: bool = False):
    spec = cfg.get("avalanche")
    if not spec:
        return None
    if demo:
        from .demo import avalanche as demo_avalanche
        return demo_avalanche(cfg)
    from .snowpack import http_json
    center = spec.get("center", "NWAC")
    js = http_json(f"{API}/products/map-layer/{center}", {})
    zones = []
    for f in js.get("features", []):
        p = f.get("properties", {})
        tz = ZoneInfo(p.get("timezone") or cfg["timezone"])
        level = int(p.get("danger_level") if p.get("danger_level") is not None else -1)
        warn = (p.get("warning") or {}).get("product")
        z = {"id": f.get("id"), "name": p.get("name"), "state": p.get("state"), "level": level,
             "label": LABELS.get(level, "No rating"), "color": p.get("color"), "link": p.get("link"),
             "travelAdvice": _text(p.get("travel_advice")), "offSeason": bool(p.get("off_season")),
             "start": _local_date(p.get("start_date"), tz), "end": _local_date(p.get("end_date"), tz),
             "warning": (_text(warn.get("bottom_line")) or "Avalanche warning in effect") if isinstance(warn, dict)
             else ("Avalanche warning in effect" if warn else None),
             "shape": _shape(f.get("geometry"))}
        if level >= 1 and f.get("id") is not None:
            try:
                pr = http_json(f"{API}/product", {"type": "forecast", "center_id": center, "zone_id": f["id"]})
                z["today"], z["tomorrow"] = _bands(pr.get("danger"), "current"), _bands(pr.get("danger"), "tomorrow")
                z["bottomLine"] = _text(pr.get("bottom_line"))
                z["problems"] = [x.get("name") for x in sorted(pr.get("forecast_avalanche_problems") or [],
                                                                key=lambda x: x.get("rank") or 9) if x.get("name")]
            except Exception as e:
                log.info("avalanche forecast for %s unavailable (%s)", z["name"], report.short(e))
        zones.append(z)
    if not zones:
        return None
    zones.sort(key=lambda z: (ORDER.index(z["name"]) if z["name"] in ORDER else 99, z["name"] or ""))
    in_season = any(z["level"] >= 1 for z in zones)
    ends = sorted(z["end"] for z in zones if z["end"])
    log.info("avalanche: %d %s zones, %s", len(zones), center,
             "in season" if in_season else f"no ratings yet (summary until {ends[0] if ends else '?'})")
    return {"center": center, "url": "https://nwac.us/avalanche-forecast/", "zones": zones,
            "inSeason": in_season, "until": None if in_season else (ends[0] if ends else None)}
