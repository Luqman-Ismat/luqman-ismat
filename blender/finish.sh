#!/bin/zsh
# Films for the page from the 4K frames: forward, back, signature and the six resting loops, in 4K and in 1920.  ./finish.sh <folder>
cd ${0:a:h}; K=$1; A=../public/assets; NAMES=(name process piping tracking decisions tools)
enc(){ nice -n 5 blender -b --factory-startup -P encode.py -- $1 $PWD/$A/$2 $3 fps30 $4 2>&1 | grep -E "WROTE|Error|Traceback"; }
python3 - $K <<'P'
import sys, os, glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
K = sys.argv[1]
def small(f):
    o = f.replace(K, K + '/hd'); os.makedirs(os.path.dirname(o), exist_ok=True)
    if not os.path.exists(o): Image.open(f).convert('RGB').resize((1920, 900), Image.LANCZOS).save(o, compress_level=1)
with ThreadPoolExecutor(4) as p: list(p.map(small, glob.glob(K + '/film/*.png') + glob.glob(K + '/loop*/*.png')))
for n, f in dict(name=104, process=188, piping=272, tracking=356, decisions=440, tools=524).items(): Image.open(f'{K}/film/{f:04d}.png').convert('RGB').resize((2560, 1200), Image.LANCZOS).save(f'../public/assets/{n}.jpg', quality=86)
P
for d in "" -4k; do S=$([[ -z $d ]] && echo $K/hd || echo $K); q=$([[ -z $d ]] && echo 20 || echo 22)
  enc $S/film film$d.mp4 $q; enc $S/film back$d.mp4 $q rev; enc $S/film sign$d.mp4 $q last105
  for i in {0..5}; do enc $S/loop$i rest-${NAMES[$((i+1))]}$d.mp4 $q; done; done
ls -la $A
