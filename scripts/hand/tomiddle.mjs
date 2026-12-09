// A stroke that ends on another, or sets off from inside one, is written to the MIDDLE line of that stroke, not to
// its edge: its own rounded end is then inside the other stroke, and where the two meet their edges cross cleanly.
// usage: node tomiddle.mjs in.json out.json [chars]
import { readFileSync, writeFileSync } from 'node:fs'
const [src, out, chars] = process.argv.slice(2), G = JSON.parse(readFileSync(src, 'utf8'))
const parse = d => [...d.matchAll(/([MLC])([^MLC]*)/g)].map(m => ({ c: m[1], p: m[2].match(/-?[\d.]+/g).map(Number) }))
const build = s => s.map(q => q.c + q.p.map((v, i) => (Math.round(v * 100) / 100) + (i % 2 ? ' ' : ',')).join('').trim()).join(' ')
function samples(s) { const r = []; let x = 0, y = 0
  for (const q of s) { if (q.c === 'M') { [x, y] = q.p } else if (q.c === 'L') { const [a, b] = q.p; for (let n = Math.ceil(Math.hypot(a - x, b - y) / 0.1), j = 0; j <= n; j++) r.push([x + (a - x) * j / n, y + (b - y) * j / n]); x = a; y = b }
    else { const [a, b, c, d, e, f] = q.p; for (let t = 0; t <= 1; t += 0.01) { const u = 1 - t; r.push([u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * e, u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * f]) } x = e; y = f } }
  return r }
for (const k of chars ? [...chars] : Object.keys(G)) { const g = G[k], S = g.d.map(parse), P = S.map(samples), log = []
  g.d.forEach((_, i) => { const m = g.e?.[i] ?? ' ', s = S[i]
    for (const end of [0, 1]) { if (!(end ? '|+HV' : '^+').includes(m)) continue
      // the end point, and the point before it on the line (which way the stroke runs there)
      const q = end ? s.at(-1) : s[0], n = q.p.length, at = [q.p[n - 2], q.p[n - 1]]
      let from; if (end) { from = q.c === 'C' ? [q.p[2], q.p[3]] : s.at(-2).p.slice(-2); if (Math.hypot(from[0] - at[0], from[1] - at[1]) < 0.01) from = s.at(-2).p.slice(-2) } else from = s[1].p.slice(0, 2)
      const L = Math.hypot(at[0] - from[0], at[1] - from[1]), ux = (at[0] - from[0]) / L, uy = (at[1] - from[1]) / L
      // along that way, from 0.6 of a width back to 1.5 on: where it comes nearest to another stroke's middle line
      let best = null, lean = 0
      for (const t of Array.from({ length: Math.round(3.1 * g.w / 0.05) }, (_, n) => (n % 2 ? -1 : 1) * Math.ceil(n / 2) * 0.05).filter(t => t >= -0.5 && t <= 0.75 * g.w)) { let bd = 0.2; if (best !== null) break; const x = at[0] + ux * t, y = at[1] + uy * t
        P.forEach((pts, j) => { if (j === i) return; pts.forEach(([a, b], n) => { const d = Math.hypot(a - x, b - y); if (d < bd) { bd = d; best = t; const p0 = pts[Math.max(0, n - 3)], p1 = pts[Math.min(pts.length - 1, n + 3)]; lean = Math.abs(p1[1] - p0[1]) / (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1) } }) }) }
      if (best === null) { log.push((i + 1) + (end ? 'E' : 'S') + ' none'); continue }
      const own = g.w / 2 * ('㇒㇓㇏'.includes(g.t[i]) ? 1.12 : 0.84 + 0.12 * Math.abs(uy)), other = g.w / 2 * (0.84 + 0.12 * lean); best -= Math.max(0, own - other + 0.15)
      const dx = ux * best, dy = uy * best; q.p[n - 2] += dx; q.p[n - 1] += dy
      if (end && q.c === 'C') { q.p[2] += dx; q.p[3] += dy } else if (!end && s[1].c === 'C') { s[1].p[0] += dx; s[1].p[1] += dy }
      log.push((i + 1) + (end ? 'E' : 'S') + ' ' + best.toFixed(1)) }
    g.d[i] = build(s) })
  console.log(k, log.join('  ')) }
writeFileSync(out, JSON.stringify(G))
