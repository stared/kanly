#!/bin/sh
# fits the lines of every kanji of $1 (json) with brush $2, in N processes; result in $3. Run from the repository's root.
IN=$1; BRUSH=$2; OUT=$3; N=${N:-8}; D=$(dirname $OUT)/fitall.$$; mkdir -p $D
node -e "
const fs=require('fs');const G=JSON.parse(fs.readFileSync('$IN'));const ks=Object.keys(G);const n=$N;
for(let i=0;i<n;i++){const part=ks.filter((_,j)=>j%n===i);const g={};for(const k of part)g[k]=G[k];fs.writeFileSync('$D/in'+i+'.json',JSON.stringify(g));fs.writeFileSync('$D/ch'+i+'.txt',part.join(''))}"
for i in $(seq 0 $((N-1))); do (ROUNDS=${ROUNDS:-1} DO=L node $(dirname $0)/fit3.mjs $D/in$i.json $BRUSH $D/out$i.json $D/b$i.ts "$(cat $D/ch$i.txt)" > $D/log$i.txt 2>&1) & done
wait
node -e "
const fs=require('fs');const G=JSON.parse(fs.readFileSync('$IN'));let got=0,lost=[];
for(let i=0;i<$N;i++){let o;try{o=JSON.parse(fs.readFileSync('$D/out'+i+'.json'))}catch(e){lost.push(i);continue}for(const k in o){G[k]=o[k];got++}}
fs.writeFileSync('$OUT',JSON.stringify(G));console.log('fitted',got,'of',Object.keys(G).length,'processes without a result:',lost.join(',')||'none')"
