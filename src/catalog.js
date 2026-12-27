import { SOURCES } from './catalog-sources.js'

export { SOURCES }

function indexed(items) {
  return Object.fromEntries(items.map((item) => [item.id, item]))
}

function entry(id, name, description, references, fields) {
  const sourceIds = references.split(' ')
  return {
    id,
    name,
    description,
    sourceIds,
    sources: sourceIds.map((sourceId) => SOURCES[sourceId]),
    ...fields,
  }
}

function species(id, name, scientificName, danishName, references, facts, simulation) {
  return entry(id, name, facts.identification, references, {
    scientificName,
    danishName,
    localNames: { da: danishName },
    diet: facts.dietBySize.adult,
    habitat: facts.habitatPreferences,
    ...facts,
    ...simulation,
  })
}

// Size and length–weight relationships are illustrative game values.
export const SPECIES = indexed([
  species(
    'pike',
    'Northern pike',
    'Esox lucius',
    'gedde',
    'B1 B2 A1 A7 A8',
    {
      identification:
        'Long olive body with pale markings and a flattened snout. The dorsal and anal fins sit far back.',
      dietBySize: {
        juvenile: 'Small aquatic prey, with more small fish as it grows.',
        adult: 'Fish caught by ambush.',
      },
      habitatPreferences: 'Reeds, submerged plants, and cover edges. Larger pike can patrol deeper water.',
      waterType: 'Freshwater lakes and slow waters.',
      seasonalActivityNotes: 'Position can change with vegetation, prey, temperature and oxygen.',
      naturalRangeNotes: 'Native to Danish fresh waters.',
      commonAnglingMethods:
        'Work fish-shaped lures, spoons, large spinners or paddletails alongside cover. Use wire and carry suitable unhooking tools.',
      comparison: 'The flattened snout and rear-set fins distinguish pike from the two-dorsal-fin zander.',
      behavior: 'Ambushes prey from cover and makes short, directional bursts.',
    },
    {
      minLengthCm: 42,
      maxLengthCm: 105,
      weightCoefficient: 0.0000076,
      weightExponent: 3,
      fightPower: 1.05,
      layerPreferences: { surface: 0.55, mid: 1, bottom: 0.55 },
    },
  ),
  species(
    'perch',
    'European perch',
    'Perca fluviatilis',
    'aborre',
    'B3 B4 A1 A2 A3',
    {
      identification:
        'Dark vertical bars on a greenish body, red-orange lower fins, and a spiny first dorsal fin.',
      dietBySize: {
        juvenile: 'Small aquatic organisms.',
        adult: 'Larger perch increasingly prey on small fish.',
      },
      habitatPreferences: 'Nearshore structure, plant edges and deeper water close to the bank.',
      waterType: 'Freshwater lakes and rivers.',
      seasonalActivityNotes: 'Schools move through different layers as habitat and prey conditions change.',
      naturalRangeNotes: 'Native to Danish fresh waters.',
      commonAnglingMethods:
        'Try a small spinner, a small jig, or a worm or maggot on a light float rig. Keep hands clear of the spiny first dorsal during handling.',
      comparison: 'Perch have orange lower fins and a deeper body than the slender, large-eyed zander.',
      behavior: 'Groups shift between cover and open edges.',
    },
    {
      minLengthCm: 13,
      maxLengthCm: 42,
      weightCoefficient: 0.000016,
      weightExponent: 3,
      fightPower: 0.59,
      layerPreferences: { surface: 0.45, mid: 1, bottom: 0.85 },
    },
  ),
  species(
    'zander',
    'Zander',
    'Sander lucioperca',
    'sandart',
    'B3 B5 A1 A2',
    {
      identification: 'Slender body, two dorsal fins, dark markings, large eyes and canine-like teeth.',
      dietBySize: {
        juvenile: 'Small aquatic prey before shifting toward fish.',
        adult: 'Mainly small fish, often shoaling species.',
      },
      habitatPreferences:
        'Open, deeper corridors and reduced-light areas. Zander also move through midwater with prey.',
      waterType: 'Productive lakes and larger slow waters with established populations.',
      seasonalActivityNotes:
        'Lower light and moderate turbidity can favour zander. Prey and oxygen also shape their location.',
      naturalRangeNotes: 'Introduced in Denmark and included here in an established fictional population.',
      commonAnglingMethods:
        'Try a slim shad on a jig head, with a controlled fall and short lifts along a reachable drop-off.',
      comparison: 'Large eyes, a slender body and canine-like teeth distinguish zander from perch.',
      behavior: 'Follows prey through deep corridors and can pursue into midwater.',
    },
    {
      minLengthCm: 30,
      maxLengthCm: 79,
      weightCoefficient: 0.000009,
      weightExponent: 3,
      fightPower: 0.8,
      layerPreferences: { surface: 0.1, mid: 0.7, bottom: 1 },
    },
  ),
  species(
    'roach',
    'Common roach',
    'Rutilus rutilus',
    'skalle',
    'B4 A3 A4 A5',
    {
      identification: 'Small silver body, often reddish eyes and fins, and a fairly forward-facing mouth.',
      dietBySize: {
        juvenile: 'Zooplankton and small invertebrates.',
        adult: 'Zooplankton and small invertebrates in a varied diet.',
      },
      habitatPreferences: 'Shoals across lake margins and different layers depending on age and conditions.',
      waterType: 'Lakes, canals and slow rivers.',
      seasonalActivityNotes: 'Shoals shift between shelter and feeding water as conditions change.',
      naturalRangeNotes: 'Native to Danish fresh waters.',
      commonAnglingMethods:
        'Use a fine float, small hook and maggot, caster or bread. Adjust depth to find the shoal.',
      comparison: 'Look for rudd’s upward-facing mouth and gold tones rather than relying on red fins alone.',
      behavior: 'Mobile shoals use multiple layers and serve as prey for predators.',
    },
    {
      minLengthCm: 10,
      maxLengthCm: 31,
      weightCoefficient: 0.000013,
      weightExponent: 3,
      fightPower: 0.38,
      layerPreferences: { surface: 0.5, mid: 1, bottom: 0.67 },
    },
  ),
  species(
    'bream',
    'Common bream',
    'Abramis brama',
    'brasen',
    'B6 A4 A6',
    {
      identification:
        'Deep body with compressed sides. Younger fish are silver and older adults are often bronze.',
      dietBySize: { juvenile: 'Small aquatic prey.', adult: 'Bottom invertebrates over mud or silt.' },
      habitatPreferences: 'Soft-bottom transitions, silt flats and deeper open water.',
      waterType: 'Still and slow, often productive or turbid waters.',
      seasonalActivityNotes: 'Feeding shoals shift across stretches of suitable bottom.',
      naturalRangeNotes: 'Native to Danish fresh waters.',
      commonAnglingMethods:
        'Present worm, maggot, caster or corn near the bottom with a float or a running ledger.',
      comparison: 'A deep compressed body and bronze adults distinguish it from the slimmer roach.',
      behavior: 'Moving bottom-feeding shoals.',
    },
    {
      minLengthCm: 22,
      maxLengthCm: 60,
      weightCoefficient: 0.000017,
      weightExponent: 3,
      fightPower: 0.58,
      layerPreferences: { surface: 0.05, mid: 0.38, bottom: 1 },
    },
  ),
  species(
    'tench',
    'Tench',
    'Tinca tinca',
    'suder',
    'B7 A4 A5 A6',
    {
      identification: 'Olive-green colour, fine scales, rounded fins and small red eyes.',
      dietBySize: {
        juvenile: 'Small aquatic invertebrates.',
        adult: 'Invertebrates and some plant material.',
      },
      habitatPreferences: 'Quiet plant-rich margins over soft muddy bottom.',
      waterType: 'Ponds and quiet stretches of lakes.',
      seasonalActivityNotes:
        'Warm conditions can suit tench. Activity also changes with disturbance and temperature.',
      naturalRangeNotes: 'Occurs in Danish fresh waters.',
      commonAnglingMethods:
        'Fish corn, worm, maggot or caster near the bottom beside plants, with gear that can guide fish away from vegetation.',
      comparison: 'Round fins and olive-green flanks help separate tench from other coarse fish.',
      behavior: 'Less conspicuous feeding near plants and soft bottom.',
    },
    {
      minLengthCm: 20,
      maxLengthCm: 55,
      weightCoefficient: 0.000019,
      weightExponent: 3,
      fightPower: 0.76,
      layerPreferences: { surface: 0.05, mid: 0.42, bottom: 1 },
    },
  ),
  species(
    'rudd',
    'Common rudd',
    'Scardinius erythrophthalmus',
    'rudskalle',
    'A3 A6',
    {
      identification: 'Golden-silver sides, reddish fins and a noticeably upward-facing mouth.',
      dietBySize: {
        juvenile: 'Small aquatic prey.',
        adult: 'Small foods including insects at or near the surface.',
      },
      habitatPreferences: 'Sheltered plant margins and overhanging cover.',
      waterType: 'Ponds, small lakes and slow waters.',
      seasonalActivityNotes:
        'Look for shallow feeding cues when insects are available. Dimples can have several causes.',
      naturalRangeNotes: 'Occurs in Danish fresh waters.',
      commonAnglingMethods: 'Suspend maggots, bread or floating casters shallow near shelter.',
      comparison: 'An upward-facing mouth distinguishes rudd from the more forward-facing mouth of roach.',
      behavior: 'Small moving shoals frequently use the upper water.',
    },
    {
      minLengthCm: 10,
      maxLengthCm: 32,
      weightCoefficient: 0.000014,
      weightExponent: 3,
      fightPower: 0.4,
      layerPreferences: { surface: 1, mid: 0.58, bottom: 0.12 },
    },
  ),
  species(
    'carp',
    'Common carp',
    'Cyprinus carpio',
    'karpe',
    'B8 A4 A6 A9',
    {
      identification:
        'Robust body, two pairs of barbels and a long dorsal fin. Mirror and fully scaled forms are common carp.',
      dietBySize: {
        juvenile: 'Small animal and plant foods.',
        adult: 'Omnivorous, foraging over soft bottoms and plants.',
      },
      habitatPreferences:
        'Soft-bottom shallows in waters with established populations. Sometimes feeds at the surface.',
      waterType: 'Quiet freshwater lakes, ponds and reservoirs.',
      seasonalActivityNotes:
        'Surface feeding can occur in favourable conditions, with bottom feeding a regular pattern.',
      naturalRangeNotes: 'Introduced in Denmark and included here in an established fictional population.',
      commonAnglingMethods:
        'Match a running bottom or compatible hair rig with corn, pellets or boilies and tackle suited to long runs.',
      comparison: 'Barbels and a long dorsal fin separate common carp from tench.',
      behavior: 'Sparse strong fish that forage near the bottom and make long runs.',
    },
    {
      minLengthCm: 35,
      maxLengthCm: 85,
      weightCoefficient: 0.000021,
      weightExponent: 3,
      fightPower: 1.25,
      layerPreferences: { surface: 0.45, mid: 0.32, bottom: 1 },
    },
  ),
])

