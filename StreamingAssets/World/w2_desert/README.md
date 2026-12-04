# W2 desert - set notes

- `set.json` + `pieces_1x/` + `light/day.json`; load with `-w1Set desert`
  (resolver: `Assets/World/W1PropSet.cs`, `World/w1_<name>` then `w2_<name>`).
- Sand ground kit uses the layout's hard-coded names: `gnd_top_0..3`, `gnd_fill_0..3`,
  `gnd_accent_{stone,bone,root}`, `gnd_cap_{left,right}_{top,fill}`; top tiles are
  271x295 px with pivot [0,24] = the walk line, fills 271x271 pivot [0,0].
- Dunes, rocks and cacti are `assemblies.trees` (near 0.72..1.05, far 0.36..0.5);
  scrub and the ram skull are `assemblies.bushes`; dry tufts are `assemblies.grass`.
- No graves, lanterns or gate: the near/back rows are name-driven and stay empty.
- Sand contact: launch with `-sandSlip 0.6:<x0>:<x1>` over the walk span.
- Built by `Tools/art/w2_desert_set.py`; the ground kit is painted by
  `Tools/art/w2_desert_build.py`, the desert props by the artist lane.
