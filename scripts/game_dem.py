# 내 땅 키우기 : 맨땅 높이(지형)와 강·저수지·바다 자료를 받아 data/game 에 저장
#   python scripts/game_dem.py              → 아직 없는 곳만 받음 (도청 신도시는 있던 것 그대로 둠)
#   python scripts/game_dem.py pohang uljin → 고른 곳만 다시 받음
#   높이 : Mapzen Terrain Tiles (Terrarium, SRTM 등 공개 자료) · 물·산 이름 : OpenStreetMap (Geofabrik 우리나라 통파일 → 안 되면 Overpass)
#   개인정보 없음 · 인증키 없음 · 시간이 모자라면 받은 데까지 저장하고 멈춤 (한 번 더 실행하면 이어서 받음)
import io, json, math, os, subprocess, sys, tempfile, time, urllib.parse, urllib.request
from PIL import Image

OUT = 'data/game'
Z, N = 13, 3            # 타일 3×3 = 약 11.6~12km 사방 (도청 신도시와 같은 크기)
LIMIT = 13 * 60         # 이 시간(초)이 지나면 새 곳을 시작하지 않음 (Actions 제한 20분 안에 저장까지 끝나게)
T0 = time.time()

# 경북 22개 시군 (직제순) : 이름, 청사, 어림 좌표 → 실제 좌표는 OpenStreetMap 의 청사 위치로 맞춤
#   view 가 있으면 화면 가운데를 청사가 아니라 그 자리로 (울릉 : 섬이 다 들어오게)
PLACES = {
    'docheong':   {'name': '도청 신도시', 'office': '경상북도청', 'lat': 36.5760, 'lon': 128.5052},
    'pohang':     {'name': '포항시', 'office': '포항시청', 'lat': 36.0190, 'lon': 129.3435},
    'gyeongju':   {'name': '경주시', 'office': '경주시청', 'lat': 35.8562, 'lon': 129.2247},
    'gimcheon':   {'name': '김천시', 'office': '김천시청', 'lat': 36.1398, 'lon': 128.1136},
    'andong':     {'name': '안동시', 'office': '안동시청', 'lat': 36.5684, 'lon': 128.7294},
    'gumi':       {'name': '구미시', 'office': '구미시청', 'lat': 36.1195, 'lon': 128.3446},
    'yeongju':    {'name': '영주시', 'office': '영주시청', 'lat': 36.8057, 'lon': 128.6240},
    'yeongcheon': {'name': '영천시', 'office': '영천시청', 'lat': 35.9733, 'lon': 128.9386},
    'sangju':     {'name': '상주시', 'office': '상주시청', 'lat': 36.4109, 'lon': 128.1591},
    'mungyeong':  {'name': '문경시', 'office': '문경시청', 'lat': 36.5866, 'lon': 128.1868},
    'gyeongsan':  {'name': '경산시', 'office': '경산시청', 'lat': 35.8251, 'lon': 128.7415},
    'uiseong':    {'name': '의성군', 'office': '의성군청', 'lat': 36.3527, 'lon': 128.6970},
    'cheongsong': {'name': '청송군', 'office': '청송군청', 'lat': 36.4363, 'lon': 129.0571},
    'yeongyang':  {'name': '영양군', 'office': '영양군청', 'lat': 36.6667, 'lon': 129.1124},
    'yeongdeok':  {'name': '영덕군', 'office': '영덕군청', 'lat': 36.4150, 'lon': 129.3653},
    'cheongdo':   {'name': '청도군', 'office': '청도군청', 'lat': 35.6473, 'lon': 128.7340},
    'goryeong':   {'name': '고령군', 'office': '고령군청', 'lat': 35.7260, 'lon': 128.2629},
    'seongju':    {'name': '성주군', 'office': '성주군청', 'lat': 35.9190, 'lon': 128.2830},
    'chilgok':    {'name': '칠곡군', 'office': '칠곡군청', 'lat': 35.9955, 'lon': 128.4015},
    'yecheon':    {'name': '예천군', 'office': '예천군청', 'lat': 36.6577, 'lon': 128.4529},
    'bonghwa':    {'name': '봉화군', 'office': '봉화군청', 'lat': 36.8932, 'lon': 128.7325},
    'uljin':      {'name': '울진군', 'office': '울진군청', 'lat': 36.9930, 'lon': 129.4004},
    'ulleung':    {'name': '울릉군', 'office': '울릉군청', 'lat': 37.4845, 'lon': 130.9057, 'view': [37.5030, 130.8620]},
}
# 받는 쪽이 누군지 밝힘 (브라우저인 척하면 Overpass 가 406 으로 거절함)
UA = {'User-Agent': 'naeddang-grow/1.1 (public non-commercial game; https://github.com/ssemtke25-png/grow)', 'Accept': 'application/json, */*'}
# 우리나라 지도 자료 통파일 (약 280MB · 하루 한 번 새로 나옴) : 여기서 22곳을 한꺼번에 잘라 냄
PBF = ['https://download.geofabrik.de/asia/south-korea-latest.osm.pbf', 'https://download.geofabrik.de/asia/south-korea/south-korea-latest.osm.pbf']
HOSTS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter',
         'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']