const speciesIds = Object.keys(SPECIES)
const affinityScores = { H: 1, M: 0.5, L: 0.12, '-': 0 }
const variantAffinities = {
  spoon: { perch: { small: 1, medium: 0.12, large: 0 } },
  plug: { perch: { small: 1, medium: 0.12, deep: 0.5 }, zander: { small: 0.12, medium: 0.12, deep: 0.5 } },
  paddle: {
    pike: { small: 0.5, slim: 0.5, large: 1 },
    perch: { small: 1, slim: 0.5, large: 0.12 },
    zander: { small: 0.5, slim: 1, large: 0.12 },
  },
  caster: { rudd: { sinking: 0.5, floating: 1 } },
}

function variant(
  id,
  name,
  sizeCm,
  massG,
  sinkMps,
  minSpeedMps = 0,
  maxSpeedMps = 0,
  runningDepthM = 0,
  hookSizeMm = 0,
) {
  return { id, name, sizeCm, massG, sinkMps, minSpeedMps, maxSpeedMps, runningDepthM, hookSizeMm }
}

function bait(
  id,
  name,
  description,
  references,
  { type, rigs, action, hookAssembly, variants, ratings, defaultVariantId = variants[0].id },
) {
  const affinity = Object.fromEntries(
    speciesIds.map((speciesId, index) => [speciesId, affinityScores[ratings[index]]]),
  )
  const affinityBySpeciesAndSize = Object.fromEntries(
    speciesIds.map((speciesId) => [
      speciesId,
      Object.fromEntries(
        variants.map((option) => [
          option.id,
          variantAffinities[id]?.[speciesId]?.[option.id] ?? affinity[speciesId],
        ]),
      ),
    ]),
  )
  const defaultVariant = variants.find((option) => option.id === defaultVariantId)
  return entry(id, name, description, references, {
    type,
    rigs,
    compatibleRigs: rigs,
    appropriateRigs: rigs,
    action,
    hookAssembly,
    variants,
    defaultVariantId,
    massG: defaultVariant.massG,
    sizeCm: defaultVariant.sizeCm,
    sinkMps: defaultVariant.sinkMps,
    affinity,
    affinityBySpeciesAndSize,
    floatSinkClass: defaultVariant.sinkMps > 0 ? 'sinking' : 'floating',
    actionBySpeed: { minMps: defaultVariant.minSpeedMps, maxMps: defaultVariant.maxSpeedMps },
  })
}

