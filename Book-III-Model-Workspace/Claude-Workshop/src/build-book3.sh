#!/bin/sh
# Rebuild the shared model pack, the game module and both game clients from these sources. Run from this folder: sh build-book3.sh
set -e
cat m0_head.js m1_enemies.js m2_enemies.js m3_boss.js m4_chars.js m5_arena.js m6_clips.js m8_ch12.js m10_champs5.js m7a_catalog.js m9_chapters.js m11_ch3.js m7b_return.js > ../book3-models.js
cat g0_shim.js ../book3-models.js g2_world.js g3_champs.js g4_ai.js g5_champs5.js > ../../../nca_server/client/extensions/book3.js
echo "return{B3,KEYS,KW,NE3,BOSS3,K5}})();" >> ../../../nca_server/client/extensions/book3.js
cd ../../.. && python3 scripts/build-client.py
