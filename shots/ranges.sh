#!/bin/zsh
# Asks a running copy for parts of a film and compares them with the file.  shots/ranges.sh http://localhost:8793
f=${0:a:h}/../dist/assets/film/film.mp4; u=$1/assets/film/film.mp4; t=$(mktemp -d); z=$(stat -f %z $f)
for r in 0- 0-1 100-299 5000000-5999999 -500 $((z-68))-99999999 99999999-; do curl -s -r $r -D $t/h -o $t/b $u; s=$(sed -nE 's/^[Cc]ontent-[Rr]ange: bytes ([0-9]+)-.*/\1/p' $t/h); [[ -f $t/b ]] && n=$(stat -f %z $t/b) || n=0
echo "$r $(head -1 $t/h | tr -d '\r') $(grep -i content-range $t/h | tr -d '\r') got $n $([[ -n $s ]] && tail -c +$((s+1)) $f | head -c $n | cmp -s - $t/b && echo SAME)"; rm -f $t/b; done; rm -r $t