// Affinity labels are designer seeds from the specification, not estimated catch rates.
export const BAITS = indexed([
  bait(
    'worm',
    'Earthworm',
    'A moving natural bait. Fish a portion under a float or near the bottom.',
    'A3 A5 A6',
    {
      type: 'bait',
      rigs: ['float', 'ledger'],
      action: 'wriggle',
      hookAssembly: 'separate',
      ratings: '-HLMHHMM',
      variants: [
        variant('small', 'Small piece', 1.8, 0.5, 0.13),
        variant('medium', 'Longer worm', 4.5, 1.4, 0.16),
      ],
    },
  ),
  bait('maggot', 'Maggots', 'Small fly larvae for gentle casts on fine tackle.', 'A3 A4 A5 A6', {
    type: 'bait',
    rigs: ['float', 'ledger'],
    action: 'wriggle',
    hookAssembly: 'separate',
    ratings: '-H-HHHHM',
    variants: [
      variant('small', 'Single larva', 0.8, 0.12, 0.09),
      variant('medium', 'Small bunch', 1.3, 0.3, 0.1),
    ],
  }),
  bait(
    'caster',
    'Casters',
    'Firm fly pupae. Use the floating variant for shallow presentation.',
    'A4 A5 A6',
    {
      type: 'bait',
      rigs: ['float', 'ledger'],
      action: 'static',
      hookAssembly: 'separate',
      ratings: '-M-HHHHM',
      variants: [
        variant('sinking', 'Sinking caster', 0.8, 0.15, 0.12),
        variant('floating', 'Floating caster', 0.85, 0.09, -0.12),
      ],
    },
  ),
  bait('bread', 'Bread', 'A soft bread flake for fine float fishing. Handle and recast gently.', 'A4 A6 A9', {
    type: 'bait',
    rigs: ['float'],
    action: 'fragile',
    hookAssembly: 'separate',
    ratings: '---HMLHM',
    variants: [
      variant('small', 'Bread punch', 0.7, 0.14, 0.04),
      variant('floating', 'Floating flake', 1.8, 0.27, -0.16),
    ],
  }),
  bait(
    'corn',
    'Sweetcorn',
    'A soft grain suitable for single hooks or a compatible hair rig.',
    'A4 A5 A6 A9',
    {
      type: 'bait',
      rigs: ['float', 'ledger', 'hair'],
      action: 'static',
      hookAssembly: 'separate',
      ratings: '---MHHLH',
      variants: [
        variant('small', 'Single grain', 0.8, 0.27, 0.16),
        variant('medium', 'Two grains', 1.6, 0.54, 0.18),
      ],
    },
  ),
  bait(
    'pellet',
    'Sinking pellet',
    'A sinking manufactured hookbait. Match its size to hook or hair attachment.',
    'A6 A9',
    {
      type: 'bait',
      rigs: ['ledger', 'hair'],
      action: 'static',
      hookAssembly: 'separate',
      ratings: '---LMMLH',
      variants: [
        variant('small', 'Small pellet', 0.8, 0.35, 0.19),
        variant('large', 'Large pellet', 1.6, 1.3, 0.26),
      ],
    },
  ),
  bait('boilie', 'Boilie', 'Round prepared carp bait secured to a hair beside the single hook.', 'A6 A9', {
    type: 'bait',
    rigs: ['hair'],
    action: 'static',
    hookAssembly: 'hair',
    ratings: '----LL-H',
    variants: [variant('small', 'Small boilie', 1.2, 1, 0.2), variant('large', 'Large boilie', 2, 4.1, 0.32)],
  }),
  bait(
    'spinner_small',
    'Small inline spinner',
    'Retrieve fast enough to turn the blade and maintain its flash.',
    'A1 A3 A10',
    {
      type: 'lure',
      rigs: ['spin'],
      action: 'spin',
      hookAssembly: 'integrated',
      ratings: 'MHL-----',
      variants: [
        variant('small', 'Small blade', 3.5, 4, 0.46, 0.22, 1.55, 0.4, 6),
        variant('medium', 'Medium blade', 5.2, 8, 0.59, 0.25, 1.7, 0.5, 8),
      ],
    },
  ),
  bait(
    'spinner_large',
    'Large pike spinner',
    'A larger spinning blade. Use suitable predator tackle and a wire trace in pike water.',
    'A1 A7 A10',
    {
      type: 'lure',
      rigs: ['spin'],
      action: 'spin',
      hookAssembly: 'integrated',
      ratings: 'HLL-----',
      variants: [
        variant('medium', 'Predator blade', 10, 21, 0.58, 0.24, 1.7, 0.5, 13),
        variant('large', 'Large predator blade', 14, 34, 0.73, 0.26, 1.75, 0.7, 16),
      ],
    },
  ),
  bait(
    'spoon',
    'Metal spoon',
    'Concave metal flashes and wobbles on the retrieve, then sinks on the pause.',
    'A1 A10',
    {
      type: 'lure',
      rigs: ['spin'],
      action: 'wobble',
      hookAssembly: 'integrated',
      ratings: 'HHL-----',
      defaultVariantId: 'medium',
      variants: [
        variant('small', 'Small spoon', 4.5, 7, 0.54, 0.26, 1.3, 0.55, 7),
        variant('medium', 'Predator spoon', 9, 23, 0.68, 0.25, 1.4, 0.7, 12),
        variant('large', 'Heavy spoon', 12, 39, 0.87, 0.28, 1.5, 0.9, 16),
      ],
    },
  ),
  bait(
    'plug',
    'Minnow plug',
    'A hard lure with a lip. Its profile and lip set the running layer when retrieved.',
    'A1 A2 A10',
    {
      type: 'lure',
      rigs: ['spin'],
      action: 'dive',
      hookAssembly: 'integrated',
      ratings: 'HHM-----',
      defaultVariantId: 'medium',
      variants: [
        variant('small', 'Small shallow minnow', 4.5, 6, -0.2, 0.15, 1.15, 0.55, 6),
        variant('medium', 'Shallow predator minnow', 10, 19, -0.19, 0.16, 1.4, 1.1, 13),
        variant('deep', 'Slim diving minnow', 8, 14, -0.1, 0.25, 1.5, 2.8, 10),
      ],
    },
  ),
  bait(
    'paddle',
    'Soft paddletail',
    'Swim the flexible fish imitation or pause it on a suitable jig head.',
    'A1 A2',
    {
      type: 'lure',
      rigs: ['spin'],
      action: 'paddle',
      hookAssembly: 'jig',
      ratings: 'HHH-----',
      defaultVariantId: 'large',
      variants: [
        variant('small', 'Small paddletail', 5, 7, 0.37, 0.13, 1.15, 0.6, 7),
        variant('slim', 'Slim paddletail', 8, 13, 0.57, 0.15, 1.26, 1.5, 10),
        variant('large', 'Large paddletail', 13, 25, 0.6, 0.12, 1.3, 1, 14),
      ],
    },
  ),
  bait(
    'jig',
    'Slim shad jig',
    'Let the weighted shad fall, lift it briefly and pause. Bottom contact can also bring snags.',
    'A1 A2',
    {
      type: 'lure',
      rigs: ['spin'],
      action: 'jig',
      hookAssembly: 'jig',
      ratings: 'MHH-----',
      defaultVariantId: 'medium',
      variants: [
        variant('small', 'Light jig head', 5, 6, 0.44, 0.1, 1.05, 1.3, 6),
        variant('medium', 'Medium jig head', 8, 16, 0.69, 0.1, 1.15, 2.5, 9),
        variant('large', 'Heavy jig head', 10, 27, 0.97, 0.1, 1.2, 3.8, 12),
      ],
    },
  ),
])

