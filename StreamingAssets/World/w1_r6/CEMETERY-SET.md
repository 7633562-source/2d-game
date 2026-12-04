# W1 cemetery set — variety pass (29.11.2026)

This page covers the pieces the cemetery variety order added to the `w1_r6` set: trees, buildings,
fences and the small pieces around the graves. The art lives in `pieces_1x/`, the manifest entries
live in `set.json`, and every number below was read back out of both files.

## Conventions (unchanged, the family's own)

- **Scale.** `set.json "ppm" = 542.775` px per metre for the whole set. The tree family overrides it:
  `ppm_override = 271.387` (the kit's own tree scale), and the far tree line `135.694`.
- **Pivot.** `pivot_1x` = px from the image's top-left, bottom centre of the piece. The sprite's
  ground contact is the pivot; the renderer draws the png at `px / ppm` metres.
- **Sink.** `sink_m` drops a piece below the ground line (a root skirt, a buried plinth).
- **Paint.** PNG, 8-bit RGBA, straight alpha, no baked shadow and no vignette — the world grades the
  pieces with its own dim/rim light. Median stone albedo matches the set: headstones ~100-110,
  masonry ~70-85, iron ~30-36, bark ~70.

## Trees

Eight pieces, assembled by five new tree recipes. `W1SetLayout` picks every key of
`assemblies.trees`, so these five appear without a code change.

| piece | px | m | ppm | sink | used by |
|---|---|---|---|---|---|
| `trunk_dead_base` | 461 x 559 | 1.699 x 2.060 | 271 | 0.06 | `tree_dead`, `tree_dead_hazy`, `tree_dead_thin`, `tree_dead_twisted` |
| `trunk_dead_mid` | 201 x 440 | 0.741 x 1.621 | 271 | - | `tree_dead`, `tree_dead_hazy`, `tree_dead_thin`, `tree_dead_twisted` |
| `trunk_dead_top` | 179 x 364 | 0.660 x 1.341 | 271 | - | `tree_dead`, `tree_dead_hazy`, `tree_dead_thin`, `tree_dead_twisted` |
| `limb_dead_a` | 190 x 413 | 0.700 x 1.522 | 271 | - | `tree_dead`, `tree_dead_twisted`, `tree_stump` |
| `limb_dead_b` | 152 x 315 | 0.560 x 1.161 | 271 | - | `tree_dead`, `tree_dead_hazy`, `tree_dead_thin`, `tree_dead_twisted`, `tree_stump` |
| `claw_dead` | 201 x 163 | 0.741 x 0.601 | 271 | - | `tree_dead`, `tree_dead_hazy`, `tree_dead_thin`, `tree_dead_twisted`, `tree_stump` |
| `stump_roots` | 413 x 266 | 1.522 x 0.980 | 271 | 0.05 | `tree_stump` |
| `tree_line_far` | 1086 x 292 | 8.003 x 2.152 | 136 | - | component (a far-row tree line, one wide plate) |

The five recipes: **`tree_dead`** (dry dead tree, 11 nodes, ~5.6 m), **`tree_dead_twisted`**
(13 nodes, the trunk snakes left-right), **`tree_dead_thin`** (6 nodes, sparse), **`tree_dead_hazy`**
(7 nodes, the same base under the fog band, meant for the far row) and **`tree_stump`** (5 nodes,
a low crooked stump with roots). Joints are metres in the parent's frame; the base's top socket is
at 1.82 m inside its 2.06 m trunk, so the chain closes.

## Buildings

| piece | px | m | used by |
|---|---|---|---|
| `chapel_small` | 882 x 1099 | 1.625 x 2.025 | `chapel_small` (the layout already places it) |
| `vault_family` | 801 x 646 | 1.476 x 1.190 | `vault_family` |
| `crypt_wall` | 1194 x 733 | 2.200 x 1.351 | `crypt_wall` |
| `gate_pillar` | 223 x 564 | 0.411 x 1.039 | `gate_pillar` (one pillar; place two) |
| `gate_bars` | 733 x 488 | 1.351 x 0.899 | `gate_bars` (the iron leaf between them) |

## Fences

| piece | px | m | used by |
|---|---|---|---|
| `fence_stone_post` | 130 x 564 | 0.239 x 1.039 | `fence_stone_post` |
| `fence_stone_wall` | 673 x 423 | 1.240 x 0.779 | `fence_stone_wall` |
| `fence_iron_post` | 81 x 684 | 0.149 x 1.260 | `fence_iron_post` |
| `fence_iron_panel` | 662 x 532 | 1.220 x 0.980 | `fence_iron_panel` |
| `fence_broken_panel` | 662 x 499 | 1.220 x 0.919 | `fence_broken_panel` |

The iron panels' bars stop 0.09-0.10 m above the bottom edge on purpose — a railing hung between
posts, not a wall sitting on the ground.

## Small pieces around the graves

| piece | px | m | used by |
|---|---|---|---|
| `hs_slab_cross` | 282 x 413 | 0.520 x 0.761 | `hs_slab_cross` |
| `hs_stele_plain` | 261 x 369 | 0.481 x 0.680 | `hs_stele_plain` |
| `hs_slab_round_moss` | 271 x 402 | 0.499 x 0.741 | `hs_slab_round_moss` |
| `urn_stone` | 293 x 510 | 0.540 x 0.940 | `urn_stone` |
| `cross_leaning` | 337 x 706 | 0.621 x 1.301 | `cross_leaning` |
| `lantern_post_stone` | 103 x 559 | 0.190 x 1.030 | `lantern_post_stone` |
| `wreath_stand` | 358 x 619 | 0.660 x 1.140 | component |
| `soil_pile` | 575 x 250 | 1.059 x 0.461 | component |
| `shovel` | 250 x 706 | 0.461 x 1.301 | component |
| `mound_b` | 1058 x 217 | 1.949 x 0.400 | component |
| `kerb_stone_broken` | 706 x 60 | 1.301 x 0.111 | component |
| `crow_perch_b` | 174 x 163 | 0.321 x 0.300 | component (second perched pose) |
| `crow_fly_b` | 423 x 358 | 0.779 x 0.660 | component (second flying pose, pivot = body) |

## Variety pass (age and colour)

| piece | px | m | variation |
|---|---|---|---|
| `obelisk_shaft_moss` | 125 x 592 | 0.230 x 1.091 | the obelisk shaft under a moss field |
| `crypt_blk_l_moss` | 233 x 98 | 0.429 x 0.181 | a crypt block with moss in the joints |
| `hs_slab_round_moss` | 271 x 402 | 0.499 x 0.741 | the round headstone, mossed and pitted |
| `mound_b` | 1058 x 217 | 1.949 x 0.400 | a second mound profile (low, long) |
| `kerb_stone_broken` | 706 x 60 | 1.301 x 0.111 | a kerb run in four broken stones |

With these, no family repeats back to back: obelisk, crypt block, round headstone, mound and kerb
each have a second look, and the ledger family already carried `ledger_slab_cracked` and `mound_sunk`.

## Manifest repairs made in this pass

The new entries were merged into `set.json "pieces"` from `tools/art/out/pieces_fragment.json`, and
the merge dropped `ppm_override` and `sink_m`:

- the eight tree pieces were read at the set's 542.775 instead of 271.387 — **half their authored
  height**, which put every assembly joint (1.82 m up a 2.06 m trunk) outside its parent, i.e. the
  trees fell apart;
- the root skirts stood 5-6 cm above the ground line.

`tools/art/w1_cem_repair_manifest.py` restores both keys and re-derives `size_px_1x` / `size_m` from
the png at the piece's effective ppm. It also fixed four entries that kept the fragment's pixel size
after the pngs were re-rendered smaller: `urn_stone`, `fence_iron_post`, `fence_iron_panel`,
`fence_broken_panel` (11-15 px each). 12 entries changed in total.

## Verified / not done

Verified: 33 pieces open as RGBA with full alpha; every `size_px_1x` equals the file; every
`size_m` equals px / ppm; every pivot stays a bottom-centre pivot; the island check
(`tools/art/check_islands.py`) is clean on 32 of 33 — `kerb_stone_broken` carries four islands on
purpose (four broken stones). The assemblies were proof-drawn outside Unity exactly as
`W1SetStruct` transforms them: `tools/art/out/preview_trees_assembled.png` (five new trees beside
`tree_dry` / `tree_twist`), `preview_buildings.png`, `preview_graves.png`, `preview_trees.png`.

Not done, left to the line:

- **No composite structures registered.** Recipes for the gate with two pillars, the three fence
  runs and the grave groupings (`grave_wreath`, `grave_fresh`, `grave_crow_flying`,
  `grave_ledger_sunken`, `grave_obelisk_moss`, `grave_ledger_moss`) are written in
  `tools/art/w1_cem_build.py::structures()` but not merged into `set.json "structures"."items"`:
  the layout names its structures from code, so an item nobody names would just be dead data.
  The components they need (`wreath_stand`, `soil_pile`, `shovel`, `mound_b`, `kerb_stone_broken`,
  `crow_perch_b`, `crow_fly_b`, `tree_line_far`) are in the set and waiting.
- **No scene, build or layout change** was made: the card puts placement on the game line.
- 31 older pieces (`tree_s01`-`tree_s24`, `tree_sapling_0..2`, plus `urn_stone` / the three fence
  pieces before this repair) declare a `size_px_1x` width that does not equal their png. The tree
  ones are the designer's own entries; their pivots are centred, so nothing moves on screen, and
  they were left untouched.
