from briefing import trends

DOC = {
    "dates": ["2026-11-07", "2026-11-08", "2026-11-09"],
    "regions": [{"id": "wwa", "name": "Western Washington"}],
    "points": [{"name": "Pass", "kind": "pass", "region": "wwa"}, {"name": "Town", "kind": "lowland", "region": "wwa"},
               {"name": "Coast", "kind": "coast", "region": "wwa"}],
    "models": [
        {"label": "A", "data": {"Pass": {"snowfall_sum": [1, 2, 3], "precipitation_sum": [1, 1, 1]},
                                "Town": {"precipitation_sum": [0.5, 0.5, 0], "wind_gusts_10m_max": [30, 40, 20], "temperature_2m_max": [50, 52, 54], "temperature_2m_min": [40, 40, 40]},
                                "Coast": {"precipitation_sum": [1, 0, 0], "wind_gusts_10m_max": [45, 35, 30], "temperature_2m_max": [48, 50, 52], "temperature_2m_min": [42, 42, 42]}}},
        {"label": "B", "data": {"Pass": {"snowfall_sum": [0, 0, None], "precipitation_sum": [0, 0, None]},
                                "Town": {"precipitation_sum": [0, 0, None], "wind_gusts_10m_max": [25, 30, None], "temperature_2m_max": [51, 51, None], "temperature_2m_min": [41, 41, None]},
                                "Coast": {"precipitation_sum": [0, 0, None], "wind_gusts_10m_max": [35, 30, None], "temperature_2m_max": [49, 49, None], "temperature_2m_min": [43, 43, None]}}},
    ],
}
WINS = [{"days": 2, "label": "Next 48 hours"}, {"days": 3, "label": "Next 3 days"}]


def test_points_and_regions():
    w2, w3 = trends.summarize(DOC, WINS)["windows"]
    assert w2["points"]["Town"]["gust"] == {"median": 35.0, "lo": 30.0, "hi": 40.0, "n": 2}
    assert w2["points"]["Pass"]["snow"]["median"] == 1.5
    assert w3["points"]["Pass"]["snow"]["n"] == 1                   # B stops after day 2
    r = w2["regions"]["wwa"]
    assert (r["gust"]["lo"], r["gust"]["hi"]) == (35, 45)          # the strongest lowland/coastal gust in each model
    assert "snow" not in r                                         # no lowland snow series here
    assert w2["regions"]["cascades"]["snow"]["median"] == 1.5      # the passes are their own group
    assert r["tmax"]["median"] == 50                               # lowland and coastal average


def test_compare_same_dates():
    prev = {**DOC, "dates": ["2026-11-06", "2026-11-07", "2026-11-08"],
            "models": [{"label": "A", "data": {"Pass": {"snowfall_sum": [9, 0, 0]}}}]}
    w = trends.compare(DOC, prev, WINS)["windows"][0]
    assert w["overlapDays"] == 2
    assert w["points"]["Pass"]["snow"] == {"now": 1.5, "prev": 0.0, "delta": 1.5}
    assert w["regions"]["cascades"]["snow"]["delta"] == 1.5


def test_other_group_for_locations_outside_regions():
    doc = {**DOC, "points": DOC["points"] + [{"name": "Whistler", "kind": "pass", "region": None, "zone": "Southwest BC"}],
           "models": [{"label": "A", "data": {**DOC["models"][0]["data"], "Whistler": {"snowfall_sum": [4, 4, 4]}}}]}
    w2 = trends.summarize(doc, WINS)["windows"][0]
    assert w2["regions"]["other"]["snow"]["median"] == 8
    assert "precip" not in w2["regions"]["other"]       # Whistler has no precip series here


def test_history_over_shared_dates():
    older = {**DOC, "meta": {"issued": "2026-11-05T12:00:00"}, "dates": ["2026-11-05", "2026-11-06", "2026-11-07"],
             "models": [{"label": "A", "data": {"Pass": {"snowfall_sum": [5, 5, 2]}}}]}
    newer = {**DOC, "meta": {"issued": "2026-11-06T12:00:00"}, "dates": ["2026-11-06", "2026-11-07", "2026-11-08"],
             "models": [{"label": "A", "data": {"Pass": {"snowfall_sum": [5, 3, 4]}}}]}
    now = {**DOC, "meta": {"issued": "2026-11-07T12:00:00"}}
    h = trends.history(now, [older, newer], WINS, min_share=0.3)["windows"][0]
    # 48 h window is 11/7-11/8; the older run only covers 11/7, so all three use just 11/7
    assert (h["from"], h["to"], h["nDays"]) == ("2026-11-07", "2026-11-07", 1)
    assert h["regions"]["cascades"]["snow"] == [2.0, 3.0, 0.5]       # today: median of A 1 and B 0
    h2 = trends.history(now, [older, newer], WINS, min_share=0.75)["windows"][0]
    assert len(h2["runs"]) == 2                                  # the older run shares too few dates


def test_highs_skip_a_partial_first_day():
    # an 06Z edition: the first day is its last few hours, with a low but no high
    doc = {"meta": {"firstDayHours": 6}, "dates": ["2026-11-14", "2026-11-15", "2026-11-16"],
           "regions": [], "points": [{"name": "A", "kind": "lowland"}],
           "models": [{"label": "m", "data": {"A": {"temperature_2m_max": [None, 50, 54], "temperature_2m_min": [48, 40, 42],
                                                  "precipitation_sum": [0.1, 0.2, 0.3]}}}]}
    from briefing import trends
    pt = trends.summarize(doc, [{"days": 3, "label": "x"}])["windows"][0]["points"]["A"]
    assert pt["tmax"]["median"] == 52 and pt["tmin"]["median"] == 41
    assert abs(pt["precip"]["median"] - 0.6) < 1e-9          # totals still count the partial day
