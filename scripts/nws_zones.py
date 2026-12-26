"""Build web/public/geo/nws-zones-<type>.json (forecast, county, fire, marine): simplified outlines of the NWS zones Washington and Oregon
alerts name (forecast, county, fire weather and coastal marine zones), for the page's alerts map.

Most NWS alerts carry no polygon of their own, only the zones they cover (affectedZones), so the
page draws them from these outlines. Zones change rarely: rerun this when NWS revises them.

    python scripts/nws_zones.py web/public/geo [eps]

One file per zone type, so the page loads only the types the current alerts name (most name
forecast zones). Outlines are simplified to ~80 m (eps 0.0008°), fine at the map's zooms.
"""
import json
import sys
import time

import requests

sys.path.insert(0, ".")
from briefing.avalanche import _shape  # noqa: E402

EPS = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0008

API = "https://api.weather.gov/zones"
UA = "(pnw-briefing, github.com/u10int/pnw-briefing)"
SETS = [("forecast", "WA"), ("forecast", "OR"), ("county", "WA"), ("county", "OR"),
        ("fire", "WA"), ("fire", "OR"), ("coastal", "PZ"), ("offshore", "PZ")]


def get(params):
    for i in range(4):
        r = requests.get(API, params=params, timeout=120, headers={"User-Agent": UA, "Accept": "application/geo+json"})
        if r.ok:
            return r.json()
        print("retry", params, r.status_code, file=sys.stderr)
        time.sleep(5 * (i + 1))
    r.raise_for_status()


def one(url):
    for i in range(4):
        r = requests.get(url, timeout=60, headers={"User-Agent": UA, "Accept": "application/geo+json"})
        if r.ok:
            return r.json()
        time.sleep(3 * (i + 1))
    return None


def main(out):
    # the list endpoint leaves geometry out, so each zone is fetched on its own (a few hundred)
    zones = {}
    for kind, area in SETS:
        js = get({"type": kind, "area": area})
        n = 0
        for f in js.get("features", []):
            p = f.get("properties", {})
            zid = p.get("id") or f["id"].rsplit("/", 1)[-1]
            # marine zones off WA and OR only (PZZ1xx–3xx), not California's
            if zid.startswith("PZZ") and not (100 <= int(zid[3:]) < 400):
                continue
            full = one(f["id"])
            g = _shape((full or {}).get("geometry"), eps=EPS, nd=4)
            if not g:
                continue
            key = f"{'marine' if kind in ('coastal', 'offshore') else kind}/{zid}"
            zones[key] = {"name": p.get("name"), "g": g}
            n += 1
            time.sleep(0.15)
        print(kind, area, n, file=sys.stderr)
    import os
    os.makedirs(out, exist_ok=True)
    for t in ("forecast", "county", "fire", "marine"):
        part = {k: v for k, v in zones.items() if k.startswith(t + "/")}
        with open(os.path.join(out, f"nws-zones-{t}.json"), "w") as fh:
            json.dump({"source": "api.weather.gov/zones", "zones": part}, fh, separators=(",", ":"))

if __name__ == "__main__":
    main(sys.argv[1])
