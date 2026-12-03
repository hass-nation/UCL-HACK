import sys, os, unittest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import server

TFL = [
 {"name":"Victoria","modeName":"tube","lineStatuses":[{"statusSeverity":10,"statusSeverityDescription":"Good Service"}]},
 {"name":"Central","modeName":"tube","lineStatuses":[{"statusSeverity":6,"statusSeverityDescription":"Severe Delays"}]},
 {"name":"Jubilee","modeName":"tube","lineStatuses":[{"statusSeverity":9,"statusSeverityDescription":"Minor Delays"}]},
 {"name":"Night line","modeName":"tube","lineStatuses":[{"statusSeverity":20,"statusSeverityDescription":"Service Closed"}]},
 {"name":"Elizabeth line","modeName":"elizabeth-line","lineStatuses":[{"statusSeverity":10,"statusSeverityDescription":"Good Service"}]},
 {"name":"73","modeName":"bus","lineStatuses":[{"statusSeverity":10,"statusSeverityDescription":"Good Service"}]},
]
class T(unittest.TestCase):
    def test_weather(self):
        w = server.parse_weather({"current":{"temperature_2m":8.4,"precipitation":1.2,"wind_speed_10m":22.0}})
        self.assertEqual(w, {"temp":8.4,"rain":1.2,"windKmh":22.0})
    def test_tfl(self):
        r = server.parse_tfl(TFL)
        self.assertEqual(r["tube"], 0.375)   # (0 + 1 + 0.5 + 0) / 4, closed line ignored
        self.assertEqual(r["bus"], 0.0)
        self.assertEqual(len(r["lines"]), 4)
    def test_fallback_when_offline(self):
        def boom(*a, **k): raise OSError("offline")
        server.get_json = boom; server._cache.clear()
        c = server.build_context()
        self.assertFalse(c["real"]); self.assertEqual(c["temp"], 14.0)
    def test_stale_served_on_failure(self):
        server.get_json = lambda u, timeout=6: {"current":{"temperature_2m":5,"precipitation":0,"wind_speed_10m":10}} if "meteo" in u else TFL
        server._cache.clear(); server.TTL = 0
        self.assertTrue(server.build_context()["real"])
        def boom(*a, **k): raise OSError("down")
        server.get_json = boom
        c = server.build_context()
        self.assertTrue(c["real"] and c["stale"]); self.assertEqual(c["temp"], 5.0)
if __name__ == "__main__": unittest.main()
