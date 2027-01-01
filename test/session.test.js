import test from 'node:test'
import assert from 'node:assert/strict'
import { Session, interest, cast, rng } from '../src/sim.js'
import { defaultConfiguration, MISSIONS, SPECIES } from '../src/catalog.js'
import { depth, cover } from '../src/lake.js'
const game = (i = 0, seed = 1) => new Session(i, defaultConfiguration(MISSIONS[i]), depth, false, seed)
function run(s, seconds) {
  for (let i = 0; i < seconds * 60; i++) s.step(1 / 60)
}
function launch(s) {
  s.load()
  run(s, 0.75)
  s.throw()
  run(s, 1.3)
}
test('cast signal has a unique useful peak and follows aim', () => {
  for (const r of [5, 15, 32]) {
    const ideal = cast(r, 0, 0.75, 0)
    assert.equal(ideal.z, -r)
    for (const t of [0.1, 0.45, 1.08]) assert.ok(cast(r, 0.2, t, 1).distance < r)
  }
  const s = game()
  s.load()
  run(s, 2)
  assert.equal(s.phase, 'ready')
})
test('practice and pause cost no time, deadline ends an active cast', () => {
  const s = game()
  s.practice = true
  launch(s)
  assert.equal(s.attempt, 1)
  assert.equal(s.left, 360)
  s.practice = false
  s.paused = true
  run(s, 12)
  assert.equal(s.left, 360)
  s.paused = false
  s.left = 0.2
  s.load()
  run(s, 1)
  assert.equal(s.phase, 'done')
  assert.ok(!s.won)
})
test('seeded encounter, hook and landing produce a consistent log', () => {
  function session() {
    const s = game()
    launch(s)
    for (let i = 0; i < 2400 && s.phase !== 'landed'; i++) {
      if (s.phase === 'bite') s.hook()
      if (i % 24 === 0 && !s.running) s.tap()
      if (s.canLand) s.land()
      s.step(1 / 60)
    }
    assert.ok(s.won)
    s.enter('release')
    run(s, 3)
    assert.equal(s.phase, 'done')
    assert.deepEqual(
      s.events.map((e) => e.type),
      ['cast', 'bite', 'hook', 'land'],
    )
    assert.equal(s.catches[0].length, s.events[3].length)
    return s.events
  }
  assert.deepEqual(session(), session())
})
test('incidental catches and missed hooks preserve mission', () => {
  const s = game()
  launch(s)
  s.fish = { id: 'perch', weight: 1, length: 36 }
  s.enter('bite')
  run(s, 1.7)
  assert.equal(s.phase, 'retrieve')
  assert.equal(s.events.at(-1).type, 'miss')
  assert.equal(s.fish, null)
  s.fish = { id: 'perch', weight: 1, length: 36 }
  s.enter('bite')
  s.hook()
  s.dist = 2
  s.tension = 0.4
  s.energy = 0.4
  s.approach()
  run(s, 1.35)
  s.land()
  s.enter('release')
  run(s, 2.1)
  assert.equal(s.phase, 'ready')
  assert.equal(s.won, false)
  assert.equal(s.catches.length, 1)
})
test('drag payout, overload and slack are distinct', () => {
  function fight() {
    const s = game()
    launch(s)
    s.fish = { id: 'pike', weight: 5, length: 87 }
    s.enter('bite')
    s.hook()
    return s
  }
  const low = fight()
  low.drag = 15
  low.line -= 1
  const l = low.line
  run(low, 0.1)
  assert.ok(low.line > l)
  const high = fight()
  high.drag = 100
  high.line -= 3
  run(high, 0.3)
  assert.match(high.message, /broke/)
  const slack = fight()
  slack.line += 12
  run(slack, 2.8)
  assert.match(slack.message, /slack/)
})
test('float suspends, ledger settles, lure responds to rod lift', () => {
  const a = game(4),
    b = game(5),
    c = game()
  for (const s of [a, b, c]) {
    launch(s)
    s.school = []
    run(s, 6)
  }
  assert.equal(a.depth, a.e.floatDepthM)
  assert.equal(b.depth, b.bottom)
  const d = c.depth
  c.rodY = 1
  c.step(1 / 60)
  assert.ok(c.depth < d)
})
test('all mission populations are local and terrain stays finite', () => {
  for (let i = 0; i < 8; i++) {
    const s = game(i)
    assert.ok(s.school.every((f) => s.map.speciesRoster.includes(f.id)))
    for (let spot = 0; spot < 3; spot++)
      for (let d = 2; d < 32; d++) {
        assert.ok(depth(i, spot, 2, -d) > 0)
        assert.ok(cover(i, spot, 2, -d) <= 1)
      }
  }
})
test('paired seeded exposures favor appropriate presentations', () => {
  // Identical 5 second encounters with the same fish size and proximity in each pair.
  const cases = [
    ['pike', 0, 1, 0, 1, 0, 'corn'],
    ['zander', 6, 3, 6, 0.1, 6],
    ['rudd', 4, 0.1, 4, 3, 4],
    ['bream', 5, 3, 5, 0.1, 5],
    ['perch', 1, 1, 1, 1, 1, 'spinner_large'],
    ['carp', 7, 3, 7, 3, 7, 'spoon'],
  ]
  for (const [id, i, h, goodIndex, l, badIndex, other] of cases) {
    const s = game(i),
      a = game(goodIndex).e,
      b = game(badIndex).e
    if (other) {
      const alt = other === 'corn' ? game(3).e : null
      b.bait = { id: other }
      b.variant = { id: alt?.variant.id }
    }
    const random = rng(712),
      counts = [0, 0]
    for (let j = 0; j < 5000; j++) {
      const spec = SPECIES[id],
        length = spec.minLengthCm + random() * (spec.maxLengthCm - spec.minLengthCm)
      const u = random(),
        exposure = 5 * 0.105 * (0.25 + 0.75 * random())
      for (const [k, e, d] of [
        [0, a, h],
        [1, b, l],
      ])
        if (u < 1 - Math.exp(-exposure * interest(id, length, e, d, 3, 1, s.m))) {
          counts[k]++
        }
    }
    console.log(
      id,
      counts.map((n) => ({ rate: n / 5000, standardError: Math.sqrt(((n / 5000) * (1 - n / 5000)) / 5000) })),
    )
    assert.ok(counts[0] > counts[1] * 1.3)
  }
})
