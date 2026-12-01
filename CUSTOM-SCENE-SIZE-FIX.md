# Neon Codex Massive v1.1.6 — custom scene size

Removed the player-only 100 × 100 scene-size clamp and the editor's separate 240 × 240 input/resize clamp. Custom scenes now accept whole-number dimensions of at least 20 metres with no configured upper size cap. Dimensions are validated rather than truncated through 32-bit bitwise conversion. The same validation runs through New Scene, direct creation and resizing. Atlas area metadata now uses the real dimensions instead of reporting at most 200 × 200 per scene.

The terrain grid, per-account scene saves, scene count limit, build ownership checks, Railway configuration and Wix checkout remain on the existing system. Scene size is no longer limited by those UI clamps, but the dense terrain renderer and browser memory/storage capacity still determine how much a device can handle. Export important designs before very large edits.

Replace the deployed root `index.html` with this version for the static/Wix-embedded game. For the Railway-served game, deploy `nca_server/client/hub_showcase.html` and the included server source. Preserve your Railway volume and environment variables. This ZIP is a deliverable; it has not been deployed to your Railway service or Wix site.

The `Book-III-Model-Workspace/` folder includes the corrected standalone model atelier and asset package. Open its offline ZIP to edit the models, or use the existing hosted model hub. These concept models and abilities are not registered into the live game's champion/enemy roster by this map-size patch.

Validation: actual shipped-client tests create a 320 × 280 player scene, save/reload terrain, resize it to 360 × 300, preserve portal links, reject invalid values and verify dimensions are not capped. The editor input markup and both shipped HTML clients are checked. Model checks cover 149 hierarchies, 74 moving clips, eleven glTF exports, connected wrists, upright holds and sampled equipment clearance.
