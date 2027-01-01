import { SPECIES } from './catalog.js'

// Evidence, interpretation and parameter notes are maintained in docs/expeditions.md.
export const EXPEDITION_DATA_VERSION = 2

const sources = {
  marlin: {
    name: 'Florida FWC · Blue marlin',
    url: 'https://myfwc.com/wildlifehabitats/profiles/saltwater/billfish/blue-marlin/',
  },
  tracking: {
    name: 'Fisheries · Tracking Atlantic blue marlin',
    url: 'https://www.mdpi.com/2410-3888/10/5/201',
  },
  mahi: {
    name: 'NOAA Fisheries · Mahi-mahi',
    url: 'https://www.fisheries.noaa.gov/species/atlantic-mahi-mahi',
  },
  mahiMethod: {
    name: 'Florida FWC · Dolphinfish',
    url: 'https://myfwc.com/wildlifehabitats/profiles/saltwater/dolphinfish/',
  },
  wahoo: { name: 'Florida FWC · Wahoo', url: 'https://myfwc.com/research/saltwater/fish/wahoo/' },
  wahooMethod: {
    name: 'IGFA · Wahoo',
    url: 'https://igfa.org/game-fish-database/?search_term_1=61&search_type=SpeciesID',
  },
  blackfin: {
    name: 'Florida Museum · Blackfin tuna',
    url: 'https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/blackfin-tuna/',
  },
  blackfinMethod: {
    name: 'Sport Fishing · South Florida blackfin',
    url: 'https://www.sportfishingmag.com/howto/blackfin-tuna-invade-south-florida-waters-in-may/',
  },
  floridaRules: {
    name: 'Florida FWC · Saltwater rules',
    url: 'https://myfwc.com/fishing/saltwater/recreational/',
  },
  sanctuary: {
    name: 'NOAA · Florida Keys sanctuary rules',
    url: 'https://floridakeys.noaa.gov/regs/faqs.html',
  },
  conditions: {
    name: 'NOAA · Florida Keys marine conditions',
    url: 'https://floridakeys.noaa.gov/ocean/weather.html',
  },
  release: {
    name: 'Florida FWC · Catch and release',
    url: 'https://gis.myfwc.com/boating_guides/Florida_Keys/pages/catch_and_release.html',
  },
  chart: {
    name: 'NOAA · Nautical charts',
    url: 'https://www.nauticalcharts.noaa.gov/learn/nautical-cartography.html',
  },
  current: { name: 'NOAA · Florida Current', url: 'https://oceanservice.noaa.gov/facts/loopcurrent.html' },
  sonar: {
    name: 'Garmin · How sonar works',
    url: 'https://support.garmin.com/en-CA/?faq=VZNKyISWjT967nwmF5DQf6',
  },
  finnishLake: {
    name: 'Fishing in Finland · Lake Näsijärvi',
    url: 'https://fishinginfinland.fi/destinations/lake-nasijarvi-a-challenge-in-the-tampere-region/',
  },
  finnishJig: {
    name: 'Fishing in Finland · Vertical jigs',
    url: 'https://fishinginfinland.fi/lets-go-ice-fishing-part-2/',
  },
  finnishRules: {
    name: 'Metsähallitus · Ice fishing rules',
    url: 'https://www.eraluvat.fi/en/fishing/fisher-s-information-bank/hook-and-line-fishing-and-ice-fishing',
  },
  finnishLimits: {
    name: 'Metsähallitus · Catch limits',
    url: 'https://www.eraluvat.fi/en/fishing/fisher-s-information-bank/minimum-catch-sizes-and-protection-periods',
  },
  iceSafety: {
    name: 'Metsähallitus · Ice safety',
    url: 'https://www.luontoon.fi/en/articles/safely-on-the-ice',
  },
  iceConditions: {
    name: 'Vesi.fi · Ice conditions',
    url: 'https://www.vesi.fi/en/water-topics/is-the-ice-strong-enough/',
  },
  iceRelease: {
    name: 'Wisconsin DNR · Release in freezing air',
    url: 'https://dnr.wisconsin.gov/topic/Fishing/outreach/ResponsibleRelease.html',
  },
}

