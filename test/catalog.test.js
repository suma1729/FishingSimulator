import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BAITS,
  MAPS,
  MISSIONS,
  RIGS,
  SOURCES,
  SPECIES,
  defaultConfiguration,
  getAffinity,
  getBaitVariant,
  validateCatalog,
  validateConfiguration,
} from '../src/catalog.js'

test('catalog covers the full release with source links and playable starter setups', () => {
  assert.deepEqual(validateCatalog(), [])
  assert.equal(Object.keys(SPECIES).length, 8)
  assert.equal(Object.keys(BAITS).length, 13)
  assert.deepEqual(Object.keys(RIGS), ['spin', 'float', 'ledger', 'hair'])
  assert.deepEqual(
    MISSIONS.map((mission) => mission.id),
    ['pike', 'perch', 'roach', 'tench', 'rudd', 'bream', 'zander', 'carp'],
  )
  for (const mission of MISSIONS) {
    const configuration = defaultConfiguration(mission)
    const result = validateConfiguration(configuration, mission)
    assert.equal(result.valid, true, result.errors.join(' '))
    assert.deepEqual(result.warnings, [])
    assert.ok(result.effective.castMassG > 0)
    assert.ok(result.effective.lineStrengthN > 0)
    assert.ok(MAPS[mission.mapId].speciesRoster.includes(mission.targetSpeciesId))
    assert.equal(MAPS[mission.mapId].rules.releaseRequired, true)
  }
  assert.equal(MISSIONS.find((mission) => mission.id === 'roach').targetCount, 2)
  assert.equal(MAPS.reedwater.speciesRoster.includes('zander'), false)
  assert.ok(SPECIES.pike.sourceIds.includes('B1'))
  assert.ok(SOURCES.B1.links.every((link) => link.url.startsWith('https://')))
  assert.equal(BAITS.deadfish, undefined)
})

test('pike safety and integrated hooks distinguish deliberate targeting from incidental pike risk', () => {
  const predator = defaultConfiguration('pike')
  const noWire = validateConfiguration({ ...predator, leaderId: 'abrasion' }, 'pike')
  assert.equal(noWire.valid, false)
  assert.match(noWire.errors.join(' '), /wire trace/)

  const doubleHook = validateConfiguration({ ...predator, hookId: 'fine' }, 'pike')
  assert.match(doubleHook.errors.join(' '), /remove the separate hook/i)

  const perch = defaultConfiguration('perch')
  const incidental = validateConfiguration({ ...perch, leaderId: 'mono' }, 'perch')
  assert.equal(incidental.valid, true)
  assert.match(incidental.warnings.join(' '), /smaller lure/)
})

test('physically incompatible rig choices are rejected, but off-target food bait remains valid', () => {
  const roach = defaultConfiguration('roach')
  const bait = { ...roach, baitId: 'corn', variantId: 'small' }
  const coarse = validateConfiguration(bait, 'pike')
  assert.equal(coarse.valid, true)
  assert.match(coarse.warnings.join(' '), /unlikely to attract the target/)

  const unsupported = validateConfiguration({ ...bait, baitId: 'jig', variantId: 'small' }, 'pike')
  assert.match(unsupported.errors.join(' '), /incompatible/)
  const hookless = validateConfiguration({ ...bait, hookId: null }, 'pike')
  assert.match(hookless.errors.join(' '), /single hook/)

  const overloadedFloat = validateConfiguration({ ...roach, baitId: 'worm', variantId: 'medium' }, 'roach')
  assert.match(overloadedFloat.errors.join(' '), /buoyancy/)
  assert.equal(
    validateConfiguration(
      { ...roach, baitId: 'worm', variantId: 'medium', weightId: 'float_medium' },
      'roach',
    ).valid,
    true,
  )

  const predator = defaultConfiguration('pike')
  const overloadedRod = validateConfiguration({ ...predator, rodId: 'spin_light' }, 'pike')
  assert.match(overloadedRod.errors.join(' '), /maximum casting load/)
  assert.match(
    validateConfiguration({ ...predator, landingKit: false }, 'pike').errors.join(' '),
    /landing and release kit/,
  )
})

test('variant geometry, profiles and fish mouth compatibility affect affinity', () => {
  assert.equal(getAffinity('corn', 'pike', 'small', 66), 0)
  assert.ok(getAffinity('paddle', 'pike', 'large', 66) > getAffinity('paddle', 'pike', 'small', 66))
  assert.ok(getAffinity('spoon', 'perch', 'small', 16) > getAffinity('spoon', 'perch', 'large', 16))
  assert.equal(getAffinity('paddle', 'perch', 'large', 13), 0)
  assert.ok(getBaitVariant('jig', 'large').sinkMps > getBaitVariant('jig', 'small').sinkMps)
  assert.ok(getBaitVariant('caster', 'sinking').sinkMps > getBaitVariant('caster', 'floating').sinkMps)
  assert.ok(getAffinity('caster', 'rudd', 'floating') > getAffinity('caster', 'rudd', 'sinking'))
  assert.equal(getBaitVariant('toString'), undefined)
})
