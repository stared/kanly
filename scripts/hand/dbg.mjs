import { readFileSync } from 'node:fs'
import { createRequire, stripTypeScriptTypes } from 'node:module'
const repo = process.cwd()
const puppeteer = createRequire(repo + '/package.json')('puppeteer-core')
const [src, brushFile] = process.argv.slice(2)
const G = JSON.parse(readFileSync(src, 'utf8'))
const brush = stripTypeScriptTypes(readFileSync(brushFile, 'utf8')).replace(/export /g, '')
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const p = await b.newPage()
p.on('pageerror', e => console.log('PAGEERR', e.message))
await p.setContent('<body><script>' + brush + ';window.outline=outline</script>')
for (const k of Object.keys(G)) for (let i = 0; i < G[k].d.length; i++) {
  const r = await Promise.race([p.evaluate((d, t, w, e) => { try { const t0 = performance.now(); const o = outline(d, t, w, e); return 'ok ' + o.length + ' ' + (performance.now() - t0 | 0) + 'ms' + (o.includes('NaN') ? ' NaN' : '') } catch (x) { return 'ERR ' + x.stack.slice(0, 300) } }, G[k].d[i], G[k].t[i], G[k].w, G[k].e?.[i]), new Promise(r => setTimeout(() => r('HANG'), 5000))])
  if (!r.startsWith('ok') || r.includes('NaN')) console.log(k, i + 1, G[k].t[i], r)
  if (r === 'HANG') { await b.close(); process.exit() }
}
console.log('done'); await b.close()