def get(url, data=None, tries=4, timeout=40):
    last = None
    for t in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=UA), timeout=timeout) as r: return r.read()
        except Exception as e:
            last = e
            if t < tries - 1: time.sleep(3 + 5 * t)
    raise RuntimeError(f'받기 실패 {url[:80]} : {last}')


FAIL = [0]              # 물 자료 서버가 잇따라 모두 실패한 횟수 (2번이면 이번 실행에서는 높이만 받음)


def overpass(q, note):
    if FAIL[0] >= 2: raise RuntimeError('물 자료 서버가 쉬는 중')
    why, t1 = '', time.time()
    for k, host in enumerate(list(HOSTS)):
        txt = b''
        if time.time() - t1 > 110: break
        try:
            txt = get(host, data=('data=' + urllib.parse.quote(q)).encode(), tries=1 if k else 2, timeout=60)
            j = json.loads(txt)
            if j.get('remark') and not j.get('elements'): raise RuntimeError(j['remark'][:100])
            FAIL[0] = 0
            if k: HOSTS.insert(0, HOSTS.pop(HOSTS.index(host)))   # 잘 되는 곳을 다음부터 먼저
            return j.get('elements', [])
        except Exception as e:
            why = str(e)[:110]; head = txt[:120].decode('utf-8', 'replace').replace('\n', ' ') if txt else ''
            print(f'  {note} 실패 :', host.split('/')[2], why, ('· 받은 내용 : ' + head) if head else ''); time.sleep(4)
    FAIL[0] += 1
    raise RuntimeError(why)


def tile_xy(lat, lon, z):
    n = 2 ** z; r = math.radians(lat)
    return (lon + 180) / 360 * n, (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * n


def tile_lon(x, z): return x / 2 ** z * 360 - 180
def tile_lat(y, z): return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / 2 ** z))))
def dist(a, b): return math.hypot((a[0] - b[0]) * 111320, (a[1] - b[1]) * 111320 * math.cos(math.radians(a[0])))


# 여러 토막으로 나뉜 강·호수 테두리를 이어 닫힌 고리로 (토막마다 따로 칠하면 모양이 깨짐)
def rings(parts):
    P = [list(p) for p in parts if len(p) > 1]; out = []
    while P:
        r = P.pop(0)
        while r[0] != r[-1]:
            for k, q in enumerate(P):
                if q[0] == r[-1]: r += q[1:]; P.pop(k); break
                if q[-1] == r[-1]: r += q[::-1][1:]; P.pop(k); break
                if q[-1] == r[0]: r = q[:-1] + r; P.pop(k); break
                if q[0] == r[0]: r = q[::-1][:-1] + r; P.pop(k); break
            else: break
        if len(r) > 3: out.append(r)
    return out


# 거의 곧은 곳의 점을 솎음 (약 2.5m 안쪽 차이)
def thin(pts, tol=2.5):
    if len(pts) < 4: return pts
    k = math.cos(math.radians(pts[0][0])) * 111320; P = [(a[1] * k, a[0] * 111320) for a in pts]
    keep = {0, len(P) - 1}; st = [(0, len(P) - 1)]
    while st:
        a, b = st.pop(); ax, ay = P[a]; dx, dy = P[b][0] - ax, P[b][1] - ay; L = math.hypot(dx, dy); best, bi = tol, 0
        for i in range(a + 1, b):
            x, y = P[i][0] - ax, P[i][1] - ay
            d = abs(x * dy - y * dx) / L if L > .01 else math.hypot(x, y)
            if d > best: best, bi = d, i
        if bi: keep.add(bi); st += [(a, bi), (bi, b)]
    return [pts[i] for i in sorted(keep)]


def pt(a): return [round(a['lat'], 5), round(a['lon'], 5)]


