set -eu
export GAME="${GAME:-$PWD/../outputs/Bobs_Air_Force.html}"
for i in 171 815 901; do SEED=$i node check.cjs snapshot.js >"campaign-$i.log" 2>&1 || { tail -16 "campaign-$i.log"; exit 1; }; grep '^Final' "campaign-$i.log"; done
