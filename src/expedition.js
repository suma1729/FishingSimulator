import { Session, clamp } from './sim.js'
import { REGIONS, PROFILES } from './regions.js'

export const harbor = { x: 9, y: 84, depth: 12 }
export function readyToTravel(plan) {
  const r = REGIONS[plan.mode]
  return Boolean(
    r &&
    r.species.includes(plan.target) &&
    (plan.target !== 'marlin' || plan.gear === 'marlin-troll') &&
    r.gear.some((g) => g.id === plan.gear) &&
    plan.route.length &&
    plan.route.every((i) => r.spots[i] && !r.spots[i].closed) &&
    (plan.mode === 'sea' || (plan.route.length === 1 && plan.adult && plan.conditions && plan.kit)),
  )
}
export class Expedition extends Session {
  constructor(plan, seed = Date.now()) {
    super(null, plan, null, false, seed)
    if (!readyToTravel(plan)) throw Error('Review access, route and equipment before leaving.')
    const { mode, target, route } = plan
    this.config = structuredClone(plan)
    this.mode = mode
    this.ice = mode === 'ice'
    this.map = REGIONS[mode]
    this.m = { id: target, title: this.map.name, targetCount: 1, durationSeconds: 360 }
    this.route = route.slice()
    this.leg = 0
    this.spot = route[0]
    this.position = this.ice ? this.site : harbor
    this.heading = 0
    this.bottom = this.position.depth
    this.drill = 0
    this.depth = 0
    this.dist = 0
    this.travel = 0
    this.dwell = 0
    this.moving = !this.ice
    this.gear = this.map.gear.find((g) => g.id === plan.gear)
    this.lure = this.gear.id
    this.technique = this.gear.technique
    const heavy = this.lure === 'marlin-troll'
    this.rig = 'spin'
    this.e = {
      rod: { flex: heavy ? 0.37 : this.ice ? 0.76 : 0.52 },
      line: { stretch: heavy ? 0.022 : 0.035 },
      leader: { wire: true },
      reel: {
        capacityM: heavy ? 550 : this.ice ? 50 : 325,
        retrieveMps: heavy ? 1.32 : this.ice ? 0.72 : 1.16,
        maxDragN: this.gear.strength * 0.64,
      },
      lineStrengthN: this.gear.strength,
      spot: this.site,
      rig: { name: heavy ? '80 lb class' : this.ice ? 'Ice rod' : 'Offshore rod' },
      bait: this.gear,
    }
    this.drag = 50
    this.help = true
    this.ready()
    this.setDepth(this.gear.depth)
    this.sonar = []
    this.echoAt = 0
    this.jigTime = -5
  }
  get site() {
    return this.map.spots[this.spot]
  }
  get maxDepth() {
    return this.ice ? this.bottom - 0.15 : 45
  }
  setDepth(n) {
    this.goal = clamp(n, 0.3, this.maxDepth)
  }
  load() {
    if (this.phase !== 'ready') return
    if (this.ice && this.drill < 1) {
      this.enter('drill')
      return
    }
    this.enter('retrieve')
    this.event('cast', { spot: this.spot, bait: this.lure })
    this.depth = 0
    this.dist = 0
    this.tick = 0
  }
  throw() {}
  jig() {
    if (this.phase === 'retrieve' && this.ice) this.jigTime = this.time
  }
  navigate(dt) {
    if (this.ice) return
    const dest = this.site
    if (this.dwell > 0) {
      this.dwell -= dt
      this.moving = this.technique === 'troll'
      if (this.moving) {
        const turn = (2 * Math.PI * dt) / 18
        this.heading += turn
        this.position = {
          x: this.position.x + turn * 3 * Math.sin(this.heading),
          y: this.position.y - turn * 3 * Math.cos(this.heading),
          depth: dest.depth,
        }
      }
      if (this.dwell <= 0) {
        this.leg = (this.leg + 1) % this.route.length
        this.spot = this.route[this.leg]
        this.e.spot = this.site
        this.travel = 0
        this.origin = this.position
      }
      return
    }
    const start = this.origin || harbor,
      dx = dest.x - start.x,
      dy = dest.y - start.y
    this.heading = Math.atan2(dx, -dy)
    this.travel = Math.min(1, this.travel + (dt * 5.4) / Math.max(1, Math.hypot(dx, dy)))
    this.moving = true
    this.position = {
      x: start.x + dx * this.travel,
      y: start.y + dy * this.travel,
      depth: start.depth + (dest.depth - start.depth) * this.travel,
    }
    this.bottom = this.position.depth
    if (this.travel >= 1) {
      this.dwell = this.technique === 'drift' ? 32 : 18
      this.event('arrived', { spot: this.spot })
    }
  }
  advance(dt) {
    if (['drill', 'ready', 'retrieve'].includes(this.phase)) this.navigate(dt)
    else this.moving = false
    if (this.phase === 'drill') {
      this.drill = clamp(this.age / 3.5)
      if (this.drill === 1) this.ready('Hole open · lower the jig')
      return true
    }
    if (this.phase === 'retrieve' && this.time >= this.echoAt) {
      this.echoAt = this.time + 0.62
      // Sample likely depths for this habitat independently from the bite roll.
      const ids = this.map.species
      let sample = this.ambient() * ids.reduce((sum, id) => sum + this.site.weights[id], 0)
      const mark = this.preferred(ids.find((id) => (sample -= this.site.weights[id]) <= 0) ?? ids.at(-1))
      this.sonar.push(
        this.ambient() > 0.32
          ? clamp(mark + (this.ambient() - 0.5) * (this.ice ? 1 : 6), 0.2, this.bottom)
          : null,
      )
      if (this.sonar.length > 24) this.sonar.shift()
    }
    if (this.phase === 'fight') this.depth = Math.min(this.depth, this.dist * 0.66)
    return false
  }
  preferred(id) {
    if (this.ice) return this.bottom * { pike: 0.56, zander: 0.92, perch: 0.8 }[id]
    return { mahi: 1.5, wahoo: 9, blackfin: 23, marlin: 1.5 }[id]
  }
  score(id) {
    // The crew only deploys the billfish spread in deep water with suitable gear.
    if (id === 'marlin' && this.bottom < 90) return 0
    const difference = Math.abs(this.depth - this.preferred(id))
    const match = Math.exp(-difference / (this.ice ? 1.05 : id === 'mahi' ? 3 : 8))
    const technique = this.ice
      ? this.time - this.jigTime < 2
        ? 0.98
        : 0.45
      : this.technique === 'drift'
        ? this.moving
          ? 0
          : 1
        : this.moving
          ? 1
          : 0
    const habitat = this.ice || this.dwell > 0 ? 1 : 0.18 + 0.7 * this.travel
    return this.site.weights[id] * this.gear.weights[id] * (0.07 + 0.93 * match) * technique * habitat
  }
  retrieve(dt) {
    if (this.rodY - (this.prevY || 0) > 0.08) this.jig()
    this.prevY = this.rodY
    const lift = this.ice ? Math.max(0, 1 - (this.time - this.jigTime) / 0.9) * 0.58 : 0
    const target = clamp(
      this.goal - lift - 0.28 * this.rodY,
      0.1,
      Math.min(this.maxDepth, this.bottom - 0.15),
    )
    this.depth = clamp(
      this.depth + clamp(target - this.depth, -dt * 3, dt * (this.ice ? 1.55 : 4)) - dt * this.drive * 0.9,
      0.05,
      this.maxDepth,
    )
    this.dist = this.ice ? this.depth : Math.max(this.depth, Math.min(23, this.age * 4))
    this.wet += dt
    if ((this.tick += dt) < 0.6 || this.age < 2.8) return
    this.tick = 0
    const weights = this.map.species.map((id) => this.score(id)),
      total = weights.reduce((a, b) => a + b, 0)
    if (this.rand() >= 1 - Math.exp(-0.6 * total * 0.29)) return
    let pick = this.rand() * total
    const id = this.map.species.find((id, i) => (pick -= weights[i]) <= 0),
      p = PROFILES[id]
    const length = Math.round(p.min + this.rand() * (p.max - p.min))
    const factor = { perch: 13, pike: 7, zander: 9, mahi: 10, wahoo: 6, blackfin: 21, marlin: 6.7 }[id]
    this.fish = { id, length, weight: Math.max(0.03, (length ** 3 * factor) / 1e6) }
    this.enter('bite')
    this.event('bite', { id, spot: this.spot, depth: this.depth })
  }
  hook() {
    if (this.phase !== 'bite') return
    this.dist = Math.max(this.fish.id === 'marlin' ? 32 : this.ice ? 3.5 : 12, this.dist)
    this.bearing = 0
    super.hook()
  }
}