# ── 통파일에서 잘라 내기 ──
def clip_line(P, b):   # 네모(남,서,북,동) 안을 지나는 토막만
    Q = [P[0]]
    for a in P[1:]:   # 아주 긴 토막은 나눠서 (양 끝이 모두 네모 밖이어도 가운데가 안을 지날 수 있음)
        n = int(max(abs(a[0] - Q[-1][0]), abs(a[1] - Q[-1][1])) / .004) + 1; c = Q[-1]
        Q += [[c[0] + (a[0] - c[0]) * i / n, c[1] + (a[1] - c[1]) * i / n] for i in range(1, n + 1)]
    P = Q; S, W, N_, E_ = b; ins = [S <= a[0] <= N_ and W <= a[1] <= E_ for a in P]; out, cur = [], []
    for i, a in enumerate(P):
        if ins[i] or (i and ins[i - 1]) or (i + 1 < len(P) and ins[i + 1]): cur.append(a)
        elif cur: out.append(cur); cur = []
    if cur: out.append(cur)
    return [c for c in out if len(c) > 1]


def clip_poly(P, b):   # 네모로 자른 면 (Sutherland-Hodgman)
    S, W, N_, E_ = b
    for ax, lim, sg in ((0, S, 1), (0, N_, -1), (1, W, 1), (1, E_, -1)):
        out = []; n = len(P)
        for i in range(n):
            a, c = P[i], P[(i + 1) % n]; da, dc = (a[ax] - lim) * sg, (c[ax] - lim) * sg
            if da >= 0: out.append(a)
            if da * dc < 0: t = da / (da - dc); out.append([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t])
        P = out
        if len(P) < 3: return []
    return P


def area_m2(P):
    k = 111320 * math.cos(math.radians(P[0][0])); return abs(sum(P[i][1] * P[i - 1][0] - P[i - 1][1] * P[i][0] for i in range(len(P)))) / 2 * 111320 * k


def rnd(P): return [[round(a[0], 5), round(a[1], 5)] for a in P]


def download(fn):
    last = None
    for u in PBF:
        for t in range(2):
            try:
                t1, got, mark = time.time(), 0, 0
                with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA['User-Agent']}), timeout=60) as r, open(fn, 'wb') as f:
                    while True:
                        c = r.read(1 << 20)
                        if not c: break
                        f.write(c); got += len(c)
                        if got - mark > 60e6: mark = got; print(f'  지도 자료 {got / 1e6:.0f}MB 받음 ({time.time() - t1:.0f}초)', flush=True)
                if got < 1e6: raise RuntimeError(f'파일이 너무 작음 {got}')
                print(f'  지도 자료 다 받음 : {got / 1e6:.0f}MB · {time.time() - t1:.0f}초', flush=True); return
            except Exception as e: last = e; print('  지도 자료 받기 실패 :', u.split('/')[2], str(e)[:90], flush=True); time.sleep(5)
    raise RuntimeError(f'통파일을 못 받음 {last}')


def near(lat, lon):   # 어림 자리 둘레 (청사 위치가 조금 달라져도 되게 넉넉히)
    h = 9500 / 111320; w = h / math.cos(math.radians(lat)); return [lat - h, lon - w, lat + h, lon + w]


