import test from 'node:test'
import assert from 'node:assert/strict'
import { Expedition, readyToTravel } from '../src/expedition.js'
import { REGIONS } from '../src/regions.js'
function trip(mode, i = 0) {
  const r = REGIONS[mode]
  return {
    mode,
    target: r.species[i],
    gear: r.gear[i].id,
    route: [i],
    adult: true,
    kit: true,
    conditions: true,
  }
}
test('Closed sites and incomplete checks prevent departure', () => {
  for (const bad of [
    { route: [3] },
    { route: [] },
    { route: [0, 1] },
    { adult: false },
    { kit: false },
    { conditions: false },
  ]) {
    const p = { ...trip('ice'), ...bad }
    assert.equal(readyToTravel(p), false)
    assert.throws(() => new Expedition(p))
  }
})
for (const mode of ['sea', 'ice'])
  for (const i of REGIONS[mode].species.keys()) {
    const plan = trip(mode, i)
    test(mode + ' • catch and release ' + plan.target, () => {
      const s = new Expedition(plan, 1)
      for (let t = 0; t < 360 * 60 && s.phase !== 'done'; t++) {
        if (s.phase === 'ready') s.load()
        if (t % 120 === 0) s.jig()
        if (s.phase === 'bite') s.hook()
        if (s.phase === 'fight' && !s.running && t % 24 === 0) s.tap()
        if (s.canLand) s.land()
        if (s.phase === 'landed') s.enter('release')
        s.step(1 / 60)
      }
      console.log(
        plan.target,
        Math.round(s.time),
        s.catches.map((c) => c.id),
      )
      assert.ok(s.sonar.length)
      if (s.ice) assert.equal(s.drill, 1)
      assert.equal(s.phase, 'done')
      assert.ok(s.won)
    })
  }
test('Skipper visits waypoints in order and drift bait only fishes at stops', () => {
  const s = new Expedition({ ...trip('sea', 2), route: [1, 2] }, 7)
  assert.equal(s.goal, 22)
  assert.equal(s.score('blackfin'), 0)
  for (let i = 0; i < 60 * 90; i++) s.step(1 / 60)
  assert.deepEqual(
    s.events
      .filter((e) => e.type === 'arrived')
      .slice(0, 2)
      .map((e) => e.spot),
    [1, 2],
  )
})
test('A held input fades, faster taps yield more turns and excess presses are capped', () => {
  function rate(interval) {
    const s = new Expedition(trip('sea'), 2)
    s.load()
    let turns = 0
    for (let i = 0; i < 120; i++) {
      if (i % interval === 0) s.tap()
      s.step(1 / 60)
      assert.ok(s.drive <= 1.48)
      turns += s.drive
    }
    if (interval === 120) assert.equal(s.reeling, false)
    return turns
  }
  assert.ok(rate(30) > rate(120) * 2)
  assert.ok(rate(15) > rate(30))
  assert.equal(rate(1), rate(15))
})
test('Ignoring a run eventually loses tension, and missed landings allow recovery', () => {
  const s = new Expedition(trip('sea'), 3)
  s.fish = { id: 'wahoo', length: 110, weight: 8 }
  s.enter('bite')
  s.hook()
  s.tap()
  for (let i = 0; i < 720 && s.phase === 'fight'; i++) s.step(1 / 60)
  assert.match(s.message, /slack/)
  s.fish = { id: 'mahi', length: 100, weight: 10 }
  s.enter('bite')
  s.hook()
  for (let i = 0; i < 3; i++) {
    s.approach()
    s.land()
    assert.equal(s.phase, i === 2 ? 'ready' : 'fight')
  }
  assert.equal(s.catches.length, 0)
  assert.match(s.message, /slipped away/)
})

test('Blue marlin need the heavy rig and deep water. Bluewater Seam is the best stop', () => {
  const plan = trip('sea', 3)
  assert.equal(readyToTravel({ ...plan, gear: 'surface-troll' }), false)
  const scores = REGIONS.sea.spots.map((_, i) => {
    const s = new Expedition({ ...plan, route: [i] }, 1)
    assert.equal(s.score('marlin'), 0)
    s.depth = s.goal
    while (!s.dwell) s.step(1 / 60)
    return s.score('marlin')
  })
  assert.ok(scores.every((score) => score > 0))
  assert.equal(scores.indexOf(Math.max(...scores)), 3)
  assert.ok(scores[3] > scores[0] * 10)
})
test('Marlin leap, tail-walk and take line. Rest restores strength and high drag breaks the line', () => {
  const hook = (drag) => {
    const s = new Expedition(trip('sea', 3), 1)
    s.drag = drag
    s.load()
    for (let n = 0; n < 3600 && s.phase === 'retrieve'; n++) s.step(1 / 60)
    assert.equal(s.fish.id, 'marlin')
    s.hook()
    return s
  }
  const s = hook(50),
    start = s.line
  const advance = (frames) => {
    for (let i = 0; i < frames; i++) s.step(1 / 60)
  }
  advance(42)
  assert.ok(s.jump > 0.9)
  advance(90)
  assert.ok(s.tailwalk)
  advance(150)
  assert.ok(s.line > start + 6)
  for (let i = 0; i < 8; i++) {
    s.tap()
    advance(24)
  }
  const tired = s.stamina
  assert.ok(tired < 0.9)
  advance(100)
  assert.ok(s.stamina > tired)
  const tight = hook(100)
  for (let i = 0; i < 120; i++) tight.step(1 / 60)
  assert.match(tight.message, /Line broke/)
})
