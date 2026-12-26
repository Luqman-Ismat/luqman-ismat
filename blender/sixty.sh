#!/bin/zsh
# The film at 60 pictures a second: the 525 frames with the 524 rendered between them ("mid" in plant.py).  ./sixty.sh <folder with film/ and mid/>
cd ${0:a:h}; K=$1; A=$PWD/../public/assets/film; S=$K/sixty; mkdir -p $S/4k $S/hd
[[ $(ls $K/film | wc -l) -eq 525 && $(ls $K/mid | wc -l) -eq 524 ]] || { echo "frames are missing"; exit 1; }
for f in $K/film/*.png $K/mid/*.png; do ln -sf $f $S/4k/${f:t}; done
python3 - $S <<'P'
import sys, os, glob
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
S = sys.argv[1]
def small(f):
    o = f.replace('/4k/', '/hd/')
    if not os.path.exists(o): Image.open(f).convert('RGB').resize((1920, 900), Image.LANCZOS).save(o, compress_level=1)
with ThreadPoolExecutor(4) as p: list(p.map(small, glob.glob(S + '/4k/*.png')))
P
enc(){ local q=$3; while :; do nice -n 5 blender -b --factory-startup -P encode.py -- $1 $A/$2 $q fps60 gop30 twice $4 2>&1 | grep -E "WROTE|Error|Traceback"; (( $(stat -f %z $A/$2) < 26000000 )) && break; q=$((q+2)); (( q > 34 )) && break; done; } # one file on Cloudflare may hold 25 MiB
enc $S/hd film-60.mp4 21; enc $S/hd back-60.mp4 21 rev; enc $S/4k film-4k-60.mp4 22; enc $S/4k back-4k-60.mp4 22 rev