def extract(keys, fn=None):   # {곳: {'office':[...], 'lines':[...], 'polys':[...], 'coast':[...], 'peaks':[...]}}
    try: import osmium
    except ImportError:
        subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', 'osmium'], check=True); import importlib; importlib.invalidate_caches(); import osmium
    tmp = fn or os.path.join(tempfile.gettempdir(), 'korea.osm.pbf')
    if not fn: download(tmp)
    t1 = time.time(); B = {k: near(*(PLACES[k].get('view') or (PLACES[k]['lat'], PLACES[k]['lon']))) for k in keys}
    R = {k: {'office': [], 'lines': [], 'polys': [], 'coast': [], 'peaks': []} for k in keys}
    def hit(P):   # 이 모양이 걸치는 곳들
        s, n, w, e = min(a[0] for a in P), max(a[0] for a in P), min(a[1] for a in P), max(a[1] for a in P)
        return [k for k, b in B.items() if n >= b[0] and s <= b[2] and e >= b[1] and w <= b[3]]
    F = osmium.filter.KeyFilter('natural', 'waterway', 'amenity', 'office')
    fp = osmium.FileProcessor(tmp).with_areas(F).with_filter(F); cnt = 0
    def loc(o): return [[a.lat, a.lon] for a in o if a.location.valid()]
    for o in fp:
        t = o.tags; nm = t.get('name', ''); cnt += 1
        gov = t.get('amenity') == 'townhall' or t.get('office') == 'government'
        if o.is_node():
            if t.get('natural') == 'peak' and nm:
                try: ele = round(float(str(t.get('ele', '0')).replace(',', '').split()[0].rstrip('m') or 0))
                except Exception: ele = 0
                for k in hit([[o.lat, o.lon]]): R[k]['peaks'].append([nm, round(o.lat, 5), round(o.lon, 5), ele])
            elif gov and nm:
                for k in hit([[o.lat, o.lon]]): R[k]['office'].append((nm, t.get('amenity') == 'townhall', o.lat, o.lon))
        elif o.is_way():
            ww = t.get('waterway')
            if ww in ('river', 'stream', 'canal') and t.get('tunnel') not in ('yes', 'culvert'):
                P = loc(o.nodes)
                if len(P) > 1:
                    for k in hit(P): R[k]['lines'].append((ww, nm, P))
            elif t.get('natural') == 'coastline':
                P = loc(o.nodes)
                if len(P) > 1:
                    for k in hit(P): R[k]['coast'].append(P)
        elif o.is_area():
            wet = t.get('natural') == 'water' or t.get('waterway') == 'riverbank'
            if not wet and not (gov and nm): continue
            for ring in o.outer_rings():
                P = loc(ring)
                if len(P) < 4: continue
                ks = hit(P)
                if not ks: continue
                if wet:
                    H = [loc(q) for q in o.inner_rings(ring)]
                    for k in ks: R[k]['polys'].append((nm, P, H))
                else:
                    c = [sum(a[0] for a in P) / len(P), sum(a[1] for a in P) / len(P)]
                    for k in ks: R[k]['office'].append((nm, t.get('amenity') == 'townhall', *c))
    print(f'  지도 자료에서 골라냄 : {cnt}개 살펴봄 · {time.time() - t1:.0f}초', flush=True)
    if not fn: os.remove(tmp)
    return R


def office_of(p, L):
    best = None
    for nm, th, la, lo in L:
        if p['office'] not in nm: continue
        s = dist((p['lat'], p['lon']), (la, lo)) - (3000 if th else 0) - (4000 if nm == p['office'] else 0)
        if best is None or s < best[0]: best = (s, round(la, 6), round(lo, 6))
    return best and best[1:]


def cut(r, S, W, N_, E_):   # 화면 네모(조금 넉넉히)에 맞춰 자르고 점을 솎음
    b = [S - .004, W - .005, N_ + .004, E_ + .005]; w, coast = {'lines': [], 'polys': [], 'names': [], 'holes': []}, []
    for ww, nm, P in r['lines']:
        for c in clip_line(P, b):
            ln = {'w': 7 if any(k in nm for k in ('낙동', '형산강', '금호강')) else 4 if ww == 'river' else 1.3, 'pts': rnd(thin(c))}
            if nm: ln['n'] = nm
            w['lines'].append(ln)
    for nm, P, H in r['polys']:
        c = clip_poly(P[:-1] if P[0] == P[-1] else P, b)
        if len(c) < 3 or area_m2(c) < 400: continue
        hs = [h for h in (clip_poly(q[:-1], b) for q in H) if len(h) > 2 and area_m2(h) > 1500]
        w['polys'].append(rnd(thin(c))); w['names'].append(nm); w['holes'].append([rnd(thin(h)) for h in hs])
    for P in r['coast']: coast += [rnd(thin(c)) for c in clip_line(P, b)]
    peaks = [a for a in r['peaks'] if S <= a[1] <= N_ and W <= a[2] <= E_]
    return w, coast, sorted(peaks, key=lambda a: -a[3])[:40]


def office(p):   # 청사 실제 위치 : 이름이 맞는 관공서 가운데 어림 좌표에서 가장 가까운 곳
    q = (f'[out:json][timeout:40];(nwr["name"~"{p["office"]}"](around:6000,{p["lat"]},{p["lon"]}););out center tags;')
    best = None
    for e in overpass(q, '청사 위치'):
        c = e.get('center') or ({'lat': e['lat'], 'lon': e['lon']} if 'lat' in e else None); t = e.get('tags') or {}
        if not c: continue
        exact = t.get('name') == p['office']; gov = t.get('amenity') == 'townhall' or t.get('office') == 'government' or t.get('building') in ('public', 'government', 'civic')
        if not (exact or gov) or t.get('highway') or t.get('public_transport'): continue
        s = dist((p['lat'], p['lon']), (c['lat'], c['lon'])) - (3000 if t.get('amenity') == 'townhall' else 0) - (2000 if exact else 0)
        if best is None or s < best[0]: best = (s, round(c['lat'], 6), round(c['lon'], 6))
    return best and best[1:]


