# Expedition scenes · visual research and decisions · v1

The baseline game uses Three.js with positive Y up, metres in the world and first-person procedural equipment. It renders from the angler's eyes, with a lowered software WebGL resolution and local equirectangular skies. Retain all of these conventions, reuse the [credited CC0 lake textures](../LAKE-ASSETS.md) and draw new geometry and materials locally. The following references inform shapes, colors and movements. No source artwork is copied.

## Offshore

* [Viking Yachts, cockpit photographs and specifications, p. 13](https://vikingyachts.com/valhalla/ValhallaSummer2023/ValhallaSummer2023.pdf#page=13) and [running wake, p. 24](https://www.vikingyachts.com/valhalla/ValhallaWinter2026/ValhallaWinter2026.pdf#page=24) show an open aft working area with teak, transom hatches and metal rod holders, with prop wash behind the stern under power. Face aft, keep the center open for the player, animate the wake with forward travel and remove propulsion foam while drifting. Use a conventional reel with the spool above the grip. Compress distance when following fish. The changing horizon and flow of water and debris illustrate navigation. Propeller and hull forces are omitted.
* [Florida Fish and Wildlife Conservation Commission, dolphinfish](https://myfwc.com/wildlifehabitats/profiles/saltwater/dolphinfish/) describes trolling near weed lines, a green-blue back, yellow sides with irregular spots, a steep forehead on adult males and one long dark dorsal. Make floating weed a clue. Show the forked tail and long dorsal in silhouette when a fish leaps.
* [FWC, wahoo](https://myfwc.com/wildlifehabitats/profiles/saltwater/mackerel/wahoo/) describes the tapered jaws, long, low first dorsal and 24–30 blue bars. Give it a much narrower profile and wavy bands.
* [FWC, blackfin tuna](https://myfwc.com/wildlifehabitats/profiles/saltwater/tuna/blackfin-tuna/) describes a bronze stripe, long pectoral fin and dark finlets and distinguishes it from the long second dorsal of yellowfin. Use a deep spindle body with a short second dorsal.

## Winter lake

* [Fishing in Finland, local game species](https://fishinginfinland.fi/species/) lists perch, pike and zander among common lake catches. Reuse the game's identification traits from [the catalog](../src/catalog.js). Perch have a deep body with bars and orange lower fins. Pike have long jaws, light flank spots and a dorsal near the tail. Zander have a paler, elongated profile with two dorsal fins.
* [Fishing in Finland, under-ice technique](https://fishinginfinland.fi/lets-go-ice-fishing-part-2/) describes the small vertical jig and balanced lure presentations. Use a short rod over an augered opening, followed by a side view that follows the lure through suspended particles toward the rocks. Keep the line vertical when still. The underwater view is an explanatory cutaway, with exaggerated lure size and visibility. Snow, trees, slush and the bore are scenery. None is evidence of ice strength. Drilling animation illustrates rotary movement only and gives no advice about access or testing.
* Both views show the fish in water during release. The simulated alignment challenge and compressed time do not model handling or give instructions for holding a fish or a loaded leader.

## Checks

Inspect the running, drifting, drilling, lowered lure, fight, alignment and release views in a WebGL 2 desktop browser. Verify that changing camera aspect preserves the alignment target, that removing a world disposes its textures and geometry, and that reduced motion suppresses camera roll. Hardware frame rate, child playtests and real-world safety review require independent validation.

### Verification record

* Standalone Chromium with software WebGL 2 at 928 × 522 and 816 × 459 exercised the two environments, including the wake, drilling, jig, jumping mahi-mahi, and the six fish meshes. The first run exposed a fragment shader syntax error and missing UV texture coordinates on the helix. Both were corrected and the scenes rendered on repeat runs.
* A separate scene-graph check used Three.js in Node with mocked image and canvas loading. It updated ready, retrieve, bite, fight, landing, landed and release with all six gear and fish pairs. For 4∶3 and 16∶9 examples it checked finite transforms, the landing center at 50% + 28% × lateral offset, zero roll under reduced motion, and disposal events for every attached geometry and material on exit. All six cases passed. This check covers the scene contract in isolation. It does not evaluate the timing of the player controls.
* The camera changes directly from the surface to a moving underwater viewpoint. In the ice scene the landing view shows the fish turning nose-up toward the hole and staying in water. Actual unhooking and the crew are implied. Wave reflections, sargassum, debris, vertical jig travel and fish movement are approximations for legibility.
