import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const { sin, cos, PI, max, min, exp, pow } = Math
const clamp = (x) => max(0, min(1, x))
const smooth = (a, b, t) => {
  const u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
const mix = (a, b, t) => a + (b - a) * t

// All dimensions in metres except normalized fish and bait models.
export function createRod(T, scene, camera) {
  const v = (...args) => new T.Vector3(...args)
  const Y = v(0, 1, 0),
    Z = v(0, 0, 1)
  const textures = new Set(),
    materials = new Set()
  let seed = 427
  function rand() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  function texture(w, h, paint, repeat = 1) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    paint(c.getContext('2d'), w, h)
    const tex = new T.CanvasTexture(c)
    tex.colorSpace = T.SRGBColorSpace
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.repeat.set(repeat, repeat)
    tex.anisotropy = 4
    textures.add(tex)
    return tex
  }
  function mat(color, roughness = 0.45, metalness = 0.1, props = {}) {
    const m = new T.MeshStandardMaterial({ color, roughness, metalness, ...props })
    materials.add(m)
    return m
  }
  function add(p, o, x = 0, y = 0, z = 0) {
    p.add(o)
    o.position.set(x, y, z)
    return o
  }
  function group(p, ...args) {
    return add(p, new T.Group(), ...args)
  }
  function mesh(p, g, m, ...args) {
    return add(p, new T.Mesh(g, m), ...args)
  }
  function ball(p, m, x, y, z, a, b = a, c = a) {
    const o = mesh(p, new T.SphereGeometry(1, 20, 14), m, x, y, z)
    o.scale.set(a, b, c)
    return o
  }
  function beam(p, m, a, b, r, end = r, n = 16) {
    const d = b.clone().sub(a)
    const o = mesh(p, new T.CylinderGeometry(end, r, d.length(), n), m)
    o.position.lerpVectors(a, b, 0.5)
    o.quaternion.setFromUnitVectors(Y, d.normalize())
    return o
  }
  function hoop(p, m, x, y, z, r, w) {
    return mesh(p, new T.TorusGeometry(r, w, 8, 36), m, x, y, z)
  }
  function cord(p, m, points, r, n = 20) {
    return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(points), n, r, 7), m)
  }
  // Batch immobile details by material, preserving moving child assemblies.
  function batch(p) {
    const byMat = new Map()
    for (const o of [...p.children]) {
      if (!o.isMesh) continue
      o.updateMatrix()
      o.geometry.applyMatrix4(o.matrix)
      if (!byMat.has(o.material)) byMat.set(o.material, [])
      byMat.get(o.material).push(o.geometry)
      p.remove(o)
    }
    for (const [m, gs] of byMat) {
      const combined = mergeGeometries(gs)
      mesh(p, combined, m)
      for (const g of gs) g.dispose()
    }
  }
  function clear(p) {
    p.traverse((o) => o.geometry?.dispose())
    p.clear()
  }
  function surface(n, m, sampler) {
    const a = [],
      uv = [],
      idx = []
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const u = i / n,
          w = j / m,
          k = i * (m + 1) + j
        a.push(...sampler(u, w))
        uv.push(u, w)
        if (i < n && j < m) idx.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1)
      }
    const g = new T.BufferGeometry()
    g.setIndex(idx)
    g.setAttribute('position', new T.Float32BufferAttribute(a, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.computeVertexNormals()
    return g
  }
  const root = group(scene),
    view = group(root),
    grip = group(view)
  const grain = texture(
    256,
    256,
    (c, w, h) => {
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const l = 148 + rand() * 55 + ((x + y) % 4 === 0 ? 38 : 0)
          c.fillStyle = 'rgb(' + [l, l, l] + ')'
          c.fillRect(x, y, 1, 1)
        }
    },
    3,
  )
  const corkMap = texture(512, 256, (c, w, h) => {
    c.fillStyle = '#bd9462'
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 16000; i++) {
      c.fillStyle = rand() < 0.5 ? '#5c382230' : '#ffdba744'
      c.fillRect(rand() * w, rand() * h, rand() ** 5 * 16 + 1, rand() * 2)
    }
    for (let i = 0; i < 100; i++) {
      c.fillStyle = '#4e301e9a'
      c.fillRect(rand() * w, rand() * h, rand() * 22 + 1, rand() * 4 + 1)
    }
    for (let y = 0; y < h; y += 32) {
      c.fillStyle = '#533a2544'
      c.fillRect(0, y, w, 1)
    }
  })
  const cork = mat(0xffffff, 0.78, 0, { map: corkMap, bumpMap: corkMap, bumpScale: 0.001 })
  const gold = mat(0xffbf5c, 0.24, 0.47),
    steel = mat(0xdfe6ed, 0.22, 0.52),
    carbon = mat(0x243338, 0.25, 0.32)
  const rubber = mat(0x141b1f, 0.68, 0),
    red = mat(0xf65022, 0.28, 0.18),
    white = mat(0xf2f1e7)
  const cloth = (color) =>
    mat(color, 0.86, 0, { map: grain, bumpMap: grain, bumpScale: 0.0004, side: T.DoubleSide })
  const shell = cloth(0x616d57),
    cuff = cloth(0x252a29),
    glove = cloth(0x505e60),
    panel = cloth(0x272f31),
    seam = cloth(0x8c9782)
  function barrel(p, m, z0, z1, r, r1 = r) {
    return beam(p, m, v(0, 0, z0), v(0, 0, z1), r, r1, 32)
  }
  barrel(grip, cork, 0.2, -0.147, 0.022, 0.018)
  barrel(grip, rubber, 0.198, 0.214, 0.0227, 0.023)
  barrel(grip, gold, 0.201, 0.2025, 0.023)
  ball(grip, carbon, 0, 0, 0.213, 0.023, 0.023, 0.005)
  barrel(grip, carbon, 0.06, -0.061, 0.022, 0.021)
  barrel(grip, rubber, -0.141, -0.158, 0.019, 0.012)
  for (const z of [-0.062, -0.069, -0.138, -0.144, 0.06]) {
    barrel(grip, carbon, z, z - 0.007, 0.021)
    hoop(grip, gold, 0, 0, z, 0.021, 0.0011)
  }

  // Underslung spinning reel, oscillating spool and folding bail wire
  const housing = group(grip, 0, -0.091, -0.014)
  cord(
    housing,
    carbon,
    [v(0, 0.082, -0.006), v(0, 0.051, -0.002), v(0, 0.031, 0.025), v(0, 0.009, 0.023)],
    0.01,
  )
  ball(housing, carbon, 0, 0, 0.011, 0.029, 0.035, 0.057)
  barrel(housing, rubber, 0.045, 0.066, 0.029, 0.022)
  barrel(housing, steel, 0.062, 0.066, 0.024)
  barrel(housing, carbon, 0.066, 0.071, 0.023, 0.018)
  hoop(housing, gold, 0, 0, 0.071, 0.012, 0.001)
  ball(housing, rubber, 0, 0, 0.071, 0.012, 0.012, 0.003)
  for (const a of [-1, 1]) ball(housing, steel, 0.015 * a, 0, 0.071, 0.0014)
  beam(housing, carbon, v(-0.039, 0, 0.014), v(0.039, 0, 0.014), 0.018)
  beam(housing, gold, v(-0.04, 0, 0.014), v(-0.035, 0, 0.014), 0.018)
  barrel(housing, carbon, 0, -0.045, 0.027, 0.039)
  barrel(housing, gold, -0.039, -0.042, 0.039)
  const spool = group(housing),
    rotor = group(housing),
    bail = group(rotor, 0, 0, -0.084)
  barrel(spool, steel, -0.042, -0.067, 0.037, 0.036)
  barrel(spool, carbon, -0.046, -0.06, 0.037)
  barrel(spool, gold, -0.067, -0.104, 0.031)
  for (let i = 0; i < 17; i++) hoop(spool, i % 2 ? gold : white, 0, 0, -0.068 - i * 0.002, 0.031, 0.001)
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8
    ball(spool, gold, 0.037 * cos(a), 0.037 * sin(a), -0.053, 0.0025, 0.0025, 0.005)
  }
  barrel(spool, steel, -0.101, -0.106, 0.037, 0.034)
  barrel(spool, rubber, -0.106, -0.119, 0.022, 0.017)
  for (const s of [-1, 1]) {
    beam(rotor, carbon, v(s * 0.025, 0, -0.032), v(s * 0.046, 0, -0.084), 0.013, 0.008)
    ball(rotor, gold, s * 0.046, 0, -0.084, 0.009)
  }
  cord(
    bail,
    steel,
    Array.from({ length: 15 }, (_, i) =>
      v(0.046 * cos((PI * i) / 14), 0.026 * sin((PI * i) / 14), -0.077 * sin((PI * i) / 14)),
    ),
    0.0019,
  )
  const crank = group(housing, -0.044, 0, 0.014)
  crank.rotation.x = -1.24
  beam(crank, steel, v(), v(-0.026, 0.018, 0), 0.014, 0.009)
  beam(crank, carbon, v(-0.026, 0.018, 0), v(-0.065, 0.064, 0), 0.01, 0.008)
  beam(crank, gold, v(-0.065, 0.064, 0), v(-0.127, 0.064, 0), 0.006)
  ball(crank, rubber, -0.097, 0.064, 0, 0.03, 0.013, 0.017)
  for (const part of [grip, housing, spool, rotor, crank]) batch(part)

  // Curled glove fingers follow a varying cross-section along each knuckle.
  function finger(p, points, r) {
    const path = new T.CatmullRomCurve3(points)
    const frames = path.computeFrenetFrames(24, false)
    mesh(
      p,
      surface(24, 12, (u, w) => {
        const i = Math.round(u * 24),
          a = w * 2 * PI
        const k =
          r * (1 - 0.19 * u - 0.065 * sin(u * 3 * PI) ** 6) * Math.sqrt(1 - clamp((u - 0.83) / 0.17) ** 2)
        return path
          .getPointAt(u)
          .addScaledVector(frames.normals[i], k * cos(a))
          .addScaledVector(frames.binormals[i], k * sin(a))
          .toArray()
      }),
      glove,
    )
    const seamPoints = points.slice(0, -1).map((q, i) => q.clone().add(v(0, 0, -r * (0.94 - i * 0.045))))
    cord(p, panel, seamPoints, 0.0011)
  }
  function hand(p, s) {
    const h = group(p)
    h.scale.x = s
    ball(h, glove, 0.027, 0.002, 0.013, 0.028, 0.041, 0.067)
    if (s === 1) beam(h, glove, v(0.034, 0, 0.023), v(0.095, -0.005, 0.073), 0.033, 0.043)
    ball(h, panel, 0.04, 0.004, 0.015, 0.017, 0.041, 0.058)
    ball(h, glove, 0.028, 0.023, 0.018, 0.02, 0.025, 0.048)
    for (let i = 0; i < 4; i++) {
      const z = -0.041 + i * 0.027,
        r = 0.0148 - 0.0006 * i
      const f = group(h, 0, 0, z)
      finger(
        f,
        [
          v(0.032, 0.009, 0),
          v(0.022, -0.021, 0),
          v(-0.005, -0.032, 0),
          v(-0.027, -0.02, 0),
          v(-0.026, 0.009, 0),
          v(-0.017, 0.02, 0),
        ],
        r,
      )
      if (!i) h.index = f
      batch(f)
    }
    finger(
      h,
      [
        v(0.035, 0.006, 0.052),
        v(0.021, 0.029, 0.019),
        v(0.002, 0.032, -0.011),
        v(-0.019, 0.025, -0.03),
        v(-0.03, 0.016, -0.038),
      ],
      0.02,
    )
    cord(
      h,
      seam,
      [v(0.05, 0.024, 0.042), v(0.055, 0.014, 0.017), v(0.052, 0.021, -0.014), v(0.043, 0.024, -0.027)],
      0.001,
    )
    for (let i = 0; i < 5; i++) {
      const y = 0.031 - i * 0.0013,
        z = -0.009 - i * 0.003
      cord(
        h,
        panel,
        [v(0.012, y + 0.017, z), v(0.004, y + 0.019, z - 0.003), v(-0.007, y + 0.018, z - 0.008)],
        0.00085,
      )
    }
    batch(h)
    return h
  }
  const right = hand(grip, 1),
    left = hand(view, -1)
  function sleeve() {
    const a = group(view)
    barrel(a, cuff, -0.025, 0.05, 0.046, 0.057)
    barrel(a, panel, 0.005, 0.033, 0.055, 0.057)
    hoop(a, seam, 0, 0, 0.009, 0.055, 0.001)
    hoop(a, gold, 0, 0, 0.031, 0.057, 0.001)
    mesh(
      a,
      surface(48, 36, (u, w) => {
        const t = w * PI * 2
        const r =
          0.061 +
          0.026 * u +
          0.0045 * sin(4 * t + u * 3) +
          0.003 * cos(9 * t + 2 * u) +
          0.003 * sin(61 * u + sin(3 * t) * 2) +
          0.002 * cos(95 * u + t * 4)
        return [cos(t) * r, sin(t) * r, 0.042 + u * 0.58]
      }),
      shell,
    )
    batch(a)
    return a
  }
  const arms = [sleeve(), sleeve()]
  function positionArm(arm, hand, s) {
    const q = s === 1 ? grip.quaternion : hand.quaternion
    arm.position
      .set(s === 1 ? 0.092 : -0.042, -0.005, 0.071)
      .applyQuaternion(q)
      .add(s === 1 ? grip.position : hand.position)
    arm.quaternion.setFromUnitVectors(
      Z,
      v(s * 0.45, -0.58, 0.12)
        .sub(arm.position)
        .normalize(),
    )
  }
  // Integrate local tangent along the loaded blank, maintaining arc length.
  const stations = 48,
    rings = 12,
    shaft = mesh(
      grip,
      surface(stations, rings, () => [0, 0, 0]),
      carbon,
    )
  shaft.frustumCulled = false
  const guides = new Map()
  for (const i of [12, 22, 30, 36, 41, 45, 48]) {
    const g = group(grip),
      r = 0.0045 + 0.025 * (1 - i / stations) ** 2,
      w = 0.0016 + 0.001 * (1 - i / stations)
    g.eye = v(0, -r * 1.77 - 0.004, 0)
    hoop(g, steel, 0, g.eye.y, 0, r, w)
    hoop(g, rubber, 0, g.eye.y, 0, r - w, w * 0.65)
    const radius = 0.011 - (0.009 * i) / stations
    barrel(g, gold, 0.013, -0.012, radius + 0.0013)
    barrel(g, carbon, 0.009, -0.008, radius + 0.0015)
    for (const s of [-1, 1]) beam(g, steel, v(0, 0, 0.017), v(s * r, g.eye.y, 0), w * 0.75)
    batch(g)
    guides.set(i, g)
  }
  function flex(bend, side) {
    const p = v(0, 0, -0.151),
      q = new T.Quaternion(),
      attr = shaft.geometry.attributes.position
    for (let i = 0; i <= stations; i++) {
      const u = i / stations,
        f = u ** 1.8
      q.setFromEuler(new T.Euler(-bend * f, side * f, 0))
      if (i) p.add(v(0, 0, -1.92 / stations).applyQuaternion(q))
      const r = 0.011 - 0.009 * u
      for (let j = 0; j <= rings; j++) {
        const theta = (-j * 2 * PI) / rings
        const a = v(r * cos(theta), r * sin(theta), 0)
          .applyQuaternion(q)
          .add(p)
        attr.setXYZ(i * (rings + 1) + j, a.x, a.y, a.z)
      }
      const g = guides.get(i)
      if (g) {
        g.position.copy(p)
        g.quaternion.copy(q)
      }
    }
    attr.needsUpdate = true
    shaft.geometry.computeVertexNormals()
  }
  const lineGeo = new T.BufferGeometry(),
    pts = new T.Float32BufferAttribute(new Float32Array(64 * 3), 3)
  lineGeo.setAttribute('position', pts)
  const mono = new T.LineBasicMaterial({
    color: 0xf5ebbc,
    transparent: true,
    opacity: 0.83,
    depthWrite: false,
  })
  materials.add(mono)
  const line = add(root, new T.Line(lineGeo, mono))
  line.frustumCulled = false
  const bob = group(root),
    bait = group(root)
  ball(bob, carbon, 0, 0, 0, 0.019, 0.064, 0.019)
  for (const [a, b, m] of [
    [-0.14, 0.065, carbon],
    [0.065, 0.104, white],
    [0.104, 0.124, carbon],
    [0.124, 0.19, red],
  ])
    beam(bob, m, v(0, a, 0), v(0, b, 0), 0.007)
  ball(bob, red, 0, 0.195, 0, 0.011, 0.021, 0.011)
  batch(bob)
  const lureColors = {
    worm: mat(0xbd735d),
    corn: mat(0xffcf33),
    maggot: white,
    caster: mat(0x9b491d),
    pellet: cork,
    boilie: red,
    bread: white,
  }
  let blade
  function rigBait(id, rig, size, variant) {
    clear(bait)
    blade = null
    const spin = rig === 'spin'
    bait.scale.setScalar(size * 0.01)
    const slim = variant?.id === 'slim' || variant?.id === 'deep'
    if (slim) bait.scale.x *= 0.76
    if (id.startsWith('spinner')) {
      beam(bait, steel, v(), v(0, -0.84, 0), 0.016)
      for (let i = 0; i < 4; i++) ball(bait, i % 2 ? gold : red, 0, -0.32 - 0.125 * i, 0, 0.075)
      blade = group(bait)
      ball(blade, gold, 0.125, -0.38, 0, id.endsWith('small') ? 0.088 : 0.126, 0.32, 0.034).rotation.z = 0.34
      for (let i = 0; i < 3; i++)
        ball(blade, rubber, 0.085 + i * 0.04, -0.24 - 0.15 * i, 0, 0.029, 0.03, 0.046)
      batch(blade)
    } else if (id === 'spoon') {
      ball(bait, gold, 0, -0.45, 0, 0.14 + 0.0034 * size, 0.45, 0.041 + 0.002 * size)
      ball(bait, red, 0.02, -0.56, 0.034, 0.128, 0.3, 0.04)
      for (let i = 0; i < 3; i++) ball(bait, rubber, 0, -0.36 - i * 0.15, 0.065, 0.037, 0.036, 0.022)
    } else if (spin) {
      ball(bait, id === 'plug' ? gold : steel, 0, -0.12, 0, 0.092 + 0.002 * Math.min(22, variant?.massG || 8))
      ball(bait, id === 'jig' ? white : gold, 0, -0.4, 0, 0.118, 0.37, 0.075)
      ball(bait, carbon, 0.064, -0.38, 0, 0.055, 0.34, 0.058)
      for (const s of [-1, 1]) ball(bait, rubber, 0, -0.12, s * 0.103, 0.035)
      if (id === 'plug')
        ball(bait, steel, -0.13, -0.09, 0, slim ? 0.208 : 0.12, 0.025, 0.09).rotation.z = -0.42
      else {
        beam(bait, red, v(0, -0.63, 0), v(0, -0.95, 0), 0.048, 0.023)
        ball(bait, red, 0, -0.94, 0, id === 'paddle' ? 0.11 : 0.055, 0.044, 0.063)
      }
    } else {
      const m = lureColors[id] || white
      if (id === 'worm')
        cord(bait, m, [v(-0.1, 0.07, 0), v(0.06, -0.2, 0), v(-0.045, -0.48, 0), v(0.1, -0.82, 0)], 0.059)
      else ball(bait, m, 0, -0.43, 0, id === 'maggot' ? 0.18 : 0.44, 0.48, 0.42)
      if (rig !== 'float') {
        beam(bait, steel, v(), v(0, 1.42, 0), 0.018)
        ball(bait, carbon, 0, 1.5, 0, 0.29, 0.45, 0.29)
      }
    }
    const y = spin ? 0.82 : 0.35
    for (let i = 0; i < (spin ? 3 : 1); i++) {
      const hook = cord(
        bait,
        steel,
        [
          v(0, -y, 0),
          v(0, -y - 0.18, 0),
          v(0.09, -y - 0.25, 0),
          v(0.166, -y - 0.21, 0),
          v(0.14, -y - 0.12, 0),
        ],
        0.013,
      )
      hook.rotation.y = (i * PI * 2) / 3
    }
    batch(bait)
  }

  // Rubber mesh net in a broad elliptical hoop, deep enough to cradle the fish.
  const net = group(root),
    hoopR = 0.55
  const shadeMap = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 5, 64, 64, 64)
    g.addColorStop(0, 'rgba(12,18,14,.86)')
    g.addColorStop(0.63, 'rgba(12,18,14,.64)')
    g.addColorStop(1, 'rgba(12,18,14,0)')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const shadeMaterial = mat(0xffffff, 0.8, 0, { map: shadeMap, transparent: true, depthWrite: false })
  const shade = mesh(net, new T.PlaneGeometry(1.02, 0.47), shadeMaterial, 0, -0.166, 0)
  shade.rotation.x = -PI / 2
  const netMap = texture(256, 256, (c, w, h) => {
    c.strokeStyle = '#202526'
    c.lineWidth = 2.8
    for (let i = -8; i < 16; i++) {
      c.beginPath()
      c.moveTo(i * 32, 0)
      c.lineTo(i * 32 + 256, h)
      c.moveTo(i * 32, 0)
      c.lineTo(i * 32 - 256, h)
      c.stroke()
    }
  })
  netMap.repeat.set(8, 2)
  const web = mat(0xcccccc, 0.5, 0.1, {
    side: T.DoubleSide,
    map: netMap,
    transparent: true,
    depthWrite: false,
  })
  const rim = hoop(net, carbon, 0, 0, 0, hoopR, 0.014)
  rim.rotation.x = PI / 2
  rim.scale.y = 0.619
  const band = hoop(net, gold, 0, 0.008, 0, hoopR, 0.005)
  band.rotation.x = PI / 2
  band.scale.y = 0.619
  beam(net, carbon, v(0, 0, 0.325), v(-0.58, 0.88, 2), 0.016, 0.025)
  beam(net, steel, v(0, 0, 0.325), v(-0.035, 0.053, 0.426), 0.038, 0.023)
  mesh(
    net,
    surface(80, 20, (u, t) => [
      hoopR * cos(2 * PI * u) * cos((t * PI) / 2),
      -0.225 * sin((t * PI) / 2),
      0.34 * sin(2 * PI * u) * cos((t * PI) / 2),
    ]),
    web,
  )
  batch(net)

  // Half-depth, half-width, dorsal/silver/ventral colours, fins, iris,
  // eye station and radius, scale pitch, snout inclination.
  const profiles = {
    pike: [0.082, 0.054, '#213d27', '#738046', '#f0deae', '#a27137', '#ecb949', 0.137, 0.015, 11, 0],
    perch: [0.149, 0.075, '#233c32', '#94ac5a', '#f7e3bb', '#e44a18', '#ddb249', 0.115, 0.026, 17, 0],
    zander: [0.101, 0.061, '#263833', '#849078', '#efeed6', '#657464', '#dfd8a6', 0.128, 0.024, 12, 0],
    bream: [0.206, 0.062, '#443e31', '#ad8b59', '#ede3b9', '#49433d', '#edde90', 0.088, 0.023, 22, -0.052],
    carp: [0.17, 0.102, '#413f21', '#b0964d', '#ebb96a', '#986134', '#f0c062', 0.106, 0.02, 28, -0.04],
    roach: [0.136, 0.069, '#304b44', '#acbec2', '#f8f6df', '#cc4826', '#e0471c', 0.09, 0.028, 21, -0.01],
    rudd: [0.151, 0.067, '#3b4b37', '#dbbc69', '#f9eace', '#d7301b', '#fb9c31', 0.09, 0.026, 21, 0.037],
    tench: [0.153, 0.088, '#28351b', '#626a29', '#c2a045', '#53452d', '#dc5121', 0.1, 0.016, 8, -0.012],
  }
  const specimen = group(root)
  let currentFish = '',
    fishMaterials = [],
    fishTextures = [],
    tailParts = []
  function fishModel(id, length) {
    clear(specimen)
    for (const m of fishMaterials) {
      materials.delete(m)
      m.dispose()
    }
    for (const t of fishTextures) {
      textures.delete(t)
      t.dispose()
    }
    fishMaterials = []
    fishTextures = []
    tailParts = []
    const [h, w, dorsal, side, belly, fin, iris, eyeX, eyeR, pitch, lip] = profiles[id]
    const pike = id === 'pike',
      perch = id === 'perch',
      zander = id === 'zander',
      carp = id === 'carp',
      tench = id === 'tench'
    const gill = pike ? 0.25 : perch || zander ? 0.235 : 0.183
    const fm = (...args) => {
      const m = mat(...args)
      fishMaterials.push(m)
      return m
    }
    const skin = texture(1024, 512, (c, W, H) => {
      const g = c.createLinearGradient(0, 0, 0, H)
      for (const [k, col] of [
        [0, dorsal],
        [0.21, dorsal],
        [0.47, side],
        [0.6, side],
        [0.82, belly],
        [1, belly],
      ])
        g.addColorStop(k, col)
      c.fillStyle = g
      c.fillRect(0, 0, W, H)
      for (let j = 0; j < H; j += pitch * 0.88)
        for (let i = gill * W + (Math.round(j / (pitch * 0.88)) % 2) * pitch * 0.49; i < W; i += pitch) {
          c.beginPath()
          c.arc(i, j, pitch * 0.68, -1.04, 1.04)
          c.fillStyle = rand() < 0.49 ? '#29332820' : '#ffffee23'
          c.fill()
          c.strokeStyle = '#171d1f58'
          c.lineWidth = pitch * 0.084
          c.stroke()
          c.beginPath()
          c.arc(i + 2, j, pitch * 0.68, -1, 0.1)
          c.strokeStyle = '#fffffc48'
          c.stroke()
        }
      if (pike) {
        c.fillStyle = '#efe59dbe'
        for (let i = 0; i < 170; i++) {
          c.beginPath()
          c.ellipse(250 + rand() * 760, 130 + rand() * 201, 6 + rand() * 10, 4 + rand() * 7, -0.47, 0, 2 * PI)
          c.fill()
        }
      }
      if (perch || zander) {
        for (let i = 0; i < (perch ? 6 : 9); i++) {
          const x = 286 + i * (perch ? 116 : 80),
            y = 236 + rand() * 93
          c.fillStyle = perch ? '#102820bd' : '#1f29267c'
          c.beginPath()
          c.moveTo(x - 43, 0)
          c.quadraticCurveTo(x - 33, 162, x + 13, y)
          c.quadraticCurveTo(x + 10, 163, x + 42, 0)
          c.fill()
        }
      }
      c.fillStyle = '#29261850'
      c.fillRect(238, 247, 820, 2)
      c.fillStyle = '#fffef633'
      c.fillRect(237, 249, 820, 2)
      for (let i = 0; i < 48000; i++) {
        c.fillStyle = rand() < 0.45 ? '#fdfbe923' : '#0a1a1b22'
        c.fillRect(rand() * W, rand() * H, rand() * 4, rand() * 3)
      }
    })
    skin.wrapT = T.ClampToEdgeWrapping
    fishTextures.push(skin)
    const skinMat = fm(0xffffff, 0.2, 0.17, {
      map: skin,
      bumpMap: skin,
      bumpScale: 0.0011,
      side: T.DoubleSide,
    })
    const heights = pike
      ? [0.12, 0.32, 0.64, 0.92, 1, 0.97, 0.94, 0.87, 0.79, 0.43, 0.075]
      : [0.06, 0.53, 0.85, 0.98, 1, 0.96, 0.8, 0.61, 0.41, 0.29, 0.07]
    const widths = pike
      ? [0.15, 0.62, 0.86, 1, 1, 0.95, 0.9, 0.71, 0.56, 0.27, 0.03]
      : [0.15, 0.64, 0.91, 1, 0.98, 0.89, 0.76, 0.53, 0.33, 0.2, 0.05]
    function profile(arr, x) {
      const f = clamp(x / 0.862) * 10,
        i = min(9, Math.floor(f)),
        u = f - i
      return (
        mix(arr[i], arr[i + 1], u) +
        0.25 * u * (1 - u) * (arr[i] + arr[i + 1] - arr[max(0, i - 1)] - arr[min(10, i + 2)])
      )
    }
    function mid(x) {
      return lip * max(0, 1 - x / 0.165) + h * 0.07 * sin(x * PI * 2)
    }
    function depth(x) {
      return h * profile(heights, x)
    }
    function flank(x, y, s) {
      return w * profile(widths, x) * Math.sqrt(max(0, 1 - ((y - mid(x)) / depth(x)) ** 2)) * s
    }
    const body = surface(86, 40, (u, t) => {
      const x = u * 0.862,
        a = 2 * PI * t
      return [x, mid(x) - depth(x) * cos(a), w * profile(widths, x) * sin(a)]
    })
    const uv = body.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), 1 - Math.abs(uv.getY(i) * 2 - 1))
    mesh(specimen, body, skinMat)
    const dark = fm(0x1b2019, 0.23),
      eye = fm(iris, 0.18, 0.2),
      highlight = fm(0xfffffa, 0.1),
      lipMat = fm(belly, 0.26)
    const finMat = fm(fin, 0.28, 0.08, { side: T.DoubleSide, transparent: true, opacity: 0.86 })
    const rays = fm(fin, 0.26, 0.12)
    rays.color.multiplyScalar(0.52)
    function fan(points, m = finMat, count = 14, spiny = false) {
      const [a, b, ...rest] = points
      const outer = new T.CatmullRomCurve3(rest)
      const g = surface(count * 2, 4, (u, t) => {
        const root = a.clone().lerp(b, u),
          tip = outer.getPoint(u)
        if (spiny && Math.round(u * count * 2) % 2) tip.lerp(root, 0.18)
        const pt = root.lerp(tip, t)
        pt.z += 0.002 * sin(PI * t) * sin(u * PI * count)
        return pt.toArray()
      })
      mesh(specimen, g, m)
      for (let i = 0; i <= count; i++)
        beam(specimen, rays, a.clone().lerp(b, i / count), outer.getPoint(i / count), 0.00165, 0.00065, 5)
    }
    const tailH = pike ? 0.104 : tench ? 0.12 : 0.153
    fan(
      [
        v(0.81, 0.021, 0),
        v(0.81, -0.021, 0),
        v(0.975, tailH, 0),
        v(1, 0.76 * tailH, 0),
        v(tench ? 0.99 : 0.917, 0, 0),
        v(1, -0.8 * tailH, 0),
        v(0.986, -tailH, 0),
      ],
      finMat,
      22,
    )
    const dorsalMat = fm(perch || zander || id === 'roach' ? dorsal : fin, 0.36, 0, {
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.81,
    })
    function dorsalFin(x, e, ht, spiny = false) {
      const back = (t) => mid(t) + depth(t)
      fan(
        [
          v(x, back(x) - 0.008, 0),
          v(e, back(e) - 0.015, 0),
          v(x + 0.04, back(x) + ht, 0),
          v(x + 0.103, back(x) + ht * 0.84, 0),
          v(e + 0.04, back(e) + 0.009, 0),
        ],
        dorsalMat,
        spiny ? 13 : 10,
        spiny,
      )
    }
    if (perch || zander) {
      dorsalFin(0.27, 0.522, 0.105, true)
      dorsalFin(0.543, 0.69, 0.067)
    } else
      dorsalFin(
        pike ? 0.652 : carp ? 0.318 : id === 'rudd' ? 0.484 : 0.427,
        pike ? 0.769 : carp ? 0.708 : 0.574,
        pike ? 0.052 : 0.088,
      )
    const anal = pike ? 0.661 : id === 'bream' ? 0.486 : 0.615
    fan([
      v(anal, mid(anal) - depth(anal) + 0.006, 0),
      v(0.73, -0.025, 0),
      v(anal + 0.079, -depth(anal) - 0.071, 0),
      v(anal + 0.126, -depth(anal) - 0.06, 0),
      v(0.77, -0.04, 0),
    ])
    for (const s of [-1, 1]) {
      const cheek = (x, y) => v(x, y, flank(x, y, s) + 0.001 * s)
      const y = mid(eyeX) + depth(eyeX) * 0.33,
        z = flank(eyeX, y, s)
      ball(specimen, dark, eyeX, y, z, eyeR * 1.14, eyeR * 1.15, eyeR * 0.55)
      ball(specimen, eye, eyeX, y, z + s * 0.003, eyeR, eyeR, eyeR * 0.57)
      ball(specimen, dark, eyeX - 0.001, y, z + s * 0.006, eyeR * 0.63, eyeR * 0.63, eyeR * 0.57)
      ball(specimen, highlight, eyeX - 0.004, y + 0.004, z + s * (0.006 + eyeR * 0.55), eyeR * 0.135)
      const jaw = pike ? 0.156 : zander ? 0.122 : 0.059
      const mouth = [
        cheek(0, lip),
        cheek(0.023, lip - 0.009),
        cheek(jaw * 0.74, -0.023 + lip * 0.4),
        cheek(jaw, -0.013),
      ]
      cord(specimen, dark, mouth, 0.0031)
      cord(
        specimen,
        lipMat,
        mouth.map((p) => p.clone().add(v(0, -0.005, 0))),
        0.0023,
      )
      if (carp)
        for (const d of [0.02, 0.039])
          cord(
            specimen,
            rays,
            [cheek(d, lip), v(d + 0.016, lip - 0.027, s * 0.047), v(d + 0.04, lip - 0.04, s * 0.058)],
            0.0025,
          )
      const cover = [
        cheek(gill - 0.05, h * 0.51),
        cheek(gill, h * 0.23),
        cheek(gill + 0.002, -h * 0.23),
        cheek(gill - 0.034, -h * 0.6),
      ]
      cord(specimen, rays, cover, 0.0021)
      cord(
        specimen,
        lipMat,
        cover.map((p) => p.clone().add(v(-0.004, 0, 0.001 * s))),
        0.0017,
      )
      fan(
        [
          cheek(gill, -h * 0.1),
          cheek(gill, -h * 0.38),
          v(0.383, -h * 0.48, w * s * 1.33),
          v(0.389, -h * 0.59, w * s * 1.36),
          v(0.334, -h * 0.73, w * s * 1.2),
        ],
        finMat,
        8,
      )
      const u = perch || zander ? 0.26 : 0.423
      fan(
        [
          v(u, -h * 0.73, w * 0.45 * s),
          v(u + 0.046, -h * 0.71, w * 0.4 * s),
          v(u + 0.091, -h - 0.049, w * 0.62 * s),
          v(u + 0.13, -h - 0.038, w * 0.56 * s),
          v(u + 0.155, -h * 0.95, w * 0.45 * s),
        ],
        finMat,
        8,
      )
    }
    batch(specimen)
    for (const part of specimen.children) {
      const pos = part.geometry.attributes.position
      tailParts.push([pos, pos.array.slice()])
      part.frustumCulled = false
    }
    specimen.scale.setScalar(length * 0.01)
  }
  let lastBait = '',
    phaseBefore = '',
    netTime = 0,
    open = 0,
    cranking = 0,
    pitch = 0.296,
    yaw = 0.24,
    lift = 0,
    bend = 0.04
  let previousFish = v()
  function update(s, dt) {
    const { phase, age, fish, rodX = 0, rodY = 0, reeling, tension = 0, speed = 3 } = s
    if (s.paused && phaseBefore) return
    const t = s.time,
      m = s.reducedMotion ? 0.22 : 1
    const charge = phase === 'charge',
      flight = phase === 'flight',
      hanging = phase === 'ready' || charge
    const fight = phase === 'fight' || phase === 'landing',
      strike = phase === 'bite',
      release = phase === 'release',
      landed = phase === 'landed'
    const caught = landed || release
    const key = [s.rig, s.bait, s.size, s.e?.variant?.id].join()
    if (key !== lastBait) {
      rigBait(s.bait || 'spoon', s.rig || 'spin', +s.size || 9, s.e?.variant)
      lastBait = key
    }
    view.position.copy(camera.position)
    view.quaternion.copy(camera.quaternion)
    const windup = charge ? smooth(0, 0.395, age) * (1 - smooth(0.4, 0.91, age)) : 0
    const sweep = charge ? smooth(0.6, 0.9, age) : flight ? 1 - smooth(0.1, 0.68, age) : 0
    const torque = charge
      ? sin(min(2 * PI, age * 7)) * 0.29
      : flight
        ? sin(24 * age) * 0.2 * exp(-age * 7)
        : 0
    const hook = fight ? 0.25 * exp(-age * 5) : 0
    const kick = strike ? 0.085 * sin(t * 27) : s.slip ? 0.012 * sin(t * 43) : 0
    const pull = fight ? min(1.05, tension) : phase === 'snag' ? 0.55 : strike ? 0.32 : 0.035
    const fast = 1 - exp(-dt * 24),
      steady = 1 - exp(-dt * 13)
    pitch = mix(
      pitch,
      0.296 +
        windup * 1.5 -
        sweep * 0.225 +
        0.253 * rodY +
        hook +
        (fight ? 0.18 : 0) +
        kick +
        0.005 * sin(t * 2.7) * m,
      fast,
    )
    yaw = mix(yaw, 0.249 - 0.45 * rodX - 0.37 * windup + 0.014 * cos(t * 1.7) * m, steady)
    lift = mix(lift, windup, steady)
    bend = mix(bend, pull * 1.32 + torque + 0.045 * sin(t * 18) * pull, fast)
    grip.position.set(
      0.19 + 0.062 * lift - 0.048 * sweep,
      -0.137 + 0.082 * lift - 0.025 * sweep + 0.003 * sin(t * 2.1) * m,
      -0.477 + 0.117 * lift - 0.053 * sweep,
    )
    grip.rotation.set(pitch, yaw, -0.35 - 0.32 * lift, 'YXZ')
    if (charge || flight || hanging || reeling || fight) open = mix(open, +(charge || flight), fast)
    bail.rotation.x = open * 1.25
    right.index.rotation.x = -0.69 * open
    cranking = mix(cranking, reeling && !s.slip ? 1 : 0, steady)
    crank.rotation.x += dt * cranking * (2.5 + speed * 2.7)
    rotor.rotation.z += dt * cranking * (13 + speed * 9)
    spool.position.z = 0.006 * sin(crank.rotation.x * 1.2)
    if (s.slip || flight) spool.rotation.z -= dt * 19
    view.updateMatrixWorld(true)
    const knob = v(-0.098, 0.064, 0).applyMatrix4(crank.matrixWorld)
    left.position.copy(knob).applyMatrix4(view.matrixWorld.clone().invert())
    left.position.lerp(v(-0.098, -0.084, -0.093).applyQuaternion(grip.quaternion).add(grip.position), open)
    left.rotation.set(0.33, -1.03, 0.22)
    positionArm(arms[0], right, 1)
    positionArm(arms[1], left, -1)
    view.visible = !caught || (landed && netTime < 0.55)
    if (landed) {
      const u = smooth(0, 0.55, netTime)
      view.position.add(v(0.29 * u, -0.44 * u, 0).applyQuaternion(camera.quaternion))
    }
    flex(bend, fight ? -rodX * tension * 0.46 : 0)
    view.updateMatrixWorld(true)
    let k = 0
    const place = (p) => pts.setXYZ(k++, p.x, p.y, p.z)
    const spoolEnd = v(0.036, 0, -0.099).applyMatrix4(rotor.matrixWorld)
    place(spoolEnd)
    if (charge && open > 0.55) place(v(-0.029, -0.021, 0).applyMatrix4(right.index.matrixWorld))
    else if (open < 0.8) place(v(0.046, 0, 0).applyMatrix4(bail.matrixWorld))
    let tip
    for (const g of guides.values()) {
      tip = g.eye.clone().applyMatrix4(g.matrixWorld)
      place(tip)
    }
    const target = v().copy(s.point)
    if (hanging) target.copy(tip).add(v(0.049 * sin(t * 2) * m, -0.43, 0.045 * cos(t * 2) * m))
    const bobbing = s.rig === 'float' && !fight
    const sink = bobbing && strike ? smooth(0.02, 0.23, age) * (0.152 + 0.047 * sin(t * 22)) : 0
    if (bobbing && !flight && !hanging) target.y += 0.014 * sin(t * 3) - sink
    bob.visible = bobbing && !caught
    bob.position.copy(target)
    bob.rotation.z = 0.035 * sin(t * 3) + sink * 2
    bait.visible = !s.empty && !fight && !caught
    bait.position.copy(target)
    const swing = flight ? 1.32 : hanging ? 0 : reeling ? 1.19 : 0
    bait.rotation.set(swing, 0.63 * sin(t * (reeling ? 14 : 2)), 0.09 * cos(t * 3))
    const retrieveSpeed = (s.e?.reel?.retrieveMps || 1) * speed * 0.42
    if (blade && reeling && retrieveSpeed >= (s.e?.variant?.minSpeedMps || 0.5))
      blade.rotation.y += dt * speed * 9
    const dist = tip.distanceTo(target)
    const slack = hanging
      ? 0
      : flight
        ? 0.037
        : fight
          ? 0.062 * (1 - smooth(0.01, 0.38, tension))
          : reeling
            ? 0.008
            : 0.044
    for (let i = 1; i <= 38; i++) {
      const u = i / 38,
        p = tip.clone().lerp(target, u),
        f = u * (1 - u) * 4
      p.y -= f * slack * min(dist, 17)
      if (flight) {
        p.x += f * 0.09 * sin(33 * t + u * 26)
        p.y += 0.058 * f * cos(t * 33 + u * 26)
      }
      place(p)
    }
    if (bobbing) {
      bait.position.y -= hanging || flight ? 0.27 : s.depth || 0
      place(bait.position)
    }
    lineGeo.setDrawRange(0, k)
    pts.needsUpdate = true
    line.visible = !caught

    net.visible = caught || phase === 'landing'
    if (phase === 'landing') {
      net.position.set(s.netX * 1.35, 0.033, -1.69)
      net.rotation.y = 0
      net.scale.setScalar(max(0.61, fish.length * 0.01055))
    }
    specimen.visible = (caught || fight) && !!fish
    if (specimen.visible) {
      if (currentFish !== fish.id + fish.length) {
        currentFish = fish.id + fish.length
        fishModel(fish.id, fish.length)
        previousFish.copy(target)
      }
      if (landed && phaseBefore !== phase) netTime = 0
      netTime += dt
      const length = fish.length * 0.01
      const land = landed ? smooth(0, 1.05, netTime) : 1
      const lower = release ? smooth(0.03, 0.94, age) : 0
      const swim = release ? smooth(0.61, 2.44, age) : 0
      const swimT = caught ? netTime : t
      const tailPower = (landed ? 0.022 + 0.083 * (1 - land) : 0.129) * m
      for (const [attr, orig] of tailParts) {
        for (let i = 0; i < attr.count; i++) {
          const x = orig[3 * i],
            z = orig[3 * i + 2]
          attr.setZ(i, z + tailPower * x * x * sin(swimT * (landed ? 5 : 13) - x * 6.8))
        }
        attr.needsUpdate = true
      }
      if (!caught) {
        specimen.position.copy(target)
        const d = target.clone().sub(previousFish)
        if (d.lengthSq() > 0.000001) {
          const q = new T.Quaternion().setFromAxisAngle(Y, Math.atan2(d.z, -d.x))
          specimen.quaternion.slerp(q, 1 - exp(-dt * 6))
        }
        previousFish.copy(target)
      } else {
        const forward = camera.getWorldDirection(v())
        forward.y = 0
        forward.normalize()
        const side = forward.clone().cross(Y)
        const heading = Math.atan2(-forward.x, -forward.z)
        const reachDistance = 0.64 + 0.441 * min(1.1, length)
        const center = camera.position.clone().addScaledVector(forward, mix(reachDistance, 1.48, lower))
        center.y = mix(camera.position.y - reachDistance * 1.05, -0.135, lower)
        const reach = target.clone().addScaledVector(side, -0.21 * (1 - smooth(0, 0.51, netTime)))
        reach.y = -0.09
        net.position.lerpVectors(reach, center, land)
        net.rotation.y = heading
        net.scale.setScalar(max(0.55, length * 1.185))
        shadeMaterial.opacity = land * (1 - lower)
        const placeFish = net.position.clone().addScaledVector(side, length * (-0.5 + 0.54 * swim))
        placeFish.y = max(-0.013, placeFish.y - net.scale.x * 0.116)
        placeFish.addScaledVector(forward, swim * 2.3)
        placeFish.y -= swim * swim * 0.65
        specimen.position.lerpVectors(target, placeFish, land)
        specimen.rotation.set(
          -0.86 * land * (1 - lower),
          heading - 1.6 * smooth(0.42, 1.39, release ? age : 0),
          -0.023,
          'YXZ',
        )
      }
    }
    phaseBefore = phase
  }
  function dispose() {
    scene.remove(root)
    clear(root)
    for (const mat of materials) mat.dispose()
    for (const tex of textures) tex.dispose()
  }
  return { update, dispose }
}
