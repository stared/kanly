# /// script
# requires-python = ">=3.12"
# dependencies = ["numpy==2.3.4", "fonttools==4.69.1", "scipy==1.16.3", "shapely==2.1.2", "pillow==12.0.0"]
# ///
# hand.txt -> hand.json (Q written as C, nothing else changed), and a check of each hand-written stroke against the
# ink: at nine places along it, how far to the side the middle of the ink is (+ right of the way it goes, - left;
# '.' within 0.6, 'x' no ink there), and how far its two ends are from the edge of the ink ahead of them.
import sys, json, re
sys.path.insert(0, 'scripts')
import numpy as np, klee_lines as K
src, out = sys.argv[1], sys.argv[2]
only = sys.argv[3] if len(sys.argv) > 3 else None
f = K.Font('data/raw/fonts/KleeOne.ttf')
res = {}
blocks = [b for b in re.split(r'\n\s*\n', '\n'.join(l for l in open(src).read().split('\n') if not l.startswith('#'))) if b.strip()]
num = lambda s: [float(x) for x in re.findall(r'-?\d+\.?\d*', s)]
for b in blocks:
    lines = b.strip().split('\n'); ch, w = lines[0].split(); ds, ts, es = [], '', []
    for l in lines[1:]:
        kind, path = l.split(' ', 1); es.append(kind[1] if len(kind) > 1 else ' '); kind = kind[0]; cur = None; d = ''
        for op, args in re.findall(r'([MLQC])([^MLQC]*)', path):
            v = np.array(num(args)).reshape(-1, 2)
            if op == 'Q':
                q, e = v; c1, c2 = cur + 2 / 3 * (q - cur), e + 2 / 3 * (q - e); v = np.array([c1, c2, e]); op = 'C'
            d += op + ' '.join(f'{round(float(x), 1):g},{round(float(y), 1):g}' for x, y in v); cur = v[-1]
        ds.append(d); ts += kind
    res[ch] = {'d': ds, 't': ts, 'w': float(w), 'e': ''.join(es)}
json.dump(res, open(out, 'w'), ensure_ascii=False)
for ch, g in res.items():
    if only and ch not in only: continue
    mask, D = K.raster(f.glyph(ch)); print(ch)
    for d, t in zip(g['d'], g['t']):
        s = K.sample_path(d, 0.5); n = len(s); offs = np.arange(-4, 4.01, 0.25); row = []
        for i in np.linspace(3, n - 4, 9).astype(int):
            tg = s[min(n - 1, i + 3)] - s[max(0, i - 3)]; tg /= max(1e-9, np.hypot(*tg)); nr = np.array([-tg[1], tg[0]])
            v = K.at(D, s[i] + offs[:, None] * nr)
            if v.max() < 0.8: row.append('   x'); continue
            best = offs[np.abs(v - v.max()) < 0.12]; o = best[np.argmin(np.abs(best))]   # the nearest place that is the middle
            row.append('   .' if abs(o) <= 0.6 else f'{o:+4.1f}')
        ends = []
        for q in (s, s[::-1]):
            u = q[0] - q[4]; u /= max(1e-9, np.hypot(*u)); st = np.arange(0, 12, 0.25); on = K.at(D, q[0] + st[:, None] * u) > 0.05
            ends.append(float(st[np.argmin(on)]) if not on.all() else 12.0)
        w_ = g['w']; u = s[-1] - s[-5]; lean = 0.86 + 0.10 * abs(u[1]) / max(1e-9, np.hypot(*u)); want = 0.53 * 0.94 * w_ / 2 if t in '㇒㇓㇇㇚㇆㇟㇖㇁㇂㇃㇈㇉' else 0.55 * lean * w_ / 2 if t == '㇏' else 1.35 * lean * w_ / 2 if t == '㇔' else lean * w_ / 2
        print(f'  {t} side:{"".join(row)}   ink ahead of start {ends[0]:.1f}, of end {ends[1]:.1f} (the brush reaches {want:.1f})')