export function getBaitVariant(baitId, variantId) {
  const bait = getItem(BAITS, baitId)
  return bait?.variants.find((option) => option.id === (variantId ?? bait.defaultVariantId))
}

export function getAffinity(baitId, speciesId, variantId, fishLengthCm) {
  const bait = getItem(BAITS, baitId)
  const option = getBaitVariant(baitId, variantId)
  const affinity = bait?.affinityBySpeciesAndSize[speciesId]?.[option?.id] ?? 0
  if (!option || affinity === 0) return 0
  if (!Number.isFinite(fishLengthCm) || fishLengthCm <= 0) return affinity

  const lure = bait.type === 'lure'
  const portion = lure ? option.sizeCm : Math.max(option.massG ** (1 / 3), option.sizeCm * 0.38)
  const limitingRatio = lure ? 0.38 : 0.14
  const ratio = portion / fishLengthCm
  if (ratio > limitingRatio) return 0
  return affinity * Math.min(1, (limitingRatio - ratio) / (limitingRatio * 0.45))
}

export const RIGS = indexed([
  entry(
    'spin',
    'Spinning / jig',
    'Retrieve a hooked lure or lift and drop a weighted soft shad.',
    'A1 A2 A7 A10',
    {
      components: ['Rod', 'Reel', 'Main line', 'Trace', 'Lure and integrated hook'],
      massG: 0,
    },
  ),
  entry(
    'float',
    'Float rig',
    'Balance shot under the float and adjust the distance from float to bait.',
    'A3 A4 A10',
    {
      components: ['Rod', 'Reel', 'Main line', 'Float', 'Split shot', 'Single bait hook'],
      massG: 3,
    },
  ),
  entry(
    'ledger',
    'Running ledger',
    'A running sinker keeps bait near the bottom and can slide off if the main line breaks. Watch the line and rod tip.',
    'A4 A6 A8 A10',
    {
      components: ['Rod', 'Reel', 'Main line', 'Running sinker', 'Single bait hook'],
      massG: 14,
    },
  ),
  entry(
    'hair',
    'Hair rig',
    'The bait sits beside a single hook on a short hair, with a running weight for bottom presentation.',
    'A6 A8 A9',
    {
      components: ['Rod', 'Reel', 'Main line', 'Running sinker', 'Single hook and hair'],
      massG: 25,
    },
  ),
])

export const RODS = indexed([
  entry('float_light', 'Light float rod', 'A soft tip cushions fine line and light float rigs.', 'A10 A11', {
    minCastG: 1,
    maxCastG: 10,
    flex: 0.83,
    rigs: ['float'],
  }),
  entry(
    'spin_light',
    'Light spinning rod',
    'Loads easily with small spinners and light jig heads.',
    'A1 A10 A11',
    { minCastG: 3, maxCastG: 15, flex: 0.65, rigs: ['spin', 'float'] },
  ),
  entry(
    'spin_medium',
    'Medium spinning rod',
    'A flexible general spinning rod for medium lures and compact bottom rigs.',
    'A1 A10 A11',
    { minCastG: 5, maxCastG: 29, flex: 0.58, rigs: ['spin', 'float', 'ledger'] },
  ),
  entry(
    'predator',
    'Predator spinning rod',
    'A stronger rod that loads under pike-sized lures and absorbs sudden runs.',
    'A7 A8 A11',
    { minCastG: 12, maxCastG: 60, flex: 0.5, rigs: ['spin', 'ledger'] },
  ),
  entry(
    'feeder',
    'Medium-heavy feeder rod',
    'A responsive tip signals bottom bites while a stronger blank can handle heavier running weights.',
    'A6 A9 A10 A11',
    { minCastG: 9, maxCastG: 74, flex: 0.68, rigs: ['ledger', 'hair'] },
  ),
])

