#!/bin/sh
cd "$(dirname "$0")"
python3 - <<'PY'
src=open('src/shell.html').read()
js='\n'.join(open('src/'+f).read() for f in ['world.js','audio.js','game.js','render.js','ending.js','px_base.js','px_sprites.js','px_render.js','main.js'])
open('index.html','w').write(src.replace('/*GAME*/',js))
PY
node -e "const s=require('fs').readFileSync('index.html','utf8');const m=s.match(/<script>([\s\S]*)<\/script>/);new Function(m[1]);console.log('syntax ok',s.length)"
