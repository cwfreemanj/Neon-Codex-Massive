/* ============ NEON CODEX · BOOK IV — CAELIFEX · THE BUILDERS OF THE OPEN SKY · Chapters XXII–XXVIII ============
   The Book IV workshop package (book4-models*.js, book4-data*.js) runs here on the game's own primitives through the Book III NCK
   shim, so the workshop and the game share one source. This extension adds:
   · Chapters XXII–XXVIII (sky chapters over open air: fall off and you take a quarter of your health; ground chapters under the shade)
   · Caelifex, the kingdom itself, as its own explorable map with walkable islands, bridges and ships and a portal to every chapter
   · 16 new enemies (fast, hard-hitting and cunning) and 7 bosses, larger than any before, each with its own phases
   · Aerin Vale, Odalys Brightwell, Tavi of the Groundborn and Magister Vellum as playable champions (keys 1–4, E, F)
   · Physical walls (abilities and bosses that raise walls block movement and shots)
   · The Emote Wheel (hold T, or 🙂 on phones) for every champion, with earned and shop emotes
   · 28 Book IV lore pages. Needs book3.js (B3G.NCK) and lore.js (NCM_LORE). */
const NCM_B4=(()=>{if(typeof B3G==='undefined'||!B3G||!B3G.NCK){console.warn('[b4] Book III shim missing');return null}
const H=HUB;let _MO=null;
const NCK=Object.assign({},B3G.NCK,{ez:t=>t*t*(3-2*t),charMats:p=>_MO||H.charMats(p)});