export const REELS = indexed([
  entry(
    'small',
    'Small fixed-spool reel',
    'Light reel with a short retrieve and fine adjustment at low drag.',
    'A10 A11',
    { capacityM: 75, retrieveMps: 0.72, maxDragN: 24 },
  ),
  entry(
    'medium',
    'Medium fixed-spool reel',
    'General inshore capacity and a wider range of drag adjustment.',
    'A10 A11',
    { capacityM: 120, retrieveMps: 0.91, maxDragN: 47 },
  ),
  entry(
    'large',
    'Large fixed-spool reel',
    'More capacity for long runs and a higher drag range.',
    'A7 A9 A11',
    { capacityM: 170, retrieveMps: 1.08, maxDragN: 64 },
  ),
])

export const LINES = indexed([
  entry(
    'mono_fine',
    'Fine monofilament',
    'Thin, stretchy line for delicate rigs. Game rating: 21 N / 0.16 mm.',
    'A4 A10 A11',
    { strengthN: 21, diameterMm: 0.16, stretch: 0.24 },
  ),
  entry(
    'mono_medium',
    'Medium monofilament',
    'Stretch cushions a lively fish. Game rating: 44 N / 0.24 mm.',
    'A10 A11',
    { strengthN: 44, diameterMm: 0.24, stretch: 0.21 },
  ),
  entry(
    'braid',
    'Braided main line',
    'Low stretch helps show lure and line movement. Game rating: 68 N / 0.19 mm.',
    'A7 A10 A11',
    { strengthN: 68, diameterMm: 0.19, stretch: 0.04 },
  ),
  entry(
    'heavy',
    'Heavy predator monofilament',
    'A strong and thicker line suited to heavier tackle. Game rating: 97 N / 0.36 mm.',
    'A7 A9 A11',
    { strengthN: 97, diameterMm: 0.36, stretch: 0.19 },
  ),
])

export const LEADERS = indexed([
  entry('none', 'No leader', 'The main line ties directly to the terminal setup.', 'A4 A10', {
    strengthN: null,
    wire: false,
  }),
  entry('mono', 'Fine mono leader', 'A fine leader for small bait. Game rating: 18 N.', 'A4 A10', {
    strengthN: 18,
    wire: false,
  }),
  entry(
    'abrasion',
    'Abrasion-resistant leader',
    'Helps around rocks and soft cover. Pike teeth still require wire. Game rating: 60 N.',
    'A7 A8',
    { strengthN: 60, wire: false },
  ),
  entry(
    'wire',
    'Wire predator trace',
    'A bite-resistant trace for targeting pike. Game rating: 86 N.',
    'A7 A8',
    { strengthN: 86, wire: true },
  ),
])

export const HOOKS = indexed([
  entry(
    'fine',
    'Fine single hook',
    'Small gape for a maggot, caster or bread punch. Illustrative sizes 20–16.',
    'A4 A5 A8',
    { gapeMm: 3 },
  ),
  entry(
    'medium',
    'Medium single hook',
    'Mid-sized gape for worm portions and grains. Illustrative sizes 14–10.',
    'A4 A5 A8',
    { gapeMm: 6 },
  ),
  entry(
    'large',
    'Robust single hook',
    'A larger gape for a hair rig or substantial bottom bait. Illustrative sizes 8–4.',
    'A4 A8 A9',
    { gapeMm: 10 },
  ),
])

export const WEIGHTS = indexed([
  entry('float_light', 'Small float and balanced shot', 'Light buoyancy and shot for fine baits.', 'A4 A10', {
    rigs: ['float'],
    massG: 3,
    maxBaitMassG: 0.8,
  }),
  entry(
    'float_medium',
    'Medium float and balanced shot',
    'More buoyancy for a bulkier float presentation.',
    'A4 A10',
    { rigs: ['float'], massG: 5, maxBaitMassG: 2 },
  ),
  entry(
    'ledger_light',
    'Light running sinker',
    'Low casting mass for a reachable bottom zone.',
    'A6 A8 A10',
    { rigs: ['ledger'], massG: 14 },
  ),
  entry(
    'ledger_heavy',
    'Heavy running sinker',
    'Holds the hookbait near the bottom with more resistance to drift.',
    'A6 A8 A10',
    { rigs: ['ledger', 'hair'], massG: 25 },
  ),
  entry(
    'feeder',
    'Running feeder',
    'A separate feed container and sliding weight. Heavier when loaded.',
    'A4 A6 A8 A10',
    { rigs: ['ledger', 'hair'], massG: 38 },
  ),
])

export const LANDING_KIT = entry(
  'landing_kit',
  'Landing and release kit',
  'A soft knotless net, wet unhooking mat, forceps and disgorger. A predator setup also includes wire cutters. Wet hands before contact and minimize air exposure.',
  'A7 A8',
  { autoIncluded: true },
)

export const RESPONSIBLE_FISHING =
  'All missions are fictional and release only. Check local access, licences, size and season rules, and permitted methods before fishing a real water.'

export const SIMULATION_NOTES = [
  'Depths, durations, tackle ratings and size ranges describe this game.',
  'Affinity scores are illustrative balance values and do not predict fishing success.',
  'Ripples and bubbles can have multiple causes. A fish’s identity is confirmed when it is landed.',
]

function spot(
  id,
  mapId,
  name,
  description,
  clue,
  { x, z, depthMinM, depthMaxM, cover, substrate, habitat, speciesWeights },
) {
  return {
    id,
    mapId,
    name,
    description,
    clue,
    x,
    z,
    depthMinM,
    depthMaxM,
    depthM: (depthMinM + depthMaxM) / 2,
    cover,
    substrate,
    habitat,
    speciesWeights,
    validCastArea: { minDistanceM: 4, maxDistanceM: mapId === 'reedwater' ? 45 : 55 },
  }
}

