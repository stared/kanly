// two drawings of each kanji side by side. usage: node two.mjs out.png "title" "nameA" a.json brushA "nameB" b.json brushB [perRow]
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire, stripTypeScriptTypes } from 'node:module'
const repo = process.cwd(), puppeteer = createRequire(repo + '/package.json')('puppeteer-core')
const [out, title, nA, fA, bA, nB, fB, bB, per = '8'] = process.argv.slice(2), S = +(process.env.S ?? 110)
const A = JSON.parse(readFileSync(fA, 'utf8')), B = JSON.parse(readFileSync(fB, 'utf8'))
const js = f => stripTypeScriptTypes(readFileSync(f, 'utf8')).replace(/export /g, '')
const h = `<!doctype html><meta charset=utf8><style>body{margin:12px;background:#fff;font:bold 20px sans-serif;width:max-content}#g{display:grid;grid-template-columns:repeat(${per},auto);gap:10px 18px;margin-top:10px}
.p{display:flex;border:1px solid #999}.p div{text-align:center;font:11px sans-serif;color:#333}svg{width:${S}px;height:${S}px;display:block}</style><body>
<div>${title}</div><div id=g></div><script>
const O=[(()=>{${js(bA)};return outline})(),(()=>{${js(bB)};return outline})()],A=${JSON.stringify(A)},B=${JSON.stringify(B)}
const sv=(g,o)=>'<svg viewBox="-4 -4 117 117">'+g.d.map((p,i)=>'<path d="'+o(p,g.t[i],g.w,g.e?g.e[i]:' ')+'"/>').join('')+'</svg>'
for(const k in B)document.getElementById('g').insertAdjacentHTML('beforeend','<div class=p><div>'+sv(A[k],O[0])+'${nA}</div><div>'+sv(B[k],O[1])+'${nB}</div></div>')
</script>`
const f = out.replace('.png', '.html'); writeFileSync(f, h)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message))
await p.setViewport({ width: 800, height: 600, deviceScaleFactor: 1.5 }); await p.goto('file://' + f)
await (await p.$('body')).screenshot({ path: out }); await b.close()
