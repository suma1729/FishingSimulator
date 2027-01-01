# Stillwater

A desktop fishing game built with Three.js, JavaScript and Vite. Choose one of eight missions, read a lake map, check the field guide and take a rig to the bank. Two fictional lakes have three bank positions each. The guide covers eight species, 13 baits and lures with size variants, and spinning, float, running ledger and hair rigs.

## Run locally

Use Node.js 22.12+ or 24, npm and a WebGL 2 browser with hardware acceleration.

```sh
npm ci
npm run dev
```

Open [localhost on port 3000](http://localhost:3000). Run `npm run build` for static output in `dist/`. Serve that directory from a web server at the origin root. All runtime assets are local.

Run `npm run offline` to create a self-contained `dist/Stillwater.html`. Open the file in a desktop browser. It embeds the engine, fonts and visual assets. Guide references open external websites when clicked. Local file storage depends on browser settings. To test the single HTML file without fetching external assets, run `OFFLINE=dist/Stillwater.html node e2e/play.mjs`.

## First session

Choose **Start fishing**, then **Prepare for mission**. Select a bank, then **Review setup**. The prefilled loadout is playable. The starter kit button restores the mission defaults. Practice is untimed. Each live session lasts six minutes. Changing the setup or spot between casts costs 20 seconds. A landed fish pauses the clock for inspection and release. Continue reopens the most recent mission briefing or expedition planner. Settings and completed missions persist in this browser. Live casts and timers do not survive a reload.

| Action | Default control |
| --- | --- |
| Aim before casting or move the rod with line out | Pointer or W A S D |
| Cast | Hold left mouse or C, release in the gold band at about 0.75 seconds |
| Reel | Tap Space between runs. Settings offers longer taps |
| Change speed | Up / Down |
| Set hook | F or flick up during a take |
| Adjust drag | Wheel, + / − or fight slider |
| Land a fish | Move the gold ring with A / D or pointer, press E when aligned and calm |
| Change tackle or position between casts | T |
| Toggle hints | H |
| Pause or cancel a loaded cast | Escape |

Keys can be rebound in Settings. Follow the prompts for re-baiting, snag recovery and release. A spinner needs movement. Let weighted jigs fall before lifting. Float and bottom rigs generally work best when left to settle.

## Expeditions

Open **Fishing grounds** from the main menu. Each trip lasts six minutes. T ends a trip to review the plan. All destinations are available immediately.

- **Offshore** — Choose stops in order and board the boat. C deploys the line. The skipper follows the route automatically. Try surface trolling near floating cover for mahi-mahi, diving tackle near the drop for wahoo, or drift bait at deeper stops for blackfin tuna. Watch the depth trace and the echoes above it. Up and Down adjust the presentation.
- **Atlantic blue marlin** — Select this offshore target to equip the heavy rig. Watch the marlin film from the planner and plot a stop at Bluewater Seam. Set the line with C and hook with F on a take. Ease off when the fish jumps or tail-walks. Use − to loosen high drag. Tap Space between runs, pausing to regain stamina. Align the ring when calm, press E to signal the crew and choose **Release with crew**. Your journal records the Bluewater trophy.
- **On the ice** — Choose a permitted Finnish lake site. Check simulated conditions, supervision and equipment. Press C to drill, then C again to lower. J lifts the jig. Pause between lifts. Adjust depth for perch, pike or zander. All access decisions are fictional. Real ice conditions vary locally and require current local advice and experienced supervision.
- **Field films** — Replay the three introductions and eight short lessons with captions, transcripts and optional read-aloud where a local voice is available.
- **Field journal** — Review all 12 species. Releasing fish saves counts, longest catches and locations in the original browser save.

See [implementation and mechanics](docs/mechanics.md), [regional sources and safety](docs/expeditions.md), [film review and sources](docs/films.md) and [3D scenes](docs/worlds.md).

## Verification

- `npm test` runs catalog, casting, session, fight and population tests, including six comparisons of 5,000 matched seeded exposures each. Reported rates and standard errors describe game samples.
- With the local server running, `npm run e2e` exercises all eight planning flows, then practice, cast cancellation, pause, a seeded pike win, release, retry, timeout, films and expedition wins. Set `CHROME` to a Chromium executable if it differs from `/usr/bin/chromium`. Set `URL` to test a different local port and `SHOTS` to an existing output directory to capture the playthrough. The play test controls the animation clock and random seed in the test browser.

## Content and limits

The supplied design brief provided the research references. See the in-game guide and [source register](src/catalog-sources.js). Population, fish movement, weights, attraction, stamina, equipment forces and timings are illustrative game parameters. Check local regulations and safe handling advice before fishing.

- The plan view uses schematic depth bands and shared spot identifiers. The first-person scenes use local bank coordinates, with shared depth and cover functions for the water and fishing simulation. Vegetation collision uses areas of dense cover.
- The renderer uses procedural hands, reel, line, fish and landing net. It simplifies grip, hook removal, refraction and submerged fish visibility. The simulation approximates rod compliance, line extension and drag. It does not model every line segment or individual hook contact.
- Desktop mouse, trackpad and keyboard are the target. Touch-only play is unverified. Software WebGL automatically reduces resolution and detail and can run well below 30 fps. Hardware-accelerated frame rates have not been benchmarked.

## Asset credits

- [Lake textures, creators and CC0 licences](LAKE-ASSETS.md). Bank geometry, vegetation atlas generator, shaders, fish, gloves, tackle models and sound effects were created for this project.
- Title art, expedition landscapes, offshore illustrations, fish plate, tackle and bait sheets are original OpenAI image generations for this project. They appear in the menu and field guide. The fishing scene renders in 3D.
- Cormorant Garamond and Manrope via Fontsource under the SIL Open Font License. Lucide icons under the ISC licence and applicable Feather MIT terms. Three.js uses the MIT licence. See installed package licences for details.