export const SPOTS = indexed([
  spot(
    'reeds',
    'reedwater',
    'Reed margin',
    'A gently shelving edge where vegetation meets open water.',
    'Look for a clear retrieve path alongside the reeds.',
    {
      x: 0.23,
      z: 0.67,
      depthMinM: 0.7,
      depthMaxM: 2,
      cover: 0.78,
      substrate: 'plants and silt',
      habitat: 'reeds',
      speciesWeights: { pike: 1, perch: 0.85, roach: 0.68, bream: 0.28, tench: 0.65, rudd: 0.74 },
    },
  ),
  spot(
    'stones',
    'reedwater',
    'Stony drop',
    'A nearshore slope passes from pebbles into deeper open water.',
    'Explore the edge in stages to find which layer is active.',
    {
      x: 0.61,
      z: 0.34,
      depthMinM: 1,
      depthMaxM: 4,
      cover: 0.29,
      substrate: 'stone and gravel',
      habitat: 'edge',
      speciesWeights: { pike: 0.61, perch: 1, roach: 0.86, bream: 0.51, tench: 0.22, rudd: 0.3 },
    },
  ),
  spot(
    'bay',
    'reedwater',
    'Sheltered silty bay',
    'Quiet water with a soft bottom and scattered lily pads.',
    'Bottom-feeding signs and surface dimples suggest different layers to explore.',
    {
      x: 0.75,
      z: 0.73,
      depthMinM: 0.8,
      depthMaxM: 3,
      cover: 0.65,
      substrate: 'silt and lilies',
      habitat: 'bay',
      speciesWeights: { pike: 0.54, perch: 0.44, roach: 1, bream: 0.63, tench: 1, rudd: 1 },
    },
  ),
  spot(
    'shelf',
    'deepmere',
    'Silt shelf',
    'A broad reachable shelf that falls into the reservoir basin.',
    'A running ledger keeps small food bait near this soft bottom.',
    {
      x: 0.22,
      z: 0.63,
      depthMinM: 2,
      depthMaxM: 5,
      cover: 0.18,
      substrate: 'silt',
      habitat: 'silt',
      speciesWeights: { pike: 0.4, perch: 0.71, roach: 0.71, bream: 1, zander: 0.74, carp: 0.42 },
    },
  ),
  spot(
    'dropoff',
    'deepmere',
    'Reservoir drop-off',
    'A steep transition into a deeper open corridor.',
    'Control jig descent and explore the reachable slope.',
    {
      x: 0.62,
      z: 0.33,
      depthMinM: 3,
      depthMaxM: 7,
      cover: 0.13,
      substrate: 'stone and clay',
      habitat: 'drop',
      speciesWeights: { pike: 0.7, perch: 1, roach: 0.54, bream: 0.69, zander: 1, carp: 0.2 },
    },
  ),
  spot(
    'shallows',
    'deepmere',
    'Soft-bottom shallows',
    'The sheltered inlet has scattered plants over soft bottom.',
    'Choose a clear landing path and keep bottom bait close to shelter.',
    {
      x: 0.76,
      z: 0.71,
      depthMinM: 0.9,
      depthMaxM: 3.5,
      cover: 0.51,
      substrate: 'plants and silt',
      habitat: 'shallows',
      speciesWeights: { pike: 0.85, perch: 0.66, roach: 1, bream: 0.78, zander: 0.28, carp: 1 },
    },
  ),
])

function lake(id, name, description, maxDepthM, clarity, spotIds, populations, depthGrid) {
  return entry(id, name, description, 'B9 A8', {
    maxDepthM,
    clarity,
    spotIds,
    populations,
    speciesRoster: Object.keys(populations),
    depthGrid,
    bounds: { widthM: id === 'reedwater' ? 95 : 135, lengthM: id === 'reedwater' ? 75 : 125 },
    oxygenProfile: id === 'reedwater' ? [1, 0.95, 0.77] : [1, 0.89, 0.64],
    fictional: true,
    rules: {
      id: id + '_release',
      permittedMethods: ['float', 'spin', 'ledger', 'hair'],
      releaseRequired: true,
      accessRestrictions: 'Use only the marked fishing positions.',
      closedPeriods: 'No closed period is modelled in this fictional scenario.',
      groundbaitPermitted: false,
    },
  })
}

export const MAPS = indexed([
  lake(
    'reedwater',
    'Reedwater Lake',
    'A fictional moderately clear lake with a gradual shelf, reed cover and a sheltered silty bay.',
    6,
    0.7,
    ['reeds', 'stones', 'bay'],
    { pike: 0.64, perch: 0.93, roach: 1, bream: 0.57, tench: 0.5, rudd: 0.69 },
    [
      [0, 0, 0.7, 1, 0],
      [0, 1.5, 2.4, 3.7, 1],
      [0.7, 2.1, 4.7, 6, 2],
      [0, 1.2, 3.1, 2.9, 0.8],
      [0, 0, 0.4, 0.6, 0],
    ],
  ),
  lake(
    'deepmere',
    'Deepmere Reservoir',
    'A fictional, mildly turbid reservoir with a steep drop-off and isolated soft-bottom shallows.',
    12,
    0.48,
    ['shelf', 'dropoff', 'shallows'],
    { pike: 0.48, perch: 0.78, roach: 0.62, bream: 0.84, zander: 0.67, carp: 0.34 },
    [
      [0, 0, 1.4, 3.5, 0],
      [0, 2.2, 5.3, 8.3, 2],
      [1.7, 4.6, 8, 12, 4],
      [0, 3.1, 6.7, 5.3, 1.5],
      [0, 1.5, 2.7, 1.7, 0],
    ],
  ),
])

for (const fish of Object.values(SPECIES)) {
  fish.availability = Object.values(MAPS)
    .filter((map) => map.speciesRoster.includes(fish.id))
    .map((map) => map.name)
}

function mission(id, title, targetCount, mapId, conditions, objective, briefing, starterConfig) {
  return {
    id,
    title,
    targetSpeciesId: id,
    targetCount,
    mapId,
    conditions,
    durationSeconds: 360,
    objective,
    briefing,
    tutorialFlags: id === 'pike' ? ['casting_practice'] : [],
    fictionalRulesId: MAPS[mapId].rules.id,
    starterConfig: { landingKit: true, ...starterConfig },
  }
}

function conditions(label, light, windMps, windDirection, temperatureC, clarity, timeOfDay) {
  return { label, light, windMps, windDirection, temperatureC, clarity, timeOfDay }
}

