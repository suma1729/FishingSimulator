import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SPECIES } from '../src/catalog.js'
import { EXPEDITION_DATA_VERSION, PROFILES, REGIONS } from '../src/regions.js'

function checkWeights(weights, species, closed = false, heavyOnly = false) {
  assert.deepEqual(Object.keys(weights).sort(), [...species].sort())
  for (const [id, weight] of Object.entries(weights)) {
    assert.ok(closed || (heavyOnly && id === 'marlin') ? weight === 0 : weight > 0 && weight <= 1)
  }
}

function bestMatch(weights) {
  return Object.keys(weights).reduce((best, id) => (weights[id] > weights[best] ? id : best))
}

test('regions have valid map markers, fishing options and a hard ice closure', () => {
  assert.ok(EXPEDITION_DATA_VERSION >= 1)
  for (const [regionId, region] of Object.entries(REGIONS)) {
    assert.equal(new Set(region.spots.map(({ id }) => id)).size, region.spots.length)
    assert.equal(new Set(region.gear.map(({ id }) => id)).size, region.gear.length)
    assert.equal(region.spots.filter(({ closed }) => closed).length, regionId === 'ice' ? 1 : 0)
    for (const spot of region.spots) {
      assert.ok(spot.x >= 0 && spot.x <= 100 && spot.y >= 0 && spot.y <= 100)
      assert.ok(spot.depth > 0)
      checkWeights(spot.weights, region.species, spot.closed)
    }
    for (const gear of region.gear) {
      assert.ok(gear.depth > 0 && gear.strength > 0)
      assert.ok(regionId === 'ice' ? gear.technique === 'jig' : ['troll', 'drift'].includes(gear.technique))
      checkWeights(gear.weights, region.species, false, gear.id !== 'marlin-troll')
    }
  }
})

test('each target has a natural gear and location match with incidental fish possible', () => {
  for (const region of Object.values(REGIONS)) {
    assert.equal(region.species.length, region === REGIONS.sea ? 4 : 3)
    for (const species of region.species) {
      const gear = region.gear.find((item) => bestMatch(item.weights) === species)
      const spot = region.spots.find((item) => !item.closed && bestMatch(item.weights) === species)
      assert.ok(spot && gear, `Missing gear or spot for ${species}`)
      assert.ok(gear.depth <= spot.depth, `${gear.name} should reach a useful depth at ${spot.name}`)
    }
  }
})

test('field guide covers the legacy catalogue and both expedition rosters', () => {
  for (const fish of Object.values(SPECIES)) {
    const profile = PROFILES[fish.id]
    assert.equal(profile.scientificName, fish.scientificName)
    assert.equal(profile.min, fish.minLengthCm)
    assert.equal(profile.max, fish.maxLengthCm)
    assert.ok(profile.regions.includes('lake'))
  }
  for (const [regionId, region] of Object.entries(REGIONS)) {
    assert.ok(region.safety.length >= 2)
    assert.ok(region.sources.length >= 2)
    for (const species of region.species) assert.ok(PROFILES[species].regions.includes(regionId))
  }
  for (const [id, profile] of Object.entries(PROFILES)) {
    assert.equal(profile.id, id)
    assert.ok(profile.min > 0 && profile.max > profile.min)
    for (const key of [
      'name',
      'scientificName',
      'range',
      'habitat',
      'season',
      'diet',
      'behavior',
      'technique',
      'handling',
    ]) {
      assert.ok(profile[key]?.trim(), `${id} is missing ${key}`)
    }
    assert.ok(profile.sources.length >= 2)
    for (const source of profile.sources) assert.equal(new URL(source.url).protocol, 'https:')
  }
})
