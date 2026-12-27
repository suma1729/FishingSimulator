# Lake assets

The textures listed below come from [Poly Haven](https://polyhaven.com/license) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The links lead to the original assets. Files in `public/lake/` have the corresponding asset names. The Pure Sky images use only the upper hemisphere of the tone-mapped panorama, resized to 4096 × 1024. The stone and riverbed textures use the 1K diffuse maps. All textures ship locally.

| Asset | Creators |
| --- | --- |
| [Farm Field Pure Sky](https://polyhaven.com/a/farm_field_puresky) | Dimitrios Savva and Jarod Guest |
| [Kloofendal 38d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_38d_partly_cloudy_puresky) | Greg Zaal and Jarod Guest |
| [Kloppenheim 01 Pure Sky](https://polyhaven.com/a/kloppenheim_01_puresky) | Greg Zaal and Jarod Guest |
| [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky) | Greg Zaal and Jarod Guest |
| [Belfast Sunset Pure Sky](https://polyhaven.com/a/belfast_sunset_puresky) | Greg Zaal, Dimitrios Savva and Jarod Guest |
| [Qwantani Dusk 2 Pure Sky](https://polyhaven.com/a/qwantani_dusk_2_puresky) | Greg Zaal and Jarod Guest |
| [Lichen Rock](https://polyhaven.com/a/lichen_rock) | Rico Cilliers |
| [River Small Rocks](https://polyhaven.com/a/river_small_rocks) | Rob Tuytel and Rico Cilliers |

Terrain, foliage, water, shaders, waves, rocks and particle geometry are original procedural assets created for Fishing Simulator under the project licence. The distant trees use an original branch and leaf generator in `tools/grow-trees.mjs`, which produces `public/lake/forest.webp`. Run it from the project root using Node and Playwright with the CHROMIUM environment variable pointing to your browser executable. Regeneration is optional.

Water uses a cached planar reflection of the banks and sky, wave normals and depth-dependent refraction of a riverbed texture. The reflection updates on camera turns and texture loading. It omits the rod and moving fish. Emergent vegetation and stones follow the same concentrations of cover as the simulation, with procedural variation between plants. The snag check approximates clusters rather than intersecting individual leaves.
