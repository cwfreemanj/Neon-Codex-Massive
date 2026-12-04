# the Adventures extension: the shared pack (workshop + game) and the game runtime, run on Book III's NCK shim
{ echo "/* ============ NEON CODEX · ADVENTURES — the Labyrinth and the Grove (Atlas adventures) ============"
  echo "   Built from the Book III workshop's Adventures section: adventures-pack.js (models, maze generator, data) + g7_adventures.js (the game runtime)."
  echo "   Needs book3.js (B3G.NCK). */"
  echo "const NCM_ADV=(()=>{if(typeof B3G==='undefined'||!B3G.NCK){console.warn('[adv] Book III shim missing');return null}const NCK=B3G.NCK;"
  cat /home/claude/b3ws/adventures-pack.js
  cat /home/claude/b3game/g7_adventures.js
  echo "})();"; } > /home/claude/b3game/adventures.js
node -e "new Function(require('fs').readFileSync('/home/claude/b3game/adventures.js','utf8'))" && echo ADV_OK
