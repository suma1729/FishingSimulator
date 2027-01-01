const { sin, cos, PI, min } = Math
const TAU = 2 * PI

// Each species uses its own silhouette and markings, in units of one model length.
export function makeFish(
  { T, v, rand, paint, own, group, mesh, mat, ball, beam, cord, batch, black, gold, white },
  world,
  id,
) {
  const p = group(world)
  const [back, side, belly, fin, h, width] = {
    marlin: ['#041738', '#0a5988', '#dbe7db', '#0a2e58', 0.067, 0.049],
    mahi: ['#005589', '#19dec1', '#ffdc2f', '#004184', 0.108, 0.069],
    wahoo: ['#0a2857', '#479aca', '#e8fafa', '#193858', 0.061, 0.049],
    blackfin: ['#0e2243', '#457da3', '#d7ecf6', '#263444', 0.124, 0.087],
    pike: ['#25372b', '#5b743f', '#ebdba6', '#946034', 0.074, 0.047],
    perch: ['#243a37', '#98ad51', '#ffefa8', '#e76322', 0.137, 0.068],
    zander: ['#21352f', '#7d8b63', '#e8efdc', '#6b754a', 0.1, 0.063],
  }[id]
  const mahi = id === 'mahi',
    tuna = id === 'blackfin',
    marlin = id === 'marlin',
    wahoo = id === 'wahoo',
    pike = id === 'pike',
    perch = id === 'perch',
    sea = mahi || wahoo || tuna
  const skin = paint(768, 256, (c, w, n) => {
    const grad = c.createLinearGradient(0, 0, 0, n)
    grad.addColorStop(0, back)
    grad.addColorStop(0.21, side)
    if (marlin) {
      grad.addColorStop(0.42, '#1685ba')
      grad.addColorStop(0.52, '#93d3dc')
      grad.addColorStop(0.56, '#eef5e5')
      grad.addColorStop(0.61, '#abbec3')
    }
    grad.addColorStop(0.65, belly)
    grad.addColorStop(1, mahi ? '#fff690' : '#f1f5ea')
    c.fillStyle = grad
    c.fillRect(0, 0, w, n)
    if (wahoo || perch || id === 'zander') {
      const count = wahoo ? 27 : perch ? 6 : 9
      for (let i = 0; i < count; i++) {
        let x = w * (0.19 + (i * 0.78) / count),
          r = (w * 0.25) / count,
          l = 118 + 52 * rand()
        c.fillStyle = wahoo ? '#002757ac' : '#0a251dbb'
        c.beginPath()
        for (const s of [-1, 1])
          for (let j = 0; j <= 30; j++) {
            const a = s === -1 ? j / 30 : 1 - j / 30
            c.lineTo(x + s * r * (1 - a ** 2) + 3 * sin(a * 8) + a * 8, l * a)
          }
        c.fill()
      }
    }
    if (mahi || pike)
      for (let i = 0; i < 190; i++) {
        c.fillStyle = mahi ? '#003c88b9' : '#ffe9959f'
        c.beginPath()
        c.ellipse(rand() * w, rand() * 157 + 14, (mahi ? 2 : 6) + 5 * rand(), 3 + rand() * 5, 0, 0, TAU)
        c.fill()
      }
    if (marlin) {
      for (let j = 0; j < 15; j++) {
        const x = 184 + j * 34
        for (let i = 0; i < 9; i++) {
          c.fillStyle = i < 6 ? '#5cdaffbf' : '#1986de54'
          c.beginPath()
          c.ellipse(x - i + 2 * rand(), 31 + i * 15 + rand() * 5, 4 + rand() * 2, 5 + rand() * 3, 0, 0, TAU)
          c.fill()
        }
      }
    }
    if (tuna) {
      c.fillStyle = '#ddab4c'
      c.fillRect(0, 108, w, 15)
    }
    for (let j = 0; j < 31; j++)
      for (let i = 0; i < 83; i++) {
        c.strokeStyle = 'rgba(228,255,255,' + rand() * 0.28 + ')'
        c.beginPath()
        c.arc(i * 9.5 + 4 * (j % 2), j * 8, 5, -1, 1)
        c.stroke()
      }
    c.fillStyle = '#f9ffd98a'
    c.fillRect(90, 116, w, 2)
  })
  const profile = marlin
    ? [0.08, 0.47, 0.85, 0.98, 1, 0.92, 0.78, 0.56, 0.35, 0.19, 0.085]
    : mahi
      ? [0.25, 0.95, 1, 0.95, 0.87, 0.77, 0.62, 0.48, 0.34, 0.19, 0.09]
      : pike
        ? [0.24, 0.39, 0.61, 0.92, 1, 0.95, 0.92, 0.89, 0.73, 0.41, 0.26]
        : [0.06, 0.53, 0.85, 0.98, 0.99, 0.9, 0.72, 0.47, 0.3, 0.16, 0.12]
  const radius = (u) => {
    const i = min(9, Math.floor(u * 10))
    return profile[i] + (profile[i + 1] - profile[i]) * (10 * u - i)
  }
  const vertices = [],
    uv = [],
    indices = []
  for (let i = 0; i <= 60; i++)
    for (let j = 0; j <= 32; j++) {
      const k = i * 33 + j,
        u = i / 60,
        a = (TAU * j) / 32,
        r = radius(u)
      const x = marlin ? -0.303 + 0.67 * u : -0.5 + 0.87 * u
      const center = marlin ? 0.005 * sin(PI * u) - 0.007 * (1 - u) ** 5 : 0
      vertices.push(x, center + h * r * cos(a), width * r * sin(a))
      uv.push(u, (1 + cos(a)) * 0.5)
      if (i * j) indices.push(k - 34, k - 33, k, k - 34, k, k - 1)
    }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  mesh(p, g, mat(0xffffff, { map: skin, specular: 0x708d96, shininess: 28, side: T.DoubleSide }))
  const finMat = mat(fin, { side: T.DoubleSide }),
    dorsal = mat(perch ? 0x646541 : fin, { side: T.DoubleSide })
  const rays = mat(marlin ? 0x346490 : 0xcedac1)
  function fan(points, m = finMat, z = 0) {
    const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
    mesh(p, new T.ShapeGeometry(shape), m, 0, 0, z)
    for (let i = 1; i < points.length - 1; i++) {
      let a = v(...points[0], z),
        b = v(...points[i], z)
      beam(p, rays, a, b, 0.0012, 0.0004, 5)
    }
  }
  if (marlin) {
    // Curved edge of the first dorsal and slim trailing base, with flexible
    // pectorals swept away from the flanks rather than lying flat on the skin.
    const blue = mat(0x19588f),
      bill = mat(0x133758, { specular: 0x4490c7 })
    const silver = mat(0xadc2c0),
      rim = mat(0x409bd4)
    fan([
      [-0.17, 0.052],
      [-0.144, 0.101],
      [-0.114, 0.134],
      [-0.094, 0.151],
      [-0.093, 0.125],
      [-0.08, 0.111],
      [-0.055, 0.097],
      [-0.01, 0.087],
      [0.08, 0.073],
      [0.161, 0.052],
      [0.231, 0.031],
      [0.212, 0.015],
      [-0.14, 0.026],
    ])
    fan([
      [0.202, 0.024],
      [0.227, 0.044],
      [0.259, 0.052],
      [0.245, 0.04],
      [0.241, 0.015],
    ])
    fan([
      [0.198, -0.013],
      [0.211, -0.034],
      [0.259, -0.047],
      [0.24, -0.028],
      [0.239, -0.009],
    ])
    fan([
      [0.094, -0.032],
      [0.139, -0.062],
      [0.187, -0.072],
      [0.163, -0.053],
      [0.155, -0.019],
    ])
    beam(p, bill, v(-0.264, 0.003, 0), v(-0.5, 0.018, 0), 0.0105, 0.0009)
    beam(p, silver, v(-0.232, -0.014, 0), v(-0.32, -0.008, 0), 0.009, 0.0014)
    for (const sign of [-1, 1]) {
      const tail = [
        [0.34, 0],
        [0.383, 0.026],
        [0.414, 0.066],
        [0.463, 0.121],
        [0.5, 0.146],
        [0.446, 0.068],
        [0.422, 0.025],
        [0.419, 0],
      ]
      fan(tail.map(([x, y]) => [x, sign * y]))
      for (const k of [-1, 1])
        beam(p, blue, v(0.29, k * 0.004, sign * 0.007), v(0.39, k * 0.003, sign * 0.004), 0.0025, 0.001)
      const wing = new T.Shape()
      wing.moveTo(-0.159, 0.002)
      wing.bezierCurveTo(-0.087, -0.018, -0.073, -0.074, 0.065, -0.127)
      wing.bezierCurveTo(-0.052, -0.121, -0.153, -0.041, -0.159, 0.002)
      const plane = mesh(p, new T.ShapeGeometry(wing), finMat, 0, 0, sign * 0.037)
      plane.rotation.x = -sign * 0.81
      cord(
        p,
        rim,
        [v(-0.148, -0.006, 0.039 * sign), v(-0.068, -0.046, 0.086 * sign), v(0.06, -0.087, 0.127 * sign)],
        0.0012,
      )
      beam(p, dorsal, v(-0.134, -0.052, 0.011 * sign), v(-0.033, -0.092, 0.028 * sign), 0.006, 0.0005)
      const z = sign * 0.025
      ball(p, black, -0.229, 0.008, z, 0.016, 0.014, 0.006)
      ball(p, gold, -0.229, 0.008, sign * 0.03, 0.011)
      ball(p, black, -0.23, 0.008, sign * 0.034, 0.009)
      ball(p, white, -0.233, 0.012, sign * 0.042, 0.0031)
      cord(
        p,
        black,
        [v(-0.312, -0.006, 0), v(-0.271, -0.007, sign * 0.012), v(-0.214, -0.009, sign * 0.031)],
        0.0016,
      )
      cord(
        p,
        dorsal,
        [
          v(-0.209, 0.033, 0.019 * sign),
          v(-0.171, 0.018, 0.039 * sign),
          v(-0.167, -0.009, 0.042 * sign),
          v(-0.19, -0.038, 0.023 * sign),
        ],
        0.0024,
      )
    }
  } else {
    const tail = sea ? 0.17 : 0.108
    for (const sign of [-1, 1]) {
      fan(
        [
          [0.33, 0],
          [0.4, sign * tail * 0.48],
          [0.5, sign * tail],
          [0.477, sign * tail * 0.52],
          [0.421, sign * tail * (sea ? 0.12 : 0.29)],
          [0.422, 0],
        ],
        mahi ? mat(0xf1ba32, { side: T.DoubleSide }) : finMat,
      )
      const z = sign * width * 0.85
      fan(
        [
          [-0.274, -0.01],
          [-0.17, -0.017],
          [tuna ? 0.036 : -0.097, -0.086],
          [-0.183, -0.074],
        ],
        dorsal,
        z,
      )
      const x = pike || wahoo ? -0.358 : -0.4,
        r = pike || wahoo ? 0.013 : 0.021,
        ez = sign * width * radius((x + 0.5) / 0.87)
      ball(p, gold, x, 0.013, ez, r * 1.38, r * 1.38, r * 0.74)
      ball(p, black, x, 0.013, ez + sign * r * 0.52, r, r, r * 0.49)
      ball(p, white, x - 0.004, 0.018, ez + sign * r, 0.004)
      cord(p, black, [v(-0.499, -0.004, 0), v(-0.466, -0.011, ez * 0.48), v(x, -0.022, ez * 0.92)], 0.0026)
      cord(
        p,
        dorsal,
        [
          v(-0.311, h * 0.45, sign * width * 0.72),
          v(-0.283, 0, z),
          v(-0.325, -0.62 * h, sign * width * 0.55),
        ],
        0.003,
      )
    }
    if (mahi)
      fan(
        [
          [-0.43, 0.07],
          [-0.427, 0.153],
          [-0.31, 0.17],
          [0.275, 0.076],
          [0.363, 0.022],
          [0.25, 0.015],
          [0, 0.053],
        ],
        dorsal,
      )
    else {
      if (!pike) {
        const x = wahoo ? -0.17 : -0.255
        const pts = [
          [x, 0.7 * h],
          [x + 0.035, 1.58 * h],
        ]
        for (let j = 1; j <= 9; j++)
          pts.push(
            [x + 0.035 + j * 0.023, h * (1.55 - j * 0.056)],
            [x + 0.045 + j * 0.023, h * (1.43 - j * 0.056)],
          )
        fan(pts, dorsal)
      }
      const x = pike ? 0.13 : sea ? 0.02 : 0.005
      fan(
        [
          [x, 0.44 * h],
          [x + 0.029, 1.24 * h],
          [x + 0.095, 1.18 * h],
          [x + 0.163, 0.43 * h],
        ],
        dorsal,
      )
    }
    fan([
      [0.083, -0.44 * h],
      [0.146, -1.16 * h],
      [0.231, -0.64 * h],
      [0.348, -0.012],
    ])
    if (tuna || wahoo)
      for (let j = 0; j < 7; j++)
        for (const sign of [-1, 1]) {
          const x = 0.148 + j * 0.031,
            y = sign * radius((x + 0.5) / 0.87) * h
          fan([
            [x, y * 0.78],
            [x + 0.016, y + sign * 0.012],
            [x + 0.03, y * 0.74],
          ])
        }
    if (!sea)
      fan([
        [-0.215, -0.67 * h],
        [-0.19, -1.18 * h],
        [-0.092, -1.32 * h],
        [-0.136, -0.75 * h],
      ])
  }
  batch(p)
  // Deform all materials together so the tail and finlets follow the body.
  const clock = { value: 0 },
    strength = { value: 0 }
  for (const o of p.children) {
    o.material = o.material.clone()
    own(o.material)
    o.material.onBeforeCompile = (shader) => {
      shader.uniforms.swim = clock
      shader.uniforms.beat = strength
      shader.vertexShader =
        'uniform float swim,beat;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
       #include <begin_vertex>
       transformed.z+=beat*pow(position.x+.5,2.)*sin(swim-position.x*6.);
     `,
        )
    }
  }
  p.userData.tick = (t, a, tailwalk) => {
    clock.value = t * (tailwalk ? 19 : 10)
    strength.value = a * (tailwalk ? 0.27 : 0.16)
  }
  return p
}

export function tackle(
  { T, v, own, add, group, mesh, mat, box, ball, beam, cord, batch, steel, black, gold, white },
  top,
  ice,
  lureId,
) {
  const root = group(top),
    handle = group(root),
    crank = group(root, 0.064, 0.071, 0),
    orange = mat(0xef5624),
    grip = mat(ice ? 0xaf7942 : 0x242c32)
  beam(handle, grip, v(0, 0, 0.29), v(0, 0, -0.22), 0.027, 0.023, 28)
  for (const z of [-0.22, -0.16, -0.15, -0.08, 0.08, 0.19, 0.25])
    beam(handle, gold, v(0, 0, z), v(0, 0, z + 0.006), 0.028)
  const across = (m, x, r, end) => beam(handle, m, v(-x, 0.071, 0), v(x, 0.071, 0), r, end, 32)
  across(steel, 0.061, 0.018)
  across(ice ? orange : gold, 0.048, 0.045)
  for (let i = 0; i < 32; i++) {
    let x = (i - 16) * 0.00235
    beam(handle, i % 2 ? white : gold, v(x, 0.071, 0), v(x + 0.002, 0.071, 0), 0.046, undefined, 24)
  }
  for (const s of [-1, 1]) {
    const at = (x) => v(s * x, 0.071, 0)
    beam(handle, gold, at(0.04), at(0.049), 0.066, 0.066, 36)
    beam(handle, black, at(0.049), at(0.058), 0.06, 0.049, 36)
    beam(handle, gold, at(0.058), at(0.061), 0.036, 0.036, 36)
    for (let i = 0; i < 8; i++) {
      ball(handle, steel, s * 0.057, 0.071 + 0.048 * sin(i * 0.785), 0.048 * cos(i * 0.785), 0.004)
    }
  }
  beam(crank, steel, v(), v(0, -0.067, 0), 0.008)
  beam(crank, gold, v(0, -0.067, 0), v(0.065, -0.067, 0), 0.007)
  ball(crank, black, 0.058, -0.067, 0, 0.039, 0.022, 0.021)
  const coat = mat(ice ? 0xb54825 : 0x486367),
    glove = mat(0x2a373d),
    panel = mat(0x435255)
  beam(handle, coat, v(-0.36, -0.205, 0.15), v(-0.093, -0.055, -0.113), 0.091, 0.056, 24)
  beam(handle, glove, v(-0.122, -0.074, -0.083), v(-0.075, -0.042, -0.13), 0.06, 0.054)
  ball(handle, glove, -0.054, -0.02, -0.133, 0.069, 0.055, 0.069)
  for (let j = 0; j < 4; j++) {
    let z = -0.186 + j * 0.029
    cord(
      handle,
      panel,
      [v(-0.024, -0.04, z), v(0.022, -0.032, z), v(0.032, 0.014, z), v(0.006, 0.029, z)],
      0.015,
    )
  }
  cord(handle, glove, [v(-0.066, 0.003, -0.104), v(-0.035, 0.035, -0.121), v(0.004, 0.045, -0.153)], 0.019)
  batch(handle)
  batch(crank)
  const right = group(crank, 0.06, -0.068, 0)
  ball(right, glove, 0.016, -0.022, 0, 0.049, 0.043, 0.052)
  for (let i = 0; i < 4; i++) ball(right, panel, -0.023 + 0.019 * i, 0.015, 0.013, 0.011, 0.021, 0.032)
  beam(right, coat, v(0.409, -0.23, 0.29), v(0.059, -0.035, 0.037), 0.09, 0.046, 24)
  beam(right, glove, v(0.084, -0.046, 0.058), v(0.038, -0.023, 0.014), 0.049, 0.042, 24)
  batch(right)
  const shaft = group(root)

  const N = 15,
    length = ice ? 0.64 : 1.75
  for (let j = 0; j < N; j++) {
    const seg = group(shaft),
      r = 0.012 - j * 0.00062
    beam(seg, black, v(), v(0, 0, -length / N), r, r - 0.00062)
    if (!(j % 2)) {
      beam(seg, ice ? orange : gold, v(), v(0, 0, -0.018), r + 0.001)
      mesh(seg, new T.TorusGeometry(r + 0.005, 0.002, 6, 16), steel, 0, r * 2 + 0.007, 0)
    }
  }
  const line = add(
    root,
    new T.Line(
      own(new T.BufferGeometry().setFromPoints(Array.from({ length: 26 }, () => v()))),
      own(new T.LineBasicMaterial({ color: 0xfff6d5, transparent: true, opacity: 0.89 })),
    ),
  )
  line.frustumCulled = false
  const lure = group(root)
  if (lureId === 'marlin-troll') {
    const violet = mat(0x681b92),
      aqua = mat(0x35dbe5)
    beam(lure, aqua, v(), v(0, -0.076, 0), 0.018, 0.027)
    beam(lure, steel, v(), v(0, -0.013, 0), 0.021)
    for (const sign of [-1, 1]) {
      ball(lure, gold, 0, -0.042, 0.022 * sign, 0.011)
      ball(lure, black, 0, -0.042, 0.027 * sign, 0.007)
    }
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU
      cord(
        lure,
        i % 3 ? violet : aqua,
        [
          v(0.022 * cos(a), -0.065, 0.022 * sin(a)),
          v(0.04 * cos(a), -0.14, 0.03 * sin(a)),
          v(0.026 * cos(a), -0.288 + 0.018 * sin(a * 3), 0.038 * sin(a)),
        ],
        0.0037,
        8,
      )
    }
    batch(lure)
  } else if (lureId === 'drift-bait') {
    ball(lure, black, 0, 0, 0, 0.018, 0.031, 0.018)
    ball(lure, steel, 0, -0.116, 0, 0.023, 0.081, 0.013)
    ball(lure, black, -0.01, -0.072, 0.009, 0.006)
    beam(lure, black, v(0, -0.19, 0), v(0, -0.218, 0), 0.005, 0.023)
    cord(lure, steel, [v(), v(0, -0.098, 0), v(0.029, -0.093, 0), v(0.018, -0.076, 0)], 0.003)
  } else if (lureId === 'diving-troll') {
    ball(lure, orange, 0, -0.075, 0, 0.027, 0.093, 0.017)
    ball(lure, gold, 0.009, -0.071, 0.009, 0.02, 0.081, 0.011)
    ball(lure, black, 0, -0.032, 0.017, 0.007)
    box(lure, steel, -0.03, -0.034, 0, 0.056, 0.004, 0.046).rotation.z = -0.52
    cord(lure, steel, [v(0, -0.14, 0), v(0, -0.19, 0), v(0.019, -0.19, 0), v(0.023, -0.173, 0)], 0.002)
  } else {
    ball(lure, orange, 0, 0, 0, 0.024, 0.042, 0.022)
    beam(lure, steel, v(0, -0.034, 0), v(0, -0.145, 0), 0.019, 0.003)
    for (let i = 0; i < 8; i++)
      beam(lure, i % 2 ? orange : white, v(0, -0.022, 0), v(0.031 * sin(i), -0.168, 0.031 * cos(i)), 0.003)
  }
  return (s, camera, target, dt) => {
    root.visible = !ice || s.drill >= 1
    if (!root.visible) return
    const x = s.rodX || 0,
      y = s.rodY || 0,
      t = s.time
    root.position
      .set(0.194 + 0.041 * x, -0.218 + 0.041 * y, -0.56)
      .applyQuaternion(camera.quaternion)
      .add(camera.position)
    root.rotation.set((ice ? -0.069 : 0.205) + 0.316 * y + 0.014 * sin(t * 3), 0.319 - 0.37 * x, -0.09, 'YXZ')
    root.scale.setScalar(ice ? 0.69 : 1)
    crank.rotation.x += dt * (s.reeling ? 12 : s.slip ? -5 : 0)
    right.rotation.x = -crank.rotation.x
    let tip = v(0, 0, -0.22),
      bend = 0.123 + min(1.3, s.tension || 0) * 1.12 + (s.phase === 'bite' ? 0.32 + 0.14 * sin(t * 29) : 0)
    const pos = line.geometry.attributes.position
    pos.setXYZ(0, 0, 0.116, 0)
    shaft.children.forEach((seg, j) => {
      seg.position.copy(tip)
      seg.rotation.x = -bend * (j / N) ** 1.5
      if (!(j % 2)) pos.setXYZ(1 + j / 2, tip.x, tip.y + 0.03 - 0.0012 * j, tip.z)
      tip.add(v(0, 0, -length / N).applyQuaternion(seg.quaternion))
    })
    lure.visible = !ice && s.phase === 'ready'
    const end = lure.visible ? tip.clone().add(v(0.061 * sin(t * 2), -0.65, 0)) : root.worldToLocal(target)
    lure.position.copy(end)
    for (let i = 0; i <= 16; i++) {
      const a = i / 16,
        q = tip.clone().lerp(end, a)
      q.y -= a * (1 - a) * (s.phase === 'fight' ? 0.07 : 0.25)
      pos.setXYZ(i + 9, q.x, q.y, q.z)
    }
    pos.needsUpdate = true
  }
}
