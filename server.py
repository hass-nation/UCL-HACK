#!/usr/bin/env python3
"""GetSetGo backend: serves the app and a live-data API. Standard library only.

  python3 server.py            ->  http://localhost:8000
  GET /api/context             live weather + TfL status (cached, with stale/fallback handling)
  GET /api/health              what the server last managed to fetch
"""
import json, os, threading, time, urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("PORT", 8000))
TTL = int(os.environ.get("CACHE_TTL", 300))  # seconds
METEO = "https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&current=temperature_2m,precipitation,wind_speed_10m"
TFL = "https://api.tfl.gov.uk/Line/Mode/tube,elizabeth-line,bus/Status"
FALLBACK = {"temp": 14.0, "rain": 0.2, "windKmh": 14.0, "tube": 0.0, "bus": 0.0}

# TfL statusSeverity -> disruption score (None = ignore, e.g. overnight "Service Closed")
GOOD = {10, 13, 14, 18, 19}
SEVERE = {1, 2, 3, 6, 16}
def severity_score(s):
    if s in GOOD: return 0.0
    if s in SEVERE: return 1.0
    if s == 20: return None
    return 0.5

def get_json(url, timeout=6):
    req = urllib.request.Request(url, headers={"User-Agent": "GetSetGo/1.0", "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode("utf-8"))

def parse_weather(j):
    c = j["current"]
    return {"temp": float(c["temperature_2m"]), "rain": float(c["precipitation"]), "windKmh": float(c["wind_speed_10m"])}

def parse_tfl(j):
    lines, tube, bus = [], [], []
    for l in j:
        statuses = l.get("lineStatuses") or []
        if not statuses: continue
        worst = max((severity_score(s.get("statusSeverity")) for s in statuses if severity_score(s.get("statusSeverity")) is not None), default=None)
        if worst is None: continue
        mode = l.get("modeName", "")
        (bus if mode == "bus" else tube).append(worst)
        if mode != "bus":
            lines.append({"name": l.get("name"), "mode": mode, "status": statuses[0].get("statusSeverityDescription"), "score": worst})
    avg = lambda a: round(sum(a) / len(a), 3) if a else None
    return {"tube": avg(tube), "bus": avg(bus), "lines": lines}

_cache, _lock = {}, threading.Lock()
def cached(key, fetch):
    """Return (data, ok, stale). Serves fresh cache, refetches when old, falls back to stale data."""
    now = time.time()
    with _lock:
        hit = _cache.get(key)
    if hit and now - hit["at"] < TTL:
        return hit["data"], True, False
    try:
        data = fetch()
        with _lock: _cache[key] = {"data": data, "at": now}
        return data, True, False
    except Exception as e:
        print(f"[{key}] fetch failed: {e}")
        if hit: return hit["data"], True, True
        return None, False, False

def build_context():
    w, w_ok, w_stale = cached("weather", lambda: parse_weather(get_json(METEO)))
    t, t_ok, t_stale = cached("tfl", lambda: parse_tfl(get_json(TFL)))
    out = dict(FALLBACK)
    if w_ok: out.update(w)
    if t_ok:
        if t["tube"] is not None: out["tube"] = t["tube"]
        if t["bus"] is not None: out["bus"] = t["bus"]
        out["lines"] = t["lines"]
    stamps = [_cache[k]["at"] for k in ("weather", "tfl") if k in _cache]
    out.update({"wOk": w_ok, "tOk": t_ok, "real": w_ok and t_ok, "stale": w_stale or t_stale,
                "fetchedAt": int(min(stamps)) if stamps else None, "via": "server"})
    return out

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def _json(self, obj, code=200):
        b = json.dumps(obj).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store"); self.send_header("Content-Length", str(len(b)))
        self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        p = self.path.split("?")[0]
        if p == "/api/context": return self._json(build_context())
        if p == "/api/health":
            c = build_context()
            return self._json({"ok": c["real"], "weather": c["wOk"], "tfl": c["tOk"], "stale": c["stale"], "fetchedAt": c["fetchedAt"], "ttl": TTL})
        if p.endswith((".py", ".pyc")) or p.startswith("/tests"): return self.send_error(404)
        return super().do_GET()
    def end_headers(self):
        if self.path.split("?")[0] in ("/sw.js", "/", "/index.html"): self.send_header("Cache-Control", "no-cache")
        super().end_headers()

if __name__ == "__main__":
    print(f"GetSetGo on http://localhost:{PORT}  (cache {TTL}s)")
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
