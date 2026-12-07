/** A stroke as a schoolbook face (Klee One) shows it: one width along nearly all of it, and what the brush did only at
 * its two ends. KanjiVG gives the line through its middle and its kind (㇐ ㇑ ㇒ ㇏ ㇔ ㇚ …). Where the brush lands the
 * stroke is cut slanted, which says where it starts; where it stops (㇐ ㇑) the end is full and round; where it is lifted
 * the end thins, never to a hair: a hook (㇚ ㇆ ㇟) from its turn, a sweep (㇒ ㇀ ㇇) over its last part, of one length
 * for a long stroke and a short one; the right sweep (㇏) fills a little before it ends; a dot (㇔) grows as it is
 * pressed. Nothing is wider where it lands or stops: a width that changed all along made a caricature of 大 and 予. */

/** The width of a stroke's body, in KanjiVG's 109 × 109 box. */
export const WIDTH = 3.4
/** What a line drawn over a stroke has to cover to show all of it (the animation): the widest it gets, and the corner
 * of its slanted start. */
export const WIDEST = WIDTH * 1.5

const HOOKED = '㇚㇆㇟㇁㇂㇃㇈㇉㇖㇙㇞㇡', SWEPT = '㇒㇓㇀㇇㇋'
const STEP = 1.2
/** The start is cut at most this far from square, towards the line from upper left to lower right, and its two corners
 * are rounded with this share of half the width. */
const CUT = 32 * Math.PI / 180, CORNER = 0.4
/** A sweep thins over this much of it at most, in units, and to this share of its width. */
const TIP = 22, THIN = 0.35
const ease = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }
const mix = (a: number, b: number, x: number) => a + (b - a) * ease(x)

type P = [x: number, y: number, at: number]

/** Where the last run of a stroke starts: back from the tip for as long as the stroke points the way the tip does. */
function lastRun(p: P[]): number {
  const n = p.length - 1, k = 2
  const dir = (i: number) => { const j = Math.max(k, Math.min(n, i)); return Math.atan2(p[j][1] - p[j - k][1], p[j][0] - p[j - k][0]) }
  const tip = dir(n)
  let i = n
  for (; i > k; i--) {
    let d = Math.abs(dir(i) - tip)
    if (d > Math.PI) d = 2 * Math.PI - d
    if (d > 1.3) break
  }
  return p[i][2]
}

/** How wide the stroke is at each point along it, as a share of WIDTH. */
function widths(kind: string, p: P[], len: number): (at: number) => number {
  if (kind === '㇔') return at => mix(0.75, 1.15, at / len / 0.7)
  if (HOOKED.includes(kind)) {
    // a hook is its last run, a few units at least; a stroke with no turn in it has none
    const hook = Math.min(lastRun(p), len - 4.5)
    return hook < len * 0.2 ? () => 1 : at => mix(1, 0.4, (at - hook) / (len - hook))
  }
  if (SWEPT.includes(kind)) {
    // only after its last turn (the first part of ㇇ stays full), and over less than half of a short stroke
    const from = len - Math.min((len - lastRun(p)) * 0.85, len * 0.45, TIP)
    return at => mix(1, THIN, (at - from) / (len - from))
  }
  if (kind === '㇏') return at => { const t = at / len; return t < 0.84 ? mix(1, 1.2, (t - 0.4) / 0.44) : mix(1.2, 0.7, (t - 0.84) / 0.16) }
  return () => 1
}

// a disc is written as sixteen straight sides: WebKit draws half-circle arcs this small with bumps
const ROUND = Array.from({ length: 16 }, (_, i) => [Math.cos(Math.PI - i * Math.PI / 8), Math.sin(Math.PI - i * Math.PI / 8)])
const made = new Map<string, string>()
let ruler: SVGPathElement | undefined
// to a hundredth: at a tenth the edge of a slanted stroke shows steps
const f = (x: number) => x.toFixed(2)

type XY = [number, number]
/** A piece of the outline, wound as the discs are, whichever way its corners were given: the pieces fill as one shape
 * only if all are wound the same way. */
function piece(q: XY[]): string {
  let area = 0
  q.forEach(([x, y], i) => { const [x2, y2] = q[(i + 1) % q.length]; area += x * y2 - x2 * y })
  return 'M' + (area > 0 ? q : [...q].reverse()).map(([x, y]) => f(x) + ',' + f(y)).join('L') + 'Z'
}
const disc = (x: number, y: number, r: number) => piece(ROUND.map(([c, s]) => [x + c * r, y + s * r]))