const shoreRelease =
  'Use a wet net and wet hands. Keep the fish supported and in the water as much as possible.'
const iceRelease =
  'At an ice hole, guide the wet fish back down promptly. Keep it off snow and out of freezing air.'
const seaRelease =
  'The crew unhooks and releases the fish alongside the boat with the fish still in the water.'

const freshwaterDetails = {
  pike: {
    range: 'Northern Eurasia and North America. Native in Denmark and Finland.',
    season:
      'Position changes with vegetation, prey, temperature and oxygen. In the frozen lake, start near cover.',
    technique:
      'Work fish-shaped lures along open-water cover. Under ice, work a balanced lure vertically with a bite-resistant leader.',
    handling: `Let an adult handle hooks near the sharp teeth. ${iceRelease}`,
    sources: [
      sources.finnishLake,
      sources.finnishJig,
      sources.iceRelease,
      {
        name: 'U.S. Fish and Wildlife Service · Northern pike',
        url: 'https://www.fws.gov/sites/default/files/documents/Ecological-Risk-Screening-Summary-Northern-Pike.pdf',
      },
    ],
  },
  perch: {
    range: 'Much of Europe and northern Eurasia, including Denmark and Finland.',
    season:
      'Schools move through different layers as habitat and prey change. Under ice, try an edge with a change in depth.',
    technique:
      'Try a small spinner, a light float with worm or maggot, or a small jig. Under ice, use short vertical lifts with pauses.',
    handling: `Keep clear of the spiny first dorsal fin. ${iceRelease}`,
    sources: [
      sources.finnishLake,
      sources.finnishJig,
      sources.iceRelease,
      {
        name: 'FishBase · European perch',
        url: 'https://www.fishbase.se/summary/Perca-fluviatilis.html',
      },
    ],
  },
  zander: {
    range: 'Parts of continental Europe and western Asia, including parts of Finland. Introduced in Denmark.',
    season:
      'Reduced light can favour zander. In the frozen lake, try the deeper basin edge where prey passes.',
    technique:
      'Try a slim shad on a jig head at a drop-off. Under ice, lift a slim weighted jig just above the bottom.',
    handling: `Let an adult handle hooks near the spines and teeth. ${iceRelease}`,
    sources: [
      sources.finnishLake,
      sources.finnishJig,
      sources.finnishLimits,
      sources.iceRelease,
      {
        name: 'FishBase · Zander',
        url: 'https://www.fishbase.net.br/summary/Sander-lucioperca',
      },
    ],
  },
  roach: { range: 'Much of Europe east to the Ural drainage. Native in Denmark.' },
  bream: { range: 'Many European river systems and parts of western Asia. Native in Denmark.' },
  tench: {
    range: 'Much of Europe and parts of Asia, with introduced populations elsewhere. Occurs in Denmark.',
  },
  rudd: {
    range:
      'Much of Europe east to the Ural drainage, with introduced populations elsewhere. Occurs in Denmark.',
  },
  carp: { range: 'Native populations in parts of Eurasia. Now widely introduced, including in Denmark.' },
}

