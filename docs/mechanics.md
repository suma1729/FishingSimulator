# Expansion research and plan · v2.0

## Baseline and sequence

Baseline f21370c passed the seeded Chromium win and timeout playthrough. Vite, Three.js and DOM controls share a fixed-step Session. The original eight scenarios, source register, species tables, rod and habitat model, untimed practice and stillwater1 save key stay in place. The original loop accepted a held Space and instantly awarded a fish when E was pressed in range.

1. Extend Session with a bounded tap impulse, species-specific run cycles, a near-water alignment phase and recovery on misses. Check hold, rate, drag, slack and release boundaries.
2. Add the summer Florida Keys expedition and Finnish lake in winter with independent preparation and presentation models. Share the fight, loss and landing state machine. See expeditions.md for species and local rules.
3. Add introductory films and optional chapters, then record releases and personal bests without changing existing mission indices or locking destinations. See films.md.
4. Verify old saves, mouse and keyboard, scripted expeditions, deterministic outcomes, production build and live deployment.

## Findings and translation into play

- [NY DEC, I FISH NY chapter 2](https://extapps.dec.ny.gov/docs/fish_marine_pdf/gsfishing2.pdf) and [Take Me Fishing, Battling Big Fish](https://www.takemefishing.org/blog/february-2024/battling-big-fish/) describe reel drag, pressure and risks of a locked spool. [Surf fishing guide](https://www.takemefishing.org/getmedia/2fa26371-1fd8-43ea-b54b-d155746eb3d3/How-to-Surf-Fish-Tailored-Tackle-Take-Me-Fishing-Book.pdf#page=23) describes allowing a run and recovering slack as the fish turns. Keep elastic line, rod compliance and spool payout. Model each press as part of a turn, smooth over short pulses and cap input. Faster cranking during a run adds strain. Excess drag or repeated pressure can cost a fish. The control rhythm and percentages are game values.
- [Angling Trust handling guide](https://anglingtrust.net/wp-content/uploads/2025/07/Best-Practice-Guide-to-Freshwater-Angling-v7-compress.pdf#page=3) recommends suitable soft mesh, in-water care, proper tools and minimal handling. [NOAA catch and release practices](https://www.fisheries.noaa.gov/national/resources-fishing/catch-and-release-fishing-best-practices) emphasize suitable tackle and keeping large fish in water. A moving capture lane combines alignment and timing without requiring aiming at a small 3D object. The first miss sends the fish back out. No striking, lifting large pelagics aboard, or reward for prolonging fights. The guide and crew handle tools.
- Existing shore habitats, diets, line ratings and tackle compatibility remain in src/catalog.js with references in src/catalog-sources.js. Behavior cycles, weights, distances, windows, compressed travel, sonar returns and fictional closures are play abstractions. Actual fish and conditions vary. No simulation certifies safe ice or substitutes for current regulations and experienced adults.

## Release checks

- 25 Node tests passed. These include all six expedition targets with matched rigs, route order, closed ice and missing checks, rate limits, holding, a missed approach, repeated misses, drag payout, overload, slack and six paired freshwater exposure trials.
- Desktop Chromium with software WebGL passed the eight mission planners, persisted key assignment, free practice, cancellation, pause, a northern pike release, retry and timeout. The offline bundle loaded through a local HTTP origin passed both new trips through release and journal recording. The film suite exercised all ten clips and all 48 captions.
- During integration the browser test caught a stale drilling prompt after a long frame. The HUD now tracks whether the hole is complete. A legacy save retains custom bindings, including J if it was previously assigned. The sonar samples habitat weights separately from the bite roll and refreshes at most ten times per second.
- No child playtest, hardware performance measurement, independent fisheries or safety sign-off, or audible device narration check has been conducted. Before tuning for Atlas, ask him to choose tackle after watching an introduction, explain why he pauses during a run, recover from a miss and describe why a game access check cannot establish safe ice. Record completion time and frustration points for each mode.
