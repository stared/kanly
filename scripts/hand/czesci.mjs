// parts Klee One has no glyph for. They keep Klee One's style by being taken from kanji it has:
// - a part an agent wrote on a host kanji is moved and scaled to where the app's drawing of the part lies;
// - a part nobody wrote is taken from the hand-written strokes of a host kanji that has it (found by KanjiVG's lines:
//   same kinds in a row, and the part's lines an image of the host's by scale and shift), moved the same way.
import { readFileSync, writeFileSync } from 'node:fs'
const [mainF, writtenF, outF] = process.argv.slice(2)
const S = JSON.parse(readFileSync('src/data/strokes.json', 'utf8')), G = JSON.parse(readFileSync(mainF, 'utf8')), W = JSON.parse(readFileSync(writtenF, 'utf8'))
const nums = d => [...d.matchAll(/-?\d+\.?\d*/g)].map(m => +m[0])
const pts = ds => { const o = []; for (const d of ds) { const v = nums(d); for (let i = 0; i + 1 < v.length; i += 2) o.push([v[i], v[i + 1]]) } return o }
const box = p => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) } return [x0, y0, x1, y1] }
const move = (d, [a, tx, b, ty]) => { let i = 0; return d.replace(/-?\d+\.?\d*/g, m => { const v = i++ % 2 === 0 ? a * +m + tx : b * +m + ty; return String(Math.round(v * 100) / 100) }) }
// from box A onto box B; a side under 8 long (a single bar) keeps the other side's scale
const onto = (A, B) => { let a = (B[2] - B[0]) / Math.max(1e-6, A[2] - A[0]), b = (B[3] - B[1]) / Math.max(1e-6, A[3] - A[1]); if (A[2] - A[0] < 8) a = b; if (A[3] - A[1] < 8) b = a
  return [a, (B[0] + B[2]) / 2 - a * (A[0] + A[2]) / 2, b, (B[1] + B[3]) / 2 - b * (A[1] + A[3]) / 2] }
const ends = ds => ds.flatMap(d => { const v = nums(d); return [[v[0], v[1]], [v.at(-2), v.at(-1)]] })
const out = {}, note = []
for (const k of Object.keys(S)) {
  if (G[k]) continue
  const target = box(pts(S[k].d))
  if (W[k] && W[k].t === S[k].t) { const T = onto(box(pts(W[k].d)), target); out[k] = { ...W[k], d: W[k].d.map(d => move(d, T)), w: S[k].w }; note.push(k + ' written by hand on a kanji that has it'); continue }
  // a host: the same kinds in a row, the part's KanjiVG ends an image of the host's
  let best = null
  for (const h of Object.keys(G)) { if (!S[h] || G[h].t !== S[h].t) continue
    for (let o = S[h].t.indexOf(S[k].t); o >= 0; o = S[h].t.indexOf(S[k].t, o + 1)) {
      const hd = S[h].d.slice(o, o + S[k].d.length), T = onto(box(pts(hd)), target), a = ends(hd.map(d => move(d, T))), b = ends(S[k].d)
      const err = Math.max(...a.map(([x, y], i) => Math.hypot(x - b[i][0], y - b[i][1])))
      if (!best || err < best.err) best = { h, o, err, T2: null, hd } } }
  if (!best || best.err > 6) { note.push(k + ' NOT MADE: no kanji has it' + (best ? ' (nearest ' + best.h + ', off by ' + best.err.toFixed(1) + ')' : '')); continue }
  const hand = G[best.h].d.slice(best.o, best.o + S[k].d.length), T = onto(box(pts(hand)), target)
  out[k] = { d: hand.map(d => move(d, T)), t: S[k].t, w: S[k].w, e: G[best.h].e.slice(best.o, best.o + S[k].d.length) }
  note.push(k + ' taken from ' + best.h + ' (strokes ' + (best.o + 1) + ' to ' + (best.o + S[k].d.length) + ')')
}
writeFileSync(outF, JSON.stringify(out)); console.log(Object.keys(out).length, 'parts'); console.log(note.filter(n => !n.includes('written by hand')).join('\n'))
writeFileSync(outF.replace('.json', '.txt'), note.join('\n') + '\n')
