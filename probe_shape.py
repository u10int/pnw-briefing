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


def _shape(geom, eps: float = 0.004):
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
            r = [[round(x, 3), round(y, 3)] for x, y in r]
            if len(r) >= 4:
                rings.append(r if r[0] == r[-1] else r + [r[0]])
        if rings:
            out.append(rings)
    if not out:
        return None
    return {"type": "Polygon", "coordinates": out[0]} if len(out) == 1 else {"type": "MultiPolygon", "coordinates": out}