export const MISSIONS = [
  mission(
    'pike',
    'Lake Edge',
    1,
    'reedwater',
    conditions('Overcast · light wind', 0.53, 2.5, 0.82, 15, 0.7, 'Late afternoon'),
    'Use a safe predator setup and retrieve along cover.',
    'Look for the boundary between the reeds and open water. Cast along it and vary the retrieve.',
    {
      spotId: 'reeds',
      rigId: 'spin',
      rodId: 'predator',
      reelId: 'medium',
      lineId: 'braid',
      leaderId: 'wire',
      baitId: 'paddle',
      variantId: 'large',
    },
  ),
  mission(
    'perch',
    'Stripes at the drop',
    1,
    'reedwater',
    conditions('Bright · calm', 0.88, 0.6, 1.26, 16, 0.73, 'Morning'),
    'Compare a small lure and worm float near the depth edge.',
    'Perch move between the slope and the open edge. Start with a small lure and change depth before moving shore position.',
    {
      spotId: 'stones',
      rigId: 'spin',
      rodId: 'spin_light',
      reelId: 'small',
      lineId: 'mono_medium',
      leaderId: 'wire',
      baitId: 'spinner_small',
      variantId: 'small',
    },
  ),
  mission(
    'roach',
    'Silver shoal',
    2,
    'reedwater',
    conditions('Fine daylight', 0.77, 1.1, 0.6, 16, 0.72, 'Daytime'),
    'Use small bait and adjust float depth to find a shoal.',
    'Look for subtle movement on the float. Land and release two roach before the session ends.',
    {
      spotId: 'stones',
      rigId: 'float',
      rodId: 'float_light',
      reelId: 'small',
      lineId: 'mono_fine',
      leaderId: 'mono',
      hookId: 'fine',
      baitId: 'maggot',
      floatDepthM: 1.35,
    },
  ),
  mission(
    'tench',
    'The quiet bay',
    1,
    'reedwater',
    conditions('Mild · sheltered', 0.59, 0.8, 0.5, 19, 0.69, 'Early morning'),
    'Present food close to the bottom alongside plants.',
    'Choose a clear route around the lily pads. The soft bottom is reachable with a light running sinker.',
    {
      spotId: 'bay',
      rigId: 'ledger',
      rodId: 'spin_medium',
      reelId: 'medium',
      lineId: 'mono_medium',
      leaderId: 'abrasion',
      hookId: 'medium',
      baitId: 'corn',
    },
  ),
  mission(
    'rudd',
    'Surface signs',
    1,
    'reedwater',
    conditions('Calm evening', 0.45, 0.35, 0.9, 17, 0.7, 'Evening'),
    'Use a shallow natural bait and watch the surface.',
    'Try a shallow float near shelter. Surface dimples have several possible causes.',
    {
      spotId: 'bay',
      rigId: 'float',
      rodId: 'float_light',
      reelId: 'small',
      lineId: 'mono_fine',
      leaderId: 'mono',
      hookId: 'fine',
      baitId: 'caster',
      variantId: 'floating',
      floatDepthM: 0.32,
    },
  ),
  mission(
    'bream',
    'Silt patrol',
    1,
    'deepmere',
    conditions('Mildly turbid', 0.58, 1.5, 1.2, 15, 0.48, 'Early morning'),
    'Keep bait near the silt flat and allow time for shoals to move through.',
    'Use a running bottom rig to fish the reachable shelf. Watch the tip and line for movement.',
    {
      spotId: 'shelf',
      rigId: 'ledger',
      rodId: 'feeder',
      reelId: 'medium',
      lineId: 'mono_medium',
      leaderId: 'abrasion',
      hookId: 'medium',
      baitId: 'worm',
      variantId: 'medium',
    },
  ),
  mission(
    'zander',
    'After dusk',
    1,
    'deepmere',
    conditions('Low light', 0.26, 1.9, 0.73, 14, 0.43, 'Dusk'),
    'Control jig fall and work the reachable depth transition.',
    'Allow the jig to descend along the drop-off. Short lifts and pauses keep it in the chosen layer.',
    {
      spotId: 'dropoff',
      rigId: 'spin',
      rodId: 'spin_medium',
      reelId: 'medium',
      lineId: 'braid',
      leaderId: 'wire',
      baitId: 'jig',
      variantId: 'medium',
    },
  ),
  mission(
    'carp',
    'Patient approach',
    1,
    'deepmere',
    conditions('Mild morning', 0.66, 1.3, 0.92, 18, 0.49, 'Morning'),
    'Set a robust bottom rig and manage long runs.',
    'A short hair holds the bait beside the hook. Choose a clear landing route before casting to the soft-bottom shallows.',
    {
      spotId: 'shallows',
      rigId: 'hair',
      rodId: 'feeder',
      reelId: 'large',
      lineId: 'heavy',
      leaderId: 'abrasion',
      hookId: 'large',
      baitId: 'boilie',
    },
  ),
]

function resolveMission(missionOrId) {
  if (typeof missionOrId === 'number') return MISSIONS[missionOrId]
  const id = typeof missionOrId === 'string' ? missionOrId : missionOrId?.id
  return MISSIONS.find((mission) => mission.id === id)
}

const defaultWeights = { float: 'float_light', ledger: 'ledger_light', hair: 'ledger_heavy' }

export function defaultConfiguration(missionOrId = 'pike') {
  const mission = resolveMission(missionOrId)
  if (!mission) throw new RangeError('Unknown fishing mission.')
  const config = { ...mission.starterConfig }
  return {
    ...config,
    leaderId: config.leaderId ?? 'none',
    hookId: config.hookId ?? null,
    variantId: config.variantId ?? BAITS[config.baitId].defaultVariantId,
    weightId: defaultWeights[config.rigId],
    floatDepthM: config.floatDepthM ?? 1,
  }
}

function getItem(collection, id) {
  return Object.hasOwn(collection, id) ? collection[id] : undefined
}