export const PROFILES = {
  ...Object.fromEntries(
    Object.values(SPECIES).map((fish) => {
      const details = freshwaterDetails[fish.id]
      const ice = Boolean(details.sources)
      return [
        fish.id,
        {
          id: fish.id,
          name: fish.name,
          scientificName: fish.scientificName,
          regions: ice ? ['lake', 'ice'] : ['lake'],
          identification: fish.identification,
          range: details.range,
          habitat: fish.habitat,
          season: details.season ?? fish.seasonalActivityNotes,
          diet: fish.diet,
          behavior: fish.behavior,
          technique: details.technique ?? fish.commonAnglingMethods,
          handling: ice ? `${shoreRelease} ${details.handling}` : shoreRelease,
          min: fish.minLengthCm,
          max: fish.maxLengthCm,
          sources: [...fish.sources, ...(details.sources ?? [])],
        },
      ]
    }),
  ),
  mahi: {
    id: 'mahi',
    name: 'Mahi-mahi',
    scientificName: 'Coryphaena hippurus',
    regions: ['sea'],
    identification:
      'Bright blue-green back, gold sides and a long dorsal fin. Adults can have a tall, blunt forehead.',
    range:
      'Warm seas worldwide. Atlantic populations reach the Caribbean, Gulf and waters off the Florida Keys.',
    habitat: 'Near the surface offshore. Smaller fish often gather around floating sargassum or other cover.',
    season:
      'Often found in warm offshore water. Summer floating weedlines offer promising cover in the Keys.',
    diet: 'Small open-water fish, squid and other invertebrates.',
    behavior: 'Feeds near the surface in daylight. A hooked fish can leap or change direction quickly.',
    technique: 'Troll a shallow baitfish imitation alongside a weedline so it swims close to the surface.',
    handling: seaRelease,
    min: 50,
    max: 115,
    sources: [sources.mahi, sources.mahiMethod, sources.release],
  },
  wahoo: {
    id: 'wahoo',
    name: 'Wahoo',
    scientificName: 'Acanthocybium solandri',
    regions: ['sea'],
    identification: 'Long steel-blue body, narrow snout and dark vertical bars.',
    range: 'Tropical and subtropical seas worldwide, including the western Atlantic near Florida.',
    habitat: 'Open water, sometimes around offshore reefs, wrecks or edges where baitfish gather.',
    season: 'Found in warm Florida waters and can range farther into temperate waters in summer.',
    diet: 'Schooling fish and squid.',
    behavior: 'Often hunts alone or in loose groups. Expect a quick first run and be ready to ease off.',
    technique:
      'Troll a diving lure along the shelf break. A bite-resistant leader helps protect the line from sharp teeth.',
    handling: `Keep hands well clear of the teeth. ${seaRelease}`,
    min: 95,
    max: 155,
    sources: [sources.wahoo, sources.wahooMethod, sources.release],
  },
  marlin: {
    id: 'marlin',
    name: 'Atlantic blue marlin',
    scientificName: 'Makaira nigricans',
    regions: ['sea'],
    identification:
      'Look for a long round bill, a high pointed first dorsal fin and a cobalt back above silver sides.',
    range: 'Tropical and temperate Atlantic waters, including the Florida Straits.',
    season:
      'Summer in the Keys. Tagged marlin travel long distances as water temperatures and feeding opportunities change. Each fish follows its own path.',
    habitat: 'Warm offshore water. Currents can concentrate prey near the surface even over very deep water.',
    diet: 'Fast fish such as small tunas, and squid.',
    behavior:
      'A sudden sprint can strip line off a reel. A marlin may leap clear and beat its tail against the surface, briefly holding itself upright.',
    technique:
      'Troll the heavy skirted lure at Bluewater Seam. Let the reel give line on runs, then tap steadily as the fish slows. Rest between bursts to save your stamina.',
    handling:
      'Stay clear of the bill. Signal the crew to release the marlin alongside, keeping it in the water.',
    min: 210,
    max: 340,
    sources: [sources.marlin, sources.tracking, sources.release],
  },
  blackfin: {
    id: 'blackfin',
    name: 'Blackfin tuna',
    scientificName: 'Thunnus atlanticus',
    regions: ['sea'],
    identification:
      'Small, streamlined tuna with a bronze side stripe and short second dorsal and anal fins.',
    range:
      'Western Atlantic from temperate North American waters to Brazil, including the Gulf and Caribbean.',
    habitat: 'Open water over offshore rises and along current edges where prey gathers.',
    season:
      'Blackfin gather near South Florida and Keys humps in the warmer months. Schools move with food and water conditions.',
    diet: 'Small fish, squid and crustaceans.',
    behavior: 'Often feeds in schools. A hooked fish can dive and pull steadily for longer stretches.',
    technique:
      'Drift bait around a hump where the current meets the rise. Use strong tackle and let the drag give line under a heavy pull.',
    handling: seaRelease,
    min: 43,
    max: 82,
    sources: [sources.blackfin, sources.blackfinMethod, sources.release],
  },
}

