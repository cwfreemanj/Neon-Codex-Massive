{ echo "/* ============ NEON CODEX · LORE PAGES — pages and mini-stories across Books I–III and the Adventures ============"
  echo "   Pages drop from fallen foes (bosses always drop their own) and turn up in chests, in the chapter they belong to."
  echo "   Collected pages live in PROG._lore {p: found, r: read}. Read them in the Lore menu (L, or the 📜 Lore button). */"
  echo "const NCM_LORE=(()=>{"
  cat /home/claude/b3game/lore_pages.js /home/claude/b3game/lore_core.js
  echo "})();"; } > /home/claude/b3game/lore.js
node -e "new Function(require('fs').readFileSync('/home/claude/b3game/lore.js','utf8'))" && echo LORE_OK
