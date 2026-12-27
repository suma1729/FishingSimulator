import { MISSIONS, MAPS, SPECIES, getAffinity, validateConfiguration } from './catalog.js'
export const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n))
export const rng = (seed) => () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
export function cast(range, angle, t, wind) {
  const error = t - 0.75,
    d = range * (1 - 0.79 * Math.pow(Math.abs(error) / 0.75, 1.52))
  return {
    x: d * Math.sin(angle + error * 0.19) + wind * d * 0.006,
    z: -d * Math.cos(angle + error * 0.19),
    distance: d,
    duration: 0.38 + Math.sqrt(d) * 0.17,
  }
}
export function interest(id, length, e, depth, bottom, quality, mission) {
  const species = SPECIES[id],
    layer = depth < bottom * 0.29 ? 'surface' : depth > bottom * 0.76 ? 'bottom' : 'mid'
  const light = mission.conditions.light
  const climate =
    id === 'zander'
      ? light < 0.45
        ? 1.45
        : 0.72
      : id === 'tench'
        ? mission.conditions.temperatureC >= 16
          ? 1.18
          : 0.78
        : 1
  return (
    getAffinity(e.bait.id, id, e.variant.id, length) *
    e.spot.speciesWeights[id] *
    species.layerPreferences[layer] *
    quality *
    climate
  )
}
export class Session {
  constructor(index, config, depth, practice = false, seed = Date.now()) {
    this.index = index
    this.m = MISSIONS[index]
    this.map = MAPS[this.m.mapId]
    this.depthAt = depth
    this.ambient = rng(seed + 1)
    this.rand = rng(seed)
    this.seed = seed
    this.practice = practice
    Object.assign(this, {
      time: 0,
      left: this.m.durationSeconds,
      events: [],
      catches: [],
      speed: 3,
      aimX: 0,
      aimY: 0,
      rodX: 0,
      rodY: 0,
      point: { x: 0, y: 0, z: -2 },
      tension: 0,
      charge: 0,
      attempt: 0,
      unsafe: 0,
      poor: 0,
      wet: 0,
    })
    this.equip(config)
    this.ready()
  }
  equip(config) {
    const check = validateConfiguration(config, this.m.id)
    if (!check.valid) throw Error(check.errors.join(' '))
    this.config = { ...config }
    this.e = check.effective
    this.drag = config.drag ?? 55
    const { rod, reel, castMassG, spot } = this.e
    this.spot = this.map.spotIds.indexOf(spot.id)
    this.range = Math.min(
      reel.capacityM * 0.85,
      41,
      17 + 23 * Math.sqrt(castMassG / rod.maxCastG) - this.m.conditions.windMps * 0.45,
    )
    this.bait = config.baitId
    this.rig = config.rigId
    this.size = this.e.variant.sizeCm
    this.empty = false
    this.school = this.map.speciesRoster.flatMap((id) =>
      Array.from({ length: Math.max(3, Math.round(24 * this.map.populations[id])) }, () => {
        const s = SPECIES[id]
        return {
          id,
          length: Math.round(s.minLengthCm + this.rand() * (s.maxLengthCm - s.minLengthCm)),
          a: this.rand() * 1.8 - 0.9,
          d: this.rand() * this.range,
          offset: this.rand() * 6.28,
        }
      }),
    )
  }
  get rangeAim() {
    return 4 + (this.range - 4) * (0.55 + 0.45 * this.aimY)
  }
  get angle() {
    return this.aimX * 0.74
  }
  get won() {
    return this.catches.filter((f) => f.id === this.m.id).length >= this.m.targetCount
  }
  get canLand() {
    return (
      this.phase === 'fight' &&
      this.dist < 3.2 &&
      this.tension < 0.86 &&
      this.tension > 0.04 &&
      !this.slip &&
      this.energy < 0.82
    )
  }
  event(type, details = {}) {
    this.events.push({ type, time: this.time, ...details })
  }
  enter(phase) {
    this.phase = phase
    this.age = 0
  }
  tell(msg) {
    this.message = msg
    this.until = this.time + 3
  }
  ready(msg) {
    this.enter('ready')
    this.fish = null
    this.tension = this.charge = this.rodX = this.rodY = this.prevY = 0
    this.slip = this.reeling = false
    if (msg) this.tell(msg)
  }
  load() {
    if (this.phase === 'ready' && !this.empty) {
      this.enter('charge')
      this.message = ''
    }
  }
  throw() {
    if (this.phase !== 'charge') return
    this.flight = cast(this.rangeAim, this.angle, this.age, this.m.conditions.windMps)
    this.feedback =
      this.age < 0.63 ? 'Early · fell short' : this.age > 0.87 ? 'Late · off line' : 'Clean release'
    this.event('cast', {
      error: Math.abs(this.rangeAim - this.flight.distance),
      feedback: this.feedback,
      bait: this.bait,
      spot: this.config.spotId,
    })
    this.enter('flight')
  }
  hook() {
    if (this.phase !== 'bite') return
    this.enter('fight')
    this.event('hook')
    this.line = this.dist - 0.2
    this.energy = 1
    this.slack = this.over = 0
    this.tension = 0.3
    this.rodY = 0.25
  }
  land() {
    if (this.canLand) {
      this.splash = null
      this.catches.push({ ...this.fish, time: this.time })
      this.event('land', this.fish)
      this.enter('landed')
      this.reeling = false
    }
  }
  lose(reason) {
    this.event('loss', { reason })
    this.empty = this.rig !== 'spin'
    this.ready(reason)
  }
  splashAt(p) {
    this.splash = { x: p.x, z: p.z, age: 0 }
  }
  step(dt) {
    if (this.paused || this.phase === 'done' || this.phase === 'landed') return
    this.time += dt
    this.age += dt
    if (!this.practice && this.phase !== 'release' && (this.left -= dt) <= 0) {
      this.left = 0
      this.enter('done')
      return
    }
    if (this.splash && (this.splash.age += dt) > 2) this.splash = null
    if (this.clue && (this.clue.age += dt) > 1.6) this.clue = null
    if (!this.clue && this.ambient() < dt * 0.22)
      this.clue = { x: (this.ambient() - 0.5) * 16, z: -5 - this.ambient() * 17, age: 0 }
    switch (this.phase) {
      case 'release':
        if (this.age > 2) {
          if (this.won) this.enter('done')
          else {
            this.empty = this.rig !== 'spin'
            this.ready('Released safely')
          }
        }
        break
      case 'charge':
        this.charge = this.age
        if (this.age > 1.12) this.ready('Hold for less time · release in the gold band')
        break
      case 'flight': {
        const f = this.flight,
          u = clamp(this.age / f.duration)
        this.point = { x: f.x * u, y: (1 - u) * (2.5 + u * f.distance * 0.62), z: f.z * u }
        if (u === 1) {
          this.splashAt(this.point)
          this.dist = Math.hypot(f.x, f.z)
          this.bearing = Math.atan2(f.x, -f.z)
          this.depth = 0
          this.tick = 0
          this.tell(this.feedback + ' · ' + this.dist.toFixed(1) + ' m')
          if (this.practice) {
            const miss = Math.hypot(f.x - (this.spot === 1 ? 5 : -4), f.z + 14)
            if (this.attempt < 2)
              this.tell(
                this.feedback +
                  ' · ' +
                  (miss < 2 ? 'Inside the ring' : miss.toFixed(1) + ' m from ring center'),
              )
            this.attempt++
            this.ready()
            break
          }
          if (this.rig !== 'spin' && f.distance < 0.42 * this.rangeAim) {
            this.empty = true
            this.ready('Bait came loose on release')
            break
          }
          this.enter('retrieve')
        }
        break
      }
      case 'retrieve':
        this.retrieve(dt)
        break
      case 'snag':
        if (!this.reeling && this.rodY < -0.4 && this.age > 0.8) {
          this.depth = 0
          this.enter('retrieve')
          this.tell('Freed · keep the lure above cover')
        }
        break
      case 'bite':
        this.point.y += Math.sin(this.age * 30) * dt * 0.7
        this.tension = 0.3 + 0.18 * Math.sin(this.age * 27)
        if (this.age > (this.rig === 'hair' ? 2.4 : this.index === 0 ? 1.55 : 1.28)) {
          this.event('miss')
          this.tension = 0
          if (this.rig === 'spin') {
            this.enter('retrieve')
            this.tell('Missed take · keep retrieving')
          } else {
            this.empty = true
            this.ready('Bait taken · hook missed')
          }
        }
        break
      case 'fight':
        this.fight(dt)
        break
    }
  }
  retrieve(dt) {
    const { variant: v, reel } = this.e
    const speed = this.reeling ? reel.retrieveMps * this.speed * 0.42 : 0
    this.dist -= speed * dt
    if (this.dist < 1.6) {
      this.empty = this.rig !== 'spin' && this.events.filter((e) => e.type === 'cast').length % 3 === 0
      this.ready(this.empty ? 'Bait worn away' : 'Line recovered')
      return
    }
    this.bearing = clamp(
      this.bearing +
        (this.rodX * 0.052 + (this.rig === 'float' ? this.m.conditions.windMps * 0.004 : 0)) * dt,
      -1,
      1,
    )
    const p = this.point
    p.x = this.dist * Math.sin(this.bearing)
    p.z = -this.dist * Math.cos(this.bearing)
    const b = (this.bottom = Math.max(0.35, this.depthAt(this.index, this.spot, p.x, p.z)))
    const lift = Math.max(0, this.rodY - (this.prevY ?? 0))
    this.prevY = this.rodY
    let q = 1
    if (this.rig === 'spin') {
      const jig = ['jig', 'paddle'].includes(this.bait)
      this.depth = clamp(
        this.depth +
          dt *
            (this.bait === 'plug'
              ? speed
                ? v.runningDepthM - this.depth
                : -0.23
              : v.sinkMps - (jig ? 0.46 : 0.54) * speed - 0.18 * this.rodY) -
          lift * 0.55,
        0.06,
        b,
      )
      q = jig
        ? this.depth > b * 0.7
          ? 1
          : 0.54
        : speed >= v.minSpeedMps && speed <= v.maxSpeedMps
          ? 1
          : this.bait.startsWith('spinner')
            ? 0.04
            : 0.24
    } else {
      this.depth = Math.min(this.rig === 'float' ? this.e.floatDepthM : b, this.depth + dt * 0.72)
      q = speed ? 0.13 : this.rig !== 'float' && this.depth < b * 0.9 ? 0.1 : 1
    }
    p.y = this.rig === 'float' ? 0 : -this.depth
    this.wet += dt
    if (q < 0.5) this.poor += dt
    if (
      this.cover?.(this.index, this.spot, p.x, p.z) > 0.63 &&
      this.depth > b * 0.78 &&
      speed &&
      this.rand() < dt * 0.48
    ) {
      this.enter('snag')
      this.event('snag')
      return
    }
    if ((this.tick += dt) < 0.5 || this.age < 1.2) return
    this.tick = 0
    const candidates = []
    let total = 0
    for (const f of this.school) {
      const d = f.d + 3 * Math.sin(f.offset + this.time * 0.13),
        a = f.a + 0.23 * Math.cos(this.time * 0.21 + f.offset)
      const proximity = clamp(
        1 - Math.hypot(d - this.dist, (a - this.bearing) * this.dist) / (this.index >= 5 ? 9 : 11),
      )
      if (!proximity) continue
      const rate = interest(f.id, f.length, this.e, this.depth, b, q, this.m) * proximity
      if (rate > 0) candidates.push([f, (total += rate)])
    }
    if (this.rand() < 1 - Math.exp(-0.5 * 0.105 * total)) {
      const pick = this.rand() * total,
        f = candidates.find(([, sum]) => sum > pick)[0],
        s = SPECIES[f.id]
      this.fish = { id: f.id, length: f.length, weight: s.weightCoefficient * f.length ** s.weightExponent }
      this.enter('bite')
      this.event('bite', { id: f.id, depth: this.depth })
      this.splashAt(p)
    }
  }
  fight(dt) {
    const { reel, line, rod, leader } = this.e
    const weak = Math.max(2, this.e.lineStrengthN * 0.78)
    const limit = (this.drag / 100) * 1.35 * Math.min(weak, reel.maxDragN)
    const run = Math.sin(this.age * 1.68) > 0.45,
      side = Math.sin(this.age * 1.15)
    const power = clamp(0.65 + this.fish.weight * 0.12, 0.7, 1.6) * SPECIES[this.fish.id].fightPower
    const thrust = (run ? 1.5 : 0.34) * this.energy * clamp(power, 0.5, 1.65)
    const recovery = this.reeling ? reel.retrieveMps * this.speed * 0.45 : 0
    if (!this.slip) this.line = Math.max(1.35, this.line - recovery * dt)
    this.bearing = clamp(this.bearing + dt * (side * 0.18 + this.rodX * 0.08), -0.8, 0.8)
    const extension = this.dist - this.line + 0.48 * this.rodY - 0.24 * side * this.rodX
    const stiffness = 1 / (0.48 + line.stretch * this.dist * 0.25 + rod.flex * 0.32)
    const damping = extension > 0 ? (thrust - this.tension * 2.7 + recovery) * 0.065 : 0
    this.tension = clamp(extension * stiffness + damping, 0, 1.5)
    this.slip = this.tension * weak > limit && this.line < reel.capacityM
    if (this.slip)
      this.line = Math.min(reel.capacityM, this.line + dt * Math.min(4, (this.tension - limit / weak) * 17))
    this.dist = Math.max(1.6, this.dist + dt * (thrust - this.tension * 2.7 - (run ? 0 : 0.1)))
    this.energy = clamp(this.energy + dt * (this.tension > 0.12 ? -0.104 : 0.025), 0.13, 1)
    if (this.tension < 0.04 || this.tension > 0.86) this.unsafe += dt
    this.slack = this.tension < 0.035 ? this.slack + dt : 0
    this.over = this.tension > 1 ? this.over + dt : 0
    this.point = {
      x: Math.sin(this.bearing) * this.dist,
      z: -Math.cos(this.bearing) * this.dist,
      y: -0.09 + 0.13 * Math.sin(this.age * 4),
    }
    if (run && !this.splash) this.splashAt(this.point)
    if (this.over > 0.24) this.lose('Line broke · lower drag during runs')
    else if (this.slack > 2.6) this.lose('Hook slipped · recover slack sooner')
    else if (this.fish.id === 'pike' && !leader?.wire && this.rand() < dt * 0.1)
      this.lose('Bite-through · use a wire trace')
  }
}