// Water and presentation depths are metres. Strength is a game rating in newtons.
export const REGIONS = {
  sea: {
    name: 'Florida Straits',
    season: 'Summer',
    description:
      'A fictional stretch of the Straits off the Florida Keys. Plan a crewed trip along the current and release each catch alongside the boat.',
    species: ['mahi', 'wahoo', 'blackfin', 'marlin'],
    spots: [
      {
        id: 'weedline',
        name: 'Floating Weedline',
        x: 27,
        y: 58,
        depth: 175,
        closed: false,
        description: 'Floating sargassum gathers along a seam in the current.',
        clue: 'A shallow lure swims beside the floating weed where small fish shelter.',
        weights: { mahi: 1, wahoo: 0.21, blackfin: 0.25, marlin: 0.035 },
      },
      {
        id: 'shelf-break',
        name: 'Shelf Break',
        x: 44,
        y: 31,
        depth: 105,
        closed: false,
        description: 'The shelf gives way to deeper water and scattered patches of baitfish.',
        clue: 'Try a diving lure along the edge where a fast predator can intercept prey.',
        weights: { mahi: 0.31, wahoo: 1, blackfin: 0.28, marlin: 0.13 },
      },
      {
        id: 'offshore-hump',
        name: 'Offshore Hump',
        x: 71,
        y: 54,
        depth: 155,
        closed: false,
        description:
          'The seabed rises sharply here. The current can gather schools of forage fish around the rise.',
        clue: 'Try drifting a bait beside the rise. The bait can fish well above the seabed.',
        weights: { mahi: 0.28, wahoo: 0.37, blackfin: 1, marlin: 0.21 },
      },
      {
        id: 'bluewater-seam',
        name: 'Bluewater Seam',
        x: 83,
        y: 25,
        depth: 410,
        closed: false,
        description: 'A seam of ripples marks a change in the surface current above deep water.',
        clue: 'Look for baitfish at the current edge. Troll a large skirted lure near the surface for blue marlin.',
        weights: { mahi: 0.62, wahoo: 0.39, blackfin: 0.72, marlin: 1 },
      },
    ],
    gear: [
      {
        id: 'surface-troll',
        name: 'Surface trolling feather',
        technique: 'troll',
        depth: 2,
        strength: 134,
        description: 'A light baitfish imitation trails behind the moving boat, close to the surface.',
        weights: { mahi: 1, wahoo: 0.36, blackfin: 0.36, marlin: 0 },
      },
      {
        id: 'diving-troll',
        name: 'Diving plug and wire',
        technique: 'troll',
        depth: 8,
        strength: 178,
        description: 'A diving lure swims below the wake. A wire bite leader protects against sharp teeth.',
        weights: { mahi: 0.36, wahoo: 1, blackfin: 0.34, marlin: 0 },
      },
      {
        id: 'drift-bait',
        name: 'Weighted drift bait',
        technique: 'drift',
        depth: 22,
        strength: 156,
        description: 'A weighted bait on an inline circle hook drifts below the surface with the current.',
        weights: { mahi: 0.28, wahoo: 0.32, blackfin: 1, marlin: 0 },
      },
      {
        id: 'marlin-troll',
        name: 'Heavy marlin trolling rig',
        technique: 'troll',
        depth: 1.5,
        strength: 356,
        description:
          'A heavy stand-up rod, two-speed reel and 80 lb class line pull a large skirted lure just below the surface.',
        weights: { mahi: 0.035, wahoo: 0.055, blackfin: 0.025, marlin: 1 },
      },
    ],
    safety: [
      'Wear a properly fitted life jacket and follow the skipper’s instructions.',
      'Check current marine forecasts, local fishing rules and sanctuary zones before a real trip.',
      'The crew handles hooks and releases fish in the water beside the boat.',
    ],
    sources: [
      sources.floridaRules,
      sources.sanctuary,
      sources.conditions,
      sources.chart,
      sources.current,
      sources.sonar,
      sources.release,
    ],
  },
  ice: {
    name: 'Finnish Lakeland',
    season: 'Midwinter',
    description:
      'A fictional forest lake in south-central Finland. Choose a marked area, complete the guide’s checks and fish vertically through one hole.',
    species: ['perch', 'pike', 'zander'],
    spots: [
      {
        id: 'stone-shelf',
        name: 'Stone Shelf',
        x: 28,
        y: 50,
        depth: 6,
        closed: false,
        description: 'Stones on a modest underwater shelf break up an otherwise flat bottom.',
        clue: 'Try a small jig near the change in depth. Schools can move up and down the shelf.',
        weights: { perch: 1, pike: 0.28, zander: 0.34 },
      },
      {
        id: 'reed-bay',
        name: 'Reed Bay',
        x: 29,
        y: 75,
        depth: 4,
        closed: false,
        description: 'A sheltered bay with remnants of plants and cover for ambush predators.',
        clue: 'A fish-shaped jig and a bite-resistant leader suit an ambush fish near the plants.',
        weights: { perch: 0.55, pike: 1, zander: 0.15 },
      },
      {
        id: 'basin-edge',
        name: 'Basin Edge',
        x: 66,
        y: 53,
        depth: 13,
        closed: false,
        description: 'The lake bed falls toward deeper, dimmer water.',
        clue: 'Try a slender weighted jig just above the floor where a predator might follow a school.',
        weights: { perch: 0.43, pike: 0.17, zander: 1 },
      },
      {
        id: 'inlet',
        name: 'Flowing Inlet',
        x: 78,
        y: 23,
        depth: 3,
        closed: true,
        description: 'The guide has closed this area because the inlet current can weaken ice.',
        clue: 'Choose a marked fishing area away from this closure.',
        weights: { perch: 0, pike: 0, zander: 0 },
      },
    ],
    gear: [
      {
        id: 'perch-jig',
        name: 'Small perch jig',
        technique: 'jig',
        depth: 4,
        strength: 27,
        description: 'A short light rod and small jig suit short lifts and clear pauses.',
        weights: { perch: 1, pike: 0.19, zander: 0.33 },
      },
      {
        id: 'pike-lure',
        name: 'Balanced lure and wire',
        technique: 'jig',
        depth: 3,
        strength: 68,
        description: 'A fish-shaped lure darts on a lift. A bite-resistant leader protects the line.',
        weights: { perch: 0.32, pike: 1, zander: 0.48 },
      },
      {
        id: 'zander-jig',
        name: 'Slim weighted jig',
        technique: 'jig',
        depth: 11,
        strength: 44,
        description:
          'A heavier baitfish imitation reaches the basin edge. Try short lifts close to the bottom.',
        weights: { perch: 0.44, pike: 0.33, zander: 1 },
      },
    ],
    safety: [
      'Follow the game guide’s access markings. Flowing Inlet is closed.',
      'Real ice varies from place to place and conditions can change quickly. A single hole or reading cannot prove a route safe.',
      'For a real outing follow official restrictions and go only with experienced adults who have checked local ice conditions.',
    ],
    sources: [
      sources.finnishLake,
      sources.finnishJig,
      sources.finnishRules,
      sources.finnishLimits,
      sources.iceSafety,
      sources.iceConditions,
      sources.iceRelease,
    ],
  },
}
