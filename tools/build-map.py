# Builds data/map-ist.js: the drawn Istanbul map (land, districts, green areas, main roads, bridges).
# Source data: OpenStreetMap contributors (ODbL), via the public repos
#   ozanyerli/istanbul-districts-geojson (district borders) and FTKomiro/istanbul-major-roads-geojson (major roads).
# Run: python3 tools/build-map.py <districts.json> <roads.geojson>   (needs: pip install shapely)
import json, sys, math
from shapely.geometry import shape, box, Point, LineString, MultiLineString
from shapely.ops import unary_union, linemerge

LO0, LO1, LA0, LA1 = 28.78, 29.28, 40.935, 41.262     # map frame
W = 1000
K = math.cos(math.radians((LA0 + LA1) / 2))
H = round(W * (LA1 - LA0) / ((LO1 - LO0) * K))
FR = box(LO0 - .02, LA0 - .02, LO1 + .02, LA1 + .02)

def xy(lo, la): return ((lo - LO0) / (LO1 - LO0) * W, (LA1 - la) / (LA1 - LA0) * H)

def ring(coords, closed=True):
    pts, last = [], None
    for lo, la in coords:
        x, y = xy(lo, la); p = (round(x, 1), round(y, 1))
        if p != last: pts.append(p); last = p
    if len(pts) < 2: return ""
    s = "M" + " ".join(f"{a:g} {b:g}" for a, b in pts[:1]) + "L" + " ".join(f"{a:g} {b:g}" for a, b in pts[1:])
    return s + ("Z" if closed else "")

def poly_path(g, tol):
    g = g.simplify(tol, preserve_topology=True)
    out = []
    for p in getattr(g, "geoms", [g]):
        if p.is_empty or p.geom_type != "Polygon": continue
        if p.area < (tol * 3) ** 2: continue
        out.append(ring(p.exterior.coords))
        out += [ring(i.coords) for i in p.interiors if i.length > tol * 20]
    return "".join(out)

def line_path(g, tol):
    g = g.simplify(tol)
    out = []
    for l in getattr(g, "geoms", [g]):
        if l.geom_type == "LineString" and l.length > tol * 2: out.append(ring(l.coords, False))
    return "".join(out)

dj = json.load(open(sys.argv[1]))
dist = [(f["properties"]["name"], shape(f["geometry"]).buffer(0)) for f in dj["features"]]
land = unary_union([g for _, g in dist]).intersection(FR)
T = .0009
out = {"w": W, "h": H, "lo": [LO0, LO1], "la": [LA0, LA1]}
out["land"] = poly_path(land, T)
# inner district borders only (shared edges), clipped to the frame
borders = unary_union([g.boundary for _, g in dist]).intersection(land.buffer(-.0015))
out["dist"] = line_path(borders, T * 1.3)
# district label points
cent = {}
for n, g in dist:
    c = g.intersection(FR)
    if not c.is_empty and c.area > 1e-5:
        p = c.representative_point(); cent[n] = [round(v, 1) for v in xy(p.x, p.y)]
out["dc"] = cent

# green areas: big forests and well-known parks, cut to the land so coasts stay clean
blobs = [((28.965, 41.19), .055), ((29.0, 41.205), .04), ((28.915, 41.16), .035), ((29.17, 41.17), .06), ((29.22, 41.13), .05),
         ((29.12, 41.2), .035), ((28.985, 41.175), .012), ((29.08, 41.05), .012), ((29.17, 41.09), .025)]
parks = [((29.012, 41.049), .0045), ((29.053, 41.108), .0045), ((28.981, 41.013), .0028), ((28.995, 41.044), .003),
         ((29.045, 41.025), .004), ((29.068, 41.027), .004), ((29.03, 41.035), .003), ((29.06, 40.977), .003), ((28.99, 41.12), .006)]
import random; random.seed(7)
def lumpy(c, r):   # a soft, organic patch instead of a plain circle
    pts = [Point(c).buffer(r * .55, 10)]
    for _ in range(26):
        t = random.uniform(0, 6.283); d = random.uniform(.25, .85) * r
        pts.append(Point(c[0] + math.cos(t) * d, c[1] + math.sin(t) * d * .8).buffer(r * random.uniform(.22, .4), 8))
    return unary_union(pts)
green = unary_union([lumpy(c, r) for c, r in blobs]).intersection(land.buffer(-.004))
out["green"] = poly_path(green, T * 2)
out["park"] = poly_path(unary_union([Point(c).buffer(r, 8) for c, r in parks]).intersection(land), T)

rj = json.load(open(sys.argv[2]))
cls = {"motorway": "m", "trunk": "t", "primary": "p"}
lines = {"m": [], "t": [], "p": []}
bridges = []
for f in rj["features"]:
    h = f["properties"].get("highway"); k = cls.get(h)
    if not k: continue
    g = shape(f["geometry"])
    if not g.intersects(FR): continue
    if f["properties"].get("bridge") == "yes" and k in "mt" and g.length > .006: bridges.append(g)
    lines[k].append(g)
tol = {"m": T * 1.2, "t": T * 1.4, "p": T * 1.8}
for k, v in lines.items():
    u = unary_union(v).intersection(FR)
    if u.geom_type == "MultiLineString": u = linemerge(u)
    if k == "p":   # keep only the longer primary roads so the map stays light
        u = MultiLineString([l for l in getattr(u, "geoms", [u]) if l.geom_type == "LineString" and l.length > .008])
    out["r" + k] = line_path(u, tol[k])
out["br"] = line_path(unary_union(bridges).intersection(FR), T) if bridges else ""

js = "/* Istanbul map layers, built by tools/build-map.py. Map data © OpenStreetMap contributors (ODbL) */\nwindow.FI_MAP=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
open("data/map-ist.js", "w").write(js)
print("H", H, "bytes", len(js), {k: len(v) for k, v in out.items() if isinstance(v, str)})
