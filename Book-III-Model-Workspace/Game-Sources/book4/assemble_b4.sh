# Book IV extension: workshop pack + game runtime on Book III's NCK shim
W=/home/claude/b3ws; G=/home/claude/b4game
{ cat $G/h0_head.js
  for f in book4-models.js book4-models2.js book4-models3.js book4-data.js book4-data2.js; do echo "/* ---- workshop: $f ---- */"; cat $W/$f; echo; done
  for f in $G/g1_core.js $G/g2_enemies.js $G/g3_bosses.js $G/g4_world.js $G/g5_hub.js $G/g6_champs.js $G/g7_emotes.js $G/g8_lore.js; do [ -f $f ] && { echo "/* ---- $(basename $f) ---- */"; cat $f; echo; }; done
  echo "return{B4M,B4D,API:typeof B4API!=='undefined'?B4API:null}})();"; } > $G/book4.js
node -e "new Function(require('fs').readFileSync('$G/book4.js','utf8'))" && echo B4_OK