def terrain(key, p, lat, lon):   # 가운데를 (lat,lon) 에 맞춰 잘라 냄
    fx, fy = tile_xy(lat, lon, Z); ox, oy = round((fx - N / 2) * 256), round((fy - N / 2) * 256)
    i0, j0, i1, j1 = ox // 256, oy // 256, (ox + 256 * N - 1) // 256, (oy + 256 * N - 1) // 256
    big = Image.new('RGB', (256 * (i1 - i0 + 1), 256 * (j1 - j0 + 1)))
    for j in range(j0, j1 + 1):
        for i in range(i0, i1 + 1):
            b = get(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{i}/{j}.png')
            big.paste(Image.open(io.BytesIO(b)).convert('RGB'), (256 * (i - i0), 256 * (j - j0)))
    x, y = ox - i0 * 256, oy - j0 * 256; big = big.crop((x, y, x + 256 * N, y + 256 * N))
    return big, ox / 256, oy / 256


def heights(im):
    px = im.load(); W = im.size[0]
    return [[px[x, y][0] * 256 + px[x, y][1] + px[x, y][2] / 256 - 32768 for x in range(0, W, 4)] for y in range(0, W, 4)]


def features(S, W, N_, E_):   # 강·호수·바닷가·산 이름
    bb = f'{S:.6f},{W:.6f},{N_:.6f},{E_:.6f}'
    q = (f'[out:json][timeout:90];(way["waterway"~"^(river|stream|canal)$"]({bb});way["natural"="water"]({bb});relation["natural"="water"]({bb});'
         f'way["waterway"="riverbank"]({bb});relation["waterway"="riverbank"]({bb});way["natural"="coastline"]({bb});node["natural"="peak"]["name"]({bb}););out geom;')
    w, coast, peaks = {'lines': [], 'polys': [], 'names': []}, [], []
    for el in overpass(q, '강·호수 자료'):
        t = el.get('tags') or {}; nm = t.get('name', '')
        if el['type'] == 'node':
            try: ele = round(float(str(t.get('ele', '0')).replace(',', '').split()[0].rstrip('m') or 0))
            except Exception: ele = 0
            peaks.append([nm, round(el['lat'], 5), round(el['lon'], 5), ele]); continue
        if t.get('natural') == 'coastline': coast.append(thin([pt(a) for a in el.get('geometry') or [] if a])); continue
        if el['type'] == 'relation':
            parts = [[pt(a) for a in m['geometry'] if a] for m in el.get('members', []) if m.get('role') in ('outer', '') and m.get('geometry')]
            for r in rings(parts): w['polys'].append(thin(r)); w['names'].append(nm)
            continue
        pts = thin([pt(a) for a in el.get('geometry') or [] if a])
        if len(pts) < 2: continue
        if t.get('natural') == 'water' or t.get('waterway') == 'riverbank':
            if len(pts) > 3: w['polys'].append(pts); w['names'].append(nm)
        else:
            ln = {'w': 7 if any(k in nm for k in ('낙동', '형산강', '금호강')) else 4 if t.get('waterway') == 'river' else 1.3, 'pts': pts}
            if nm: ln['n'] = nm
            w['lines'].append(ln)
    return w, coast, sorted(peaks, key=lambda a: -a[3])[:40]


def one(key, p, ex=None):
    old = {}
    try: old = json.load(open(f'{OUT}/{key}.json', encoding='utf-8'))
    except Exception: pass
    pos = None
    if ex: pos = office_of(p, ex['office'])
    else:
        try: pos = office(p)
        except Exception as e: print('  청사 위치 못 받음 → 어림 좌표로 :', str(e)[:90])
    lat, lon = pos or (p['lat'], p['lon']); off = dist((p['lat'], p['lon']), (lat, lon))
    print(f'{p["name"]} : {p["office"]} {lat}, {lon} ' + (f'(어림 좌표와 {off:.0f}m 차이)' if pos else '(어림 좌표)'))
    v = p.get('view') or (lat, lon); fx, fy = tile_xy(*v, Z); tx0, ty0 = round((fx - N / 2) * 256) / 256, round((fy - N / 2) * 256) / 256
    if old.get('tx0') == tx0 and old.get('ty0') == ty0 and os.path.exists(f'{OUT}/{key}_dem.png'): im = Image.open(f'{OUT}/{key}_dem.png').convert('RGB')   # 높이는 전에 받은 것 그대로
    else: im, tx0, ty0 = terrain(key, p, *v); im.save(f'{OUT}/{key}_dem.png', optimize=True)
    W, E_, N_, S = tile_lon(tx0, Z), tile_lon(tx0 + N, Z), tile_lat(ty0, Z), tile_lat(ty0 + N, Z)
    H = heights(im); fl = [h for r in H for h in r]; step = 4 * 156543.03 * math.cos(math.radians(lat)) / 2 ** Z
    ok = tot = sea = 0
    for a in range(1, len(H) - 1):
        for b in range(1, len(H) - 1):
            tot += 1
            if H[a][b] <= 0: sea += 1; continue
            if math.hypot(H[a][b + 1] - H[a][b - 1], H[a + 1][b] - H[a - 1][b]) / (2 * step) < .32: ok += 1
    print(f'  높이 {min(fl):.0f}~{max(fl):.0f}m · 지을 수 있는 비탈 {ok / tot * 100:.0f}% · 0m 이하 {sea / tot * 100:.0f}%')
    good = True
    if ex:
        water, coast, peaks = cut(ex, S, W, N_, E_)
        if not water['lines'] and not water['polys']: good = False; print('  이상함 : 강·호수가 하나도 없음')
    else:
        try: water, coast, peaks = features(S, W, N_, E_)
        except Exception as e:
            print('  강·호수 자료 못 받음 (다음 실행 때 다시 받음) :', str(e)[:90]); good = False
            water, coast, peaks = old.get('water') or {'lines': [], 'polys': [], 'names': []}, old.get('coast') or [], old.get('peaks') or []
    print(f'  강·하천 {len(water["lines"])}줄 · 호수·강 면 {len(water["polys"])}개 · 바닷가 {len(coast)}줄 · 산 이름 {len(peaks)}개')
    json.dump({'name': p['name'], 'office': p['office'], 'center': [lat, lon], 'z': Z, 'n': N, 'tx0': tx0, 'ty0': ty0, 'made': time.strftime('%Y-%m-%d'),
               'ok': good, 'flat': round(ok / tot, 3), 'hmin': round(min(fl)), 'hmax': round(max(fl)), 'water': water, 'coast': coast, 'peaks': peaks},
              open(f'{OUT}/{key}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return good


def have(key):
    try: d = json.load(open(f'{OUT}/{key}.json', encoding='utf-8'))
    except Exception: return False
    return os.path.exists(f'{OUT}/{key}_dem.png') and d.get('ok', True)


def main():
    os.makedirs(OUT, exist_ok=True); pick = [a for a in sys.argv[1:] if a in PLACES]
    todo = pick or [k for k in PLACES if not have(k)]; bad = []
    print(f'받을 곳 {len(todo)}개 :', ' '.join(PLACES[k]['name'] for k in todo) or '없음')
    EX = {}
    if todo:
        try: EX = extract(todo)
        except Exception as e: print('통파일로는 못 받아 Overpass 로 해 봅니다 :', str(e)[:120], flush=True)
    for q, key in enumerate(todo):
        if time.time() - T0 > LIMIT: bad += todo[q:]; print('시간이 다 되어 여기까지만 저장합니다'); break
        try:
            if not one(key, PLACES[key], EX.get(key)): bad.append(key)
        except Exception as e: print(f'{PLACES[key]["name"]} 실패 :', str(e)[:140]); bad.append(key)
        if not EX: time.sleep(3)
    L = []
    for key, p in PLACES.items():   # 맵 고르는 화면에서 쓸 목록
        try: d = json.load(open(f'{OUT}/{key}.json', encoding='utf-8'))
        except Exception: continue
        if os.path.exists(f'{OUT}/{key}_dem.png'): L.append({'key': key, 'name': p['name'], 'office': p['office'], 'center': d['center'], 'flat': d.get('flat'), 'hmin': d.get('hmin'), 'hmax': d.get('hmax'), 'sea': bool(d.get('coast'))})
    json.dump(L, open(f'{OUT}/places.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'\n모두 {len(L)}곳 준비됨 · 남은 곳 {len(bad)}개', ' '.join(PLACES[k]['name'] for k in bad), '→ 한 번 더 실행하면 남은 곳만 받습니다' if bad else '')


if __name__ == '__main__': main()
