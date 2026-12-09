// two sets of lines side by side under Klee One's outline. usage: node por.mjs out.png brush chars "nameA" a.json "nameB" b.json
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire, stripTypeScriptTypes } from 'node:module'
const repo = process.cwd()
const puppeteer = createRequire(repo + '/package.json')('puppeteer-core')
const [out, brushFile, chars, ...rest] = process.argv.slice(2), S = +(process.env.S ?? 300)
const sets = []; for (let i = 0; i < rest.length; i += 2) sets.push([rest[i], JSON.parse(readFileSync(rest[i + 1], 'utf8'))])
const brush = stripTypeScriptTypes(readFileSync(brushFile, 'utf8')).replace(/export /g, '')
const font = readFileSync(repo + '/data/raw/fonts/KleeOne.ttf').toString('base64')
const h = `<!doctype html><meta charset=utf8><style>@font-face{font-family:K;src:url(data:font/ttf;base64,${font})}
body{margin:12px;background:#fff;font:bold 20px sans-serif;width:max-content}#g{display:grid;grid-template-columns:repeat(${2 * (sets.length + 1)},auto);gap:6px;margin-top:10px}
.c{border:1px solid #999;text-align:center;font:13px sans-serif}svg{width:${S}px;height:${S}px;display:block}text{font:109px K}.o{fill:none;stroke:#0044ff;stroke-width:.3}.f{fill:#ff8a8a}</style><body>
<div>CZERWONE: rysunek z linii prosto od agenta (bez dopasowania). NIEBIESKA LINIA: krawędź wzoru (Klee One)</div><div id=g></div><script>${brush}
const SETS=${JSON.stringify(sets)},ks=${JSON.stringify([...chars])}
const sv=x=>'<svg viewBox="-4 -4 117 117">'+x+'</svg>'
for(const k of ks){let r='<div class=c>'+sv('<text x="0" y="95.92">'+k+'</text>')+'WZÓR</div>'
 for(const [n,G] of SETS){const g=G[k];r+='<div class=c>'+sv(g.d.map((p,i)=>'<path class=f d="'+outline(p,g.t[i],g.w,g.e?g.e[i]:' ')+'"/>').join('')+'<text class=o x="0" y="95.92">'+k+'</text>')+n+'</div>'}
 document.getElementById('g').insertAdjacentHTML('beforeend',r)}
</script>`
const f = out.replace('.png', '.html'); writeFileSync(f, h)
const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message))
await p.setViewport({ width: 800, height: 600, deviceScaleFactor: 1.5 }); await p.goto('file://' + f); await p.evaluate(() => document.fonts.ready)
await (await p.$('body')).screenshot({ path: out }); await b.close()
