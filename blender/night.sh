#!/bin/zsh
# The whole 4K set, one Blender at a time, low priority; frames already there are skipped, so it can be stopped and started.  ./night.sh <folder>
cd ${0:a:h}; O=$1
for k in 1 0 2 3 4 5; do ./bl -b --factory-startup -P plant.py -- $O/loop$k 0-119 10 loop$k 2>&1 | grep -E "Error|Traceback"; echo "loop$k $(ls $O/loop$k | wc -l) $(date +%H:%M)"; done
./bl -b --factory-startup -P plant.py -- $O/film 0-524 10 2>&1 | grep -E "Error|Traceback|00 "; echo "film $(ls $O/film | wc -l) $(date +%H:%M)"