export function validateConfiguration(config = {}, missionOrId = 'pike') {
  const errors = []
  const warnings = []
  const mission = resolveMission(missionOrId)
  const map = mission && MAPS[mission.mapId]
  if (!map) return { valid: false, errors: ['Choose a known mission.'], warnings, effective: null }
  config ??= {}

  const spot = getItem(SPOTS, config.spotId)
  const rod = getItem(RODS, config.rodId)
  const reel = getItem(REELS, config.reelId)
  const line = getItem(LINES, config.lineId)
  const leader = getItem(LEADERS, config.leaderId ?? 'none')
  const rig = getItem(RIGS, config.rigId)
  const bait = getItem(BAITS, config.baitId ?? config.baitOrLureId)
  const selectedHook = getItem(HOOKS, config.hookId)
  const hook = rig?.id === 'spin' ? null : selectedHook
  const variant = bait && getBaitVariant(bait.id, config.variantId)
  const weight = rig?.id === 'spin' ? null : getItem(WEIGHTS, config.weightId ?? defaultWeights[rig?.id])
  const floatDepthM = config.floatDepthM ?? 1

  if (spot?.mapId !== map.id) errors.push('Select a shore position on this lake.')
  if (!rod) errors.push('Select a rod.')
  if (!reel) errors.push('Select a reel.')
  if (!line) errors.push('Select a main line.')
  if (!leader) errors.push('Select a valid leader or no leader.')
  if (!rig || !map.rules.permittedMethods.includes(rig.id))
    errors.push('Select a rig permitted for this mission.')
  if (!bait || !variant) errors.push('Select an available bait or lure and a valid size.')
  if (config.landingKit === false) errors.push('Include the landing and release kit.')

  if (bait && rig && !bait.rigs.includes(rig.id))
    errors.push(bait.name + ' is incompatible with the ' + rig.name.toLowerCase() + '.')
  if (rod && rig && !rod.rigs.includes(rig.id)) errors.push(rod.name + ' does not support this rig.')
  if (rig?.id === 'spin' && config.hookId && config.hookId !== 'none')
    errors.push('The lure already has a hook. Remove the separate hook.')
  if (rig && rig.id !== 'spin' && !hook) errors.push('Attach a compatible single hook to the food-bait rig.')
  if (rig && rig.id !== 'spin' && !weight?.rigs.includes(rig.id))
    errors.push('Select a float or running weight matched to the rig.')
  if (rig?.id === 'hair' && hook && hook.id !== 'large')
    errors.push('The hair rig needs a robust single hook.')
  if (rig?.id === 'hair' && line && line.strengthN < 40)
    errors.push('Use stronger main line for the hair rig.')
  if (rig?.id === 'float' && (!Number.isFinite(floatDepthM) || floatDepthM < 0.15 || floatDepthM > 4.5)) {
    errors.push('Set float depth between 0.15 and 4.5 m.')
  }
  if (rig?.id === 'float' && variant?.massG > weight?.maxBaitMassG)
    errors.push('Select a float with enough buoyancy for this bait.')
  if (rig?.id === 'float' && spot && Number.isFinite(floatDepthM) && floatDepthM > spot.depthMaxM) {
    warnings.push(
      'The float is set deeper than this spot. It may show bottom contact instead of a suspended bait.',
    )
  }

  const castMassG = (weight?.massG ?? 0) + (variant?.massG ?? 0)
  if (rod && variant && castMassG > rod.maxCastG)
    errors.push('The rig exceeds this rod’s maximum casting load.')
  if (rod && variant && castMassG < rod.minCastG)
    warnings.push('This rig is light for the rod and may cast less effectively.')

  const pikeWater = map.speciesRoster.includes('pike')
  const predatorLure = bait?.type === 'lure' && (mission.targetSpeciesId === 'pike' || variant?.sizeCm >= 9)
  if (pikeWater && predatorLure && !leader?.wire)
    errors.push('Fit a wire trace for a pike-targeting lure in this water.')
  if (pikeWater && bait?.type === 'lure' && !predatorLure && !leader?.wire) {
    warnings.push('Pike may also take a smaller lure. A wire trace reduces bite-through risk.')
  }
  if (predatorLure && line?.strengthN < 35)
    warnings.push('A stronger main line can help control powerful predator runs.')
  if (bait && variant && getAffinity(bait.id, mission.targetSpeciesId, variant.id) < 0.2) {
    warnings.push('This bait is unlikely to attract the target. Other species may still take it.')
  }
  if (variant && bait?.action === 'jig' && variant.sinkMps > 0.8 && spot?.cover > 0.5) {
    warnings.push('The heavy jig descends quickly and may snag in shallow vegetation.')
  }
  if (hook && variant && bait?.type === 'bait' && rig?.id !== 'hair' && hook.gapeMm < variant.sizeCm * 1.1) {
    warnings.push('The hook is small for this bait portion. A larger gape may help.')
  }

  const valid = errors.length === 0
  const lineStrengthN = valid ? Math.min(line.strengthN, leader.strengthN ?? Infinity) : 0
  const effective = valid
    ? {
        spot,
        rod,
        reel,
        line,
        leader,
        hook,
        bait,
        variant,
        rig,
        weight,
        castMassG,
        lineStrengthN,
        maxDragN: Math.min(lineStrengthN, reel.maxDragN),
        floatDepthM,
        landingKit: LANDING_KIT,
      }
    : null
  return { valid, errors, warnings, effective }
}

export function validateCatalog() {
  const errors = []
  const groups = [SPECIES, BAITS, RIGS, RODS, REELS, LINES, LEADERS, HOOKS, WEIGHTS, MAPS]
  for (const group of groups) {
    for (const item of Object.values(group)) {
      if (!item.id || !item.name || !item.sourceIds.length || item.sources.some((source) => !source?.url)) {
        errors.push('Missing catalog identity or research provenance for ' + item.id + '.')
      }
    }
  }
  for (const bait of Object.values(BAITS)) {
    if (!bait.variants.length || !getBaitVariant(bait.id) || bait.rigs.some((id) => !getItem(RIGS, id))) {
      errors.push('Invalid rig or size for ' + bait.id + '.')
    }
    if (speciesIds.some((id) => !Number.isFinite(bait.affinity[id])))
      errors.push('Incomplete affinities for ' + bait.id + '.')
  }
  for (const map of Object.values(MAPS)) {
    if (map.spotIds.some((id) => SPOTS[id]?.mapId !== map.id))
      errors.push('Invalid shore position in ' + map.id + '.')
    if (map.speciesRoster.some((id) => !getItem(SPECIES, id)))
      errors.push('Unknown species in ' + map.id + '.')
    if (
      map.spotIds.some((id) =>
        Object.keys(SPOTS[id]?.speciesWeights ?? {}).some(
          (speciesId) => !map.speciesRoster.includes(speciesId),
        ),
      )
    ) {
      errors.push('Shore habitat contains a species absent from ' + map.id + '.')
    }
  }
  for (const mission of MISSIONS) {
    if (!MAPS[mission.mapId]?.speciesRoster.includes(mission.targetSpeciesId))
      errors.push('Missing target population for ' + mission.id + '.')
    const config = validateConfiguration(defaultConfiguration(mission), mission)
    if (!config.valid) errors.push('Invalid starter configuration for ' + mission.id + '.')
  }
  return errors
}