/** The stroke's outline as a filled path: a disc at each point along the middle line and a four-sided piece between
 * each two, all wound the same way, so that they fill as one shape. Its start is not a disc but a slanted cut with
 * rounded corners, save for a dot, a rising stroke and a stroke too short for one. */
export function outline(d: string, kind = '㇐', width = WIDTH): string {
  const key = kind + width + d
  const had = made.get(key)
  if (had) return had
  ruler ??= document.createElementNS('http://www.w3.org/2000/svg', 'path')
  ruler.setAttribute('d', d)
  const len = ruler.getTotalLength()
  const n = Math.max(3, Math.ceil(len / STEP))
  const p: P[] = Array.from({ length: n + 1 }, (_, i) => { const q = ruler!.getPointAtLength(len * i / n); return [q.x, q.y, len * i / n] })
  const w = widths(kind, p, len)
  const r = p.map(q => Math.max(0.15, width * w(q[2]) / 2))
  let out = '', first = 0
  if (kind !== '㇔' && kind !== '㇀' && len > 8) {
    // the way the stroke sets off, over its first few units: a kink at the very start (KanjiVG has many) is not its way
    const q = ruler.getPointAtLength(Math.min(4, len / 4)), l = Math.hypot(q.x - p[0][0], q.y - p[0][1]) || 1
    const ux = (q.x - p[0][0]) / l, uy = (q.y - p[0][1]) / l, nx = -uy, ny = ux, R = r[0], c = R * CORNER
    // the angle from a square cut to the brush's slant; a stroke that sets off along the slant is cut square
    let phi = Math.atan2(nx - ny, nx + ny)
    if (phi > Math.PI / 2) phi -= Math.PI
    if (phi < -Math.PI / 2) phi += Math.PI
    phi = Math.abs(phi) > 1.2 ? 0 : Math.max(-CUT, Math.min(CUT, phi))
    // the cut line goes through the start; m is square to it, pointing along the stroke
    const mx = ux * Math.cos(phi) + nx * Math.sin(phi), my = uy * Math.cos(phi) + ny * Math.sin(phi)
    const um = Math.cos(phi), nm = Math.sin(phi)
    // the centre of each rounded corner: c from the cut and c from the side of the stroke
    const corner = (side: number): XY => { const s = (c - side * (R - c) * nm) / um; return [p[0][0] + side * nx * (R - c) + ux * s, p[0][1] + side * ny * (R - c) + uy * s] }
    const a = corner(1), b = corner(-1)
    const ahead = Math.max((a[0] - p[0][0]) * ux + (a[1] - p[0][1]) * uy, (b[0] - p[0][0]) * ux + (b[1] - p[0][1]) * uy) + c
    first = Math.min(n - 1, p.findIndex(v => v[2] >= ahead))
    const [x, y] = p[first], [x2, y2] = p[first + 1], l2 = Math.hypot(x2 - x, y2 - y) || 1, kx = -(y2 - y) / l2, ky = (x2 - x) / l2, R1 = r[first]
    out += disc(a[0], a[1], c) + disc(b[0], b[1], c)
    out += piece([[a[0] + nx * c, a[1] + ny * c], [x + kx * R1, y + ky * R1], [x - kx * R1, y - ky * R1], [b[0] - nx * c, b[1] - ny * c], [b[0] - mx * c, b[1] - my * c], [a[0] - mx * c, a[1] - my * c]])
  }
  for (let i = first; i <= n; i++) {
    const [x, y] = p[i]
    if (i > first || first === 0) out += disc(x, y, r[i])
    if (i === n) break
    const [x2, y2] = p[i + 1], l = Math.hypot(x2 - x, y2 - y) || 1, nx = -(y2 - y) / l, ny = (x2 - x) / l
    out += piece([[x + nx * r[i], y + ny * r[i]], [x2 + nx * r[i + 1], y2 + ny * r[i + 1]], [x2 - nx * r[i + 1], y2 - ny * r[i + 1]], [x - nx * r[i], y - ny * r[i]]])
  }
  made.set(key, out)
  return out
}
