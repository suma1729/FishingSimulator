// Distances in metres, origin at the angler, -Z into the lake.
const { sin, cos, abs, exp, max, min, atan2, hypot, PI } = Math
function seeded(n) {
  return () => (n = (Math.imul(1664525, n) + 1013904223) >>> 0) / 4294967296
}
const patch = (x, z, rx, rz) => exp(-((x / rx) ** 2 + (z / rz) ** 2))
export function cover(mission, spot, x, z) {
  const edges = max(patch(x + 3, z + 2, 1.8, 2.6), patch(x - 3, z + 2, 1.8, 2.5))
  const bank =
    spot === 0
      ? max(
          patch(x + 6 + z * 0.09, z + 8, 2.1, 7),
          patch(x + 7.4, z + 14, 2.5, 4),
          patch(x - 6, z + 5, 2.5, 2.8),
        )
      : spot === 1
        ? max(patch(x - 7, z + 9, 1.9, 3.8), patch(x + 4, z + 4, 2.3, 1.5))
        : max(patch(x + 7, z + 11, 3.2, 5.3), patch(x - 7, z + 11, 3.3, 5.3), patch(x - 4, z + 5, 2, 4))
  return Math.min(1, max(edges, bank) * (1 + 0.13 * sin(x * 2 + z) * sin(z * 1.6)))
}
function shore(mission, spot, a) {
  const k = a + spot * 2
  return (
    (mission >= 5 ? 207 : 125) +
    (spot === 2 ? -20 : 0) +
    23 * sin(k * 3) +
    9 * cos(k * 8) +
    4 * sin(k * 17) -
    50 * exp(-(((a + (spot === 1 ? -0.77 : 0.74)) / 0.25) ** 2))
  )
}
export function depth(mission, spot, x, z) {
  const big = mission >= 5,
    r = hypot(x, z),
    edge = shore(mission, spot, atan2(x, -z)) - r
  const d =
    spot === 1
      ? 0.35 + r * 0.083 + (big ? 3.6 : 1.75) / (1 + exp((12 - r + 0.15 * x) / 2))
      : 0.22 +
        (spot === 0 ? 0.084 : 0.11) * r +
        (big ? (spot === 0 ? 1.7 : 0.6) / (1 + exp((12 - r) / 3)) : 0)
  return max(
    0.06,
    min(big ? 12 : 6, d + 0.09 * sin(0.7 * x + 0.42 * z) + 0.045 * cos(x - z), edge * 0.21) -
      cover(mission, spot, x, z) ** 2 * (d - 0.32),
  )
}

// Four channels of tileable, smoothly interpolated random slopes.
function waveTexture(T, rand) {
  const data = new Uint8Array(256 * 256 * 4)
  for (let c = 0; c < 4; c++) {
    const n = c < 2 ? 32 : 64,
      values = Float32Array.from({ length: n * n }, rand)
    const at = (i, j) => values[(i % n) + (j % n) * n],
      ease = (t) => t * t * (3 - 2 * t)
    for (let i = 0; i < 65536; i++) {
      const u = ((i % 256) / 256) * n,
        v = ((i >> 8) / 256) * n,
        x = u | 0,
        y = v | 0,
        a = ease(u - x),
        b = ease(v - y)
      data[i * 4 + c] =
        255 *
        ((1 - b) * ((1 - a) * at(x, y) + a * at(x + 1, y)) +
          b * ((1 - a) * at(x, y + 1) + a * at(x + 1, y + 1)))
    }
  }
  const tex = new T.DataTexture(data, 256, 256)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.generateMipmaps = true
  tex.minFilter = T.LinearMipMapLinearFilter
  tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  return tex
}

const conditions = [
  // sky, equirectangular center, wind, sunlight elevation, sun intensity
  ['farm_field', 0.672, 0.96, 0.49, 1.25],
  ['kloofendal_38d_partly_cloudy', 0.565, 0.38, 0.68, 2.2],
  ['kloofendal_38d_partly_cloudy', 0.667, 0.74, 0.72, 2.4],
  ['kloppenheim_06', 0.566, 0.36, 0.19, 1.68],
  ['belfast_sunset', 0.713, 0.29, 0.12, 1.31],
  ['kloppenheim_01', 0.541, 0.86, 0.12, 1.16],
  ['qwantani_dusk_2', 0.66, 0.58, 0.04, 0.6],
  ['kloppenheim_06', 0.654, 0.67, 0.23, 1.65],
]

export function createLake(T, renderer, scene, camera, mission, spot, settings) {
  const low = settings.quality === 'low',
    big = mission >= 5,
    dusk = mission === 6
  const [skyName, rotation, wind, elevation, power] = conditions[mission]
  const rand = seeded(725 + spot * 131 + Number(big) * 419)
  const C = (c) => new T.Color(c),
    vec = (x, y, z) => new T.Vector3(x, y, z),
    scale = dusk ? 0.45 : 1
  const clean = new Set(),
    own = (v) => {
      clean.add(v)
      return v
    }
  let dirty = true
  const tex = (name, ext = 'jpg') => {
    const map = own(
      new T.TextureLoader().load(lakeURL(name,ext), () => (dirty = true)),
    )
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = map.wrapT = T.RepeatWrapping
    return map
  }
  const world = new T.Group()
  scene.add(world)
  function add(geo, mat, parent = world) {
    const mesh = new T.Mesh(own(geo), own(mat))
    parent.add(mesh)
    return mesh
  }
  const skyMap = tex(skyName + '_puresky')
  skyMap.wrapT = T.ClampToEdgeWrapping
  const sunX = mission === 0 ? -0.46 : rotation > 0.62 ? -0.37 : 0.39
  const sunDir = vec(sunX, elevation, -1).normalize()
  const sun = new T.DirectionalLight(elevation < 0.25 ? 0xffd5a1 : 0xfff2d8, power)
  sun.position.copy(sunDir).multiplyScalar(15)
  world.add(
    sun,
    new T.HemisphereLight(dusk ? 0xadbadd : 0xe9f3ff, 0xb4a47f, dusk ? 1.8 : mission === 0 ? 2.45 : 2.06),
  )
  scene.fog = new T.FogExp2(dusk ? 0x77768b : elevation < 0.25 ? 0xeed6bd : 0xc2ced1, big ? 0.0031 : 0.00425)
  const sky = add(
    new T.SphereGeometry(460, 48, 20),
    new T.ShaderMaterial({
      depthWrite: false,
      side: T.BackSide,
      uniforms: {
        picture: { value: skyMap },
        offset: { value: rotation },
        light: { value: scale },
      },
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
      fragmentShader: `varying vec3 v;uniform sampler2D picture;uniform float offset,light;
      void main(){
        vec3 n=normalize(v);
        vec2 uv=vec2(atan(n.x,-n.z)*.159155+offset,asin(n.y)*.63662);
        gl_FragColor=vec4(texture2D(picture,uv).rgb*light,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
  )
  sky.renderOrder = 10
  const clock = { value: 0 }
  function batch() {
    const pos = [],
      rgb = [],
      uv = [],
      index = []
    return {
      point(x, y, z, col, shade = 1, u = 0, v = 0) {
        pos.push(x, y, z)
        rgb.push(col.r * shade, col.g * shade, col.b * shade)
        uv.push(u, v)
        return pos.length / 3 - 1
      },
      face(...v) {
        index.push(...v)
      },
      finish(mat) {
        const g = new T.BufferGeometry()
        for (const [name, list, n] of [
          ['position', pos, 3],
          ['color', rgb, 3],
          ['uv', uv, 2],
        ])
          g.setAttribute(name, new T.Float32BufferAttribute(list, n))
        g.setIndex(index)
        g.computeVertexNormals()
        return add(g, mat)
      },
    }
  }
  function windMaterial(mat, amp) {
    mat.customProgramCacheKey = () => String(amp)
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.seconds = clock
      shader.vertexShader =
        'uniform float seconds;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `
        #include <begin_vertex>
        transformed.x+=max(0.,position.y)*${amp.toFixed(5)}*(sin(position.z*1.3+seconds*1.7)+.4*sin(position.x*1.1+seconds*3.1));
      `,
        )
    }
    return mat
  }
  const terrain = batch(),
    forest = batch(),
    atlas = tex('forest', 'webp')
  function tree(x, y, z, h, w, id, shade) {
    const a = atan2(x, -z),
      dx = cos(a) * w * 0.5,
      dz = sin(a) * w * 0.5
    const c = C(rand() > 0.36 ? 0xe8edda : 0xcedbc8).multiplyScalar(shade * scale)
    const u = (id % 4) / 4,
      v = id < 4 ? 0.5 : 0
    const k = forest.point(x - dx, y, z - dz, c, 0.26, u, v)
    forest.point(x + dx, y, z + dz, c, 0.33, u + 0.25, v)
    forest.point(x - dx, y + h, z - dz, c, 1.05, u, v + 0.5)
    forest.point(x + dx, y + h, z + dz, c, 1.25, u + 0.25, v + 0.5)
    forest.face(k, k + 1, k + 2, k + 2, k + 1, k + 3)
  }
  function rise(offset, a) {
    const slope = big ? 0.37 : 0.2
    return (
      min(offset, 54) *
      slope *
      (0.9 + 0.38 * sin(a * 8) + 0.22 * cos(a * 13) + 0.16 * sin(offset * 0.38 + a * 20))
    )
  }
  const ground = C(0x393e2a)
  for (let i = 0; i <= 290; i++) {
    const a = (i / 290) * 3.7 - 1.85,
      r = shore(mission, spot, a)
    for (let j = 0; j < 16; j++) {
      const d = j === 0 ? -0.2 : j === 1 ? 0.7 : (j - 1) * 5
      const k = terrain.point(
        sin(a) * (r + d),
        rise(d, a),
        -cos(a) * (r + d),
        ground,
        (0.41 + rand() * 0.45) * scale,
      )
      if (i && j) terrain.face(k, k - 16, k - 1, k - 1, k - 16, k - 17)
    }
    for (let j = 0; j < (low ? 3 : 6); j++) {
      const b = a + rand() * 0.016,
        d = j === 0 ? 0.8 + rand() * 4 : rand() * 46 + 3,
        dist = shore(mission, spot, b) + d
      const pine = rand() < (big ? 0.77 : 0.38 + 0.28 * sin(b * 14)) && j > 0
      const h = j === 0 ? 2.3 + rand() * 4 : (pine ? 11 : 8) * (1 + 0.36 * sin(b * 21)) * (0.62 + rand())
      tree(
        sin(b) * dist,
        rise(d, b) - (j === 0 ? h * 0.37 : 0.94),
        -cos(b) * dist,
        h,
        h * (pine ? 0.83 : 1.16),
        Math.floor(rand() * 4) + (pine ? 4 : 0),
        (0.55 + rand() * 0.65) * (j === 0 ? 0.96 : 0.81),
      )
    }
  }
  terrain.finish(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  forest.finish(
    windMaterial(
      new T.MeshBasicMaterial({
        vertexColors: true,
        map: atlas,
        alphaTest: 0.19,
        side: T.DoubleSide,
      }),
      0.003,
    ),
  )
  // Blades and seed heads are bent, tapered strips rather than screen-aligned sprites.
  const blades = batch(),
    pads = batch()
  function blade(x, z, h, y, a, bend, sag, w, col) {
    const steps = low ? 3 : 6
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        u = t * t * bend,
        v = y + h * t - sag * t * t
      const r = w * (0.36 + sin(t * PI) * 0.64) * (1 - t ** 5)
      const k = blades.point(
        x + sin(a) * u + cos(a) * r,
        v,
        z + cos(a) * u - sin(a) * r,
        col,
        0.19 + 0.89 * t,
      )
      blades.point(x + sin(a) * u - cos(a) * r, v, z + cos(a) * u + sin(a) * r, col, 0.22 + 1.25 * t)
      if (i) blades.face(k - 2, k - 1, k, k, k - 1, k + 1)
    }
  }
  function plant(x, z, h) {
    const a = rand() * 6.28,
      b = (rand() - 0.5) * 0.51 * h
    const c = C(
      [0x8e8f39, 0x768a35, 0x798034, 0xb39c50, 0x636b24, 0x59662b][Math.floor(rand() * 6)],
    ).multiplyScalar(scale)
    blade(x, z, h, -0.01, a, b, 0, 0.011, c)
    if (rand() < 0.38)
      blade(
        x + 0.84 * b * sin(a),
        z + 0.84 * b * cos(a),
        h * 0.16,
        h * 0.91,
        a,
        b * 0.28,
        0,
        0.018,
        C(0x865636).multiplyScalar(scale),
      )
    for (let i = 0; i < (low ? 3 : 5); i++)
      blade(
        x,
        z,
        h * 0.72,
        h * 0.104 * i,
        a + rand() * 6.28,
        (rand() * 0.32 + 0.19) * h,
        (rand() * 0.52 + 0.19) * h,
        0.012 + rand() * 0.017,
        c,
      )
  }
  function lily(x, z) {
    const h = 0.01 + rand() * 0.013,
      r = 0.055 + rand() * 0.126
    const c = C([0x66713a, 0x476037, 0x465934, 0x807646, 0x627846][Math.floor(rand() * 5)]).multiplyScalar(
      scale,
    )
    const k = pads.point(x, h, z, c, 0.45),
      a = rand() * 6.28
    for (let i = 0; i <= 20; i++) {
      const b = i * 0.29 + a
      pads.point(x + r * sin(b), h + 0.006 * sin(b * 4), z + r * cos(b), c, 0.86 + rand() * 0.32)
      if (i) pads.face(k, k + i, k + i + 1)
    }
  }
  const rock = own(tex('lichen_rock'))
  const stone = own(
    new T.MeshStandardMaterial({
      map: rock,
      bumpMap: rock,
      bumpScale: 0.018,
      roughness: 0.7,
      vertexColors: true,
    }),
  )
  const stones = batch()
  const smoothed = []
  const geo = new T.IcosahedronGeometry(1, low ? 1 : 4)
  function boulder(x, z, size) {
    const c = C(0xb7ad9c).multiplyScalar(0.73 + rand() * 0.47)
    const { position, uv } = geo.attributes,
      ang = rand() * 6.28,
      squash = 0.59 + rand() * 0.33
    for (let i = 0; i < position.count; i++) {
      const px = position.getX(i),
        py = position.getY(i),
        pz = position.getZ(i)
      const r = size * (1 + 0.082 * sin(px * 5 + py * 3) * cos(pz * 5) + 0.058 * sin(pz * 3 - py * 5))
      smoothed.push(px * cos(ang) + pz * sin(ang), py / squash, (pz * cos(ang) - px * sin(ang)) / 0.77)
      const y = (py - 0.31) * r * squash
      const k = stones.point(
        x + r * (px * cos(ang) + pz * sin(ang)),
        y,
        z + r * (pz * cos(ang) - px * sin(ang)) * 0.77,
        c,
        0.23 + 0.85 * min(1, max(0, y * 9)),
        uv.getX(i),
        uv.getY(i),
      )
      if (i % 3 === 2) stones.face(k - 2, k - 1, k)
    }
  }
  for (let i = 0; i < (low ? 752 : 2270); i++) {
    const x = (rand() - 0.5) * 21,
      z = -rand() * 18
    if (abs(x) < 1.36 || cover(mission, spot, x, z) < 0.28 + rand() * 0.48) continue
    if (spot === 1) {
      if (rand() < 0.16) boulder(x, z, 0.13 + rand() ** 3 * 0.65)
      else if (z > -4 && x < 0) plant(x, z, 0.36 + rand() * 0.58)
    } else if (spot === 2 && z < -3) lily(x, z)
    else plant(x, z, 0.39 + (rand() * 0.85 + 0.47) * cover(mission, spot, x, z) + 0.13 * sin(z * 3))
  }
  if (spot === 2) {
    for (let i = 0; i < 320; i++) {
      const side = i % 2 ? 1 : -1,
        z = -7 - rand() * 8,
        x = side * (4.08 + rand() * 2.5)
      if (cover(mission, spot, x, z) > 0.25) lily(x, z)
    }
  }
  for (let side of [-1, 1]) {
    for (let i = 0; i < (low ? 39 : 128); i++) {
      const x = side * (1.55 + rand() * 2.2),
        z = -rand() * 3.2
      if (i < 11) boulder(x, z, 0.17 + rand() * 0.35)
      if (spot !== 1 || side < 0) plant(x, z, 0.58 + rand() * 1.23)
    }
    for (let i = 0; i < 74; i++) lily(side * (1.55 + rand() * 2), -2 - rand() * 3)
  }
  geo.dispose()
  const stoneGeometry = stones.finish(stone).geometry
  const normals = stoneGeometry.attributes.normal
  for (let i = 0; i < normals.count; i++) {
    const f = vec()
      .fromArray(smoothed, i * 3)
      .normalize()
      .lerp(vec().fromBufferAttribute(normals, i), 0.3)
      .normalize()
    normals.setXYZ(i, f.x, f.y, f.z)
  }
  blades.finish(
    windMaterial(new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }), 0.024 * wind),
  )
  pads.finish(new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }))

  // Near-bank alder limbs grow out above the water. Each tip has a spray
  // of individual leaves. The casting lane remains clear in the centre.
  if (spot !== 1) {
    const limb = batch(),
      bark = C(0x3e392e).multiplyScalar(scale),
      side = spot === 2 ? 1 : -1
    const rng = seeded(554 + spot)
    function twig(x, y, z, dx, dy, dz, w, order) {
      const u = x + dx,
        v = y + dy,
        d = z + dz
      const k = limb.point(x, y - w, z, bark, 0.52)
      limb.point(x, y + w, z, bark)
      limb.point(u, v - w * 0.51, d, bark, 0.7)
      limb.point(u, v + w * 0.51, d, bark)
      limb.face(k, k + 1, k + 2, k + 1, k + 2, k + 3)
      if (order > 0) {
        for (let i = 0; i < 3; i++) {
          twig(
            u,
            v,
            d,
            dx * 0.66 + (rng() - 0.5) * 0.51,
            dy * 0.39 + (rng() - 0.55) * 0.76,
            dz * 0.49 + (rng() - 0.5) * 0.83,
            w * 0.55,
            order - 1,
          )
        }
      } else {
        const col = C(
          [0x3e5324, 0x596527, 0x737632, 0x414a24, 0x6a7524][Math.floor(rng() * 5)],
        ).multiplyScalar(scale)
        for (let i = 0; i < (low ? 7 : 13); i++) {
          const a = rng() * 6.28,
            r = 0.04 + rng() * 0.16,
            b = 0.016 + rng() * 0.031
          const du = sin(a) * r,
            dv = (rng() - 0.72) * 0.24,
            dd = cos(a) * r
          const l = limb.point(u, v, d, col, 0.32)
          limb.point(
            u + du * 0.58 - b * cos(a),
            v + dv * 0.58 + b * 0.38,
            d + dd * 0.58 + b * sin(a),
            col,
            1.04,
          )
          limb.point(
            u + du * 0.58 + b * cos(a),
            v + dv * 0.58 - b * 0.38,
            d + dd * 0.58 - b * sin(a),
            col,
            0.62,
          )
          limb.point(u + du, v + dv, d + dd, col, 0.73)
          limb.face(l, l + 1, l + 3, l, l + 2, l + 3)
        }
      }
    }
    twig(side * 5.2, 3.54, -4.6, -side * 0.98, -0.21, 0.06, 0.073, 4)
    twig(side * 4.85, 3.26, -4.65, -side * 0.81, -0.13, -0.42, 0.053, 4)
    limb.finish(
      windMaterial(new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }), 0.004 * wind),
    )
  }
  // Static bank and sky reflection, refreshed for camera travel, in linear colour.
  const target = own(new T.WebGLRenderTarget(low ? 768 : 1536, low ? 384 : 768))
  const mirror = new T.PerspectiveCamera(76, 2, 0.05, 580)
  const reflection = new T.Matrix4(),
    reflectedScene = new T.Scene()
  reflectedScene.fog = scene.fog
  const waves = own(waveTexture(T, rand)),
    bed = tex('river_small_rocks')
  const splash = vec(0, 0, 9),
    clue = vec(0, 0, 9)
  const surface = new T.PlaneGeometry(460, 340, low ? 64 : 178, low ? 60 : 135)
  surface.rotateX(-PI * 0.5)
  const position = surface.attributes.position,
    waterData = []
  for (let i = 0; i < position.count; i++) {
    const u = position.getX(i) / 230,
      v = 0.5 - position.getZ(i) / 340
    const x = 230 * u * abs(u),
      z = -340 * v * v
    position.setXYZ(i, x, 0, z)
    waterData.push(depth(mission, spot, x, z), cover(mission, spot, x, z))
  }
  surface.setAttribute('bottom', new T.Float32BufferAttribute(waterData, 2))
  const water = add(
    surface,
    new T.ShaderMaterial({
      uniforms: {
        waves: { value: waves },
        bed: { value: bed },
        mirrorMap: { value: target.texture },
        mirrorMatrix: { value: reflection },
        seconds: clock,
        breeze: { value: wind },
        sun: { value: sunDir },
        light: { value: scale },
        splash: { value: splash },
        clue: { value: clue },
        clarity: { value: big ? 1.86 : 1.04 },
        deep: { value: C(big ? 0x3e4943 : 0x23413e).multiplyScalar(scale) },
      },
      vertexShader: `
      attribute vec2 bottom;
      varying vec2 floorData;varying vec3 p;
      void main(){
        p=position;floorData=bottom;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      uniform sampler2D waves,bed,mirrorMap;
      uniform float seconds,breeze,light,clarity;
      uniform vec3 deep,sun,splash,clue;
      uniform mat4 mirrorMatrix;
      varying vec3 p;varying vec2 floorData;
      float impulse(vec3 event, inout vec2 slope){
        if(event.z>2.5)return 0.;
        vec2 delta=p.xz-event.xy;
        float len=length(delta);
        float age=event.z;
        float phase=len-1.42*age+.016*sin(delta.x*12.+delta.y*8.);
        float intensity=exp(-phase*phase*6.)*max(0.,1.-age*.34);
        slope+=delta/max(.01,len)*cos(phase*28.)*intensity*.165;
        return intensity*smoothstep(.45,1.,sin(phase*28.));
      }
      void main(){
        vec3 view=normalize(cameraPosition-p);
        vec2 uv=p.xz;
        float t=seconds*(.31+breeze);
        vec2 slope=texture2D(waves,uv*vec2(.064,.112)+t*vec2(.006,-.013)).xy-.5;
        slope+=(texture2D(waves,uv*vec2(.121,.191)+t*vec2(-.008,-.018)).zw-.5)*.63;
        slope+=(texture2D(waves,uv.yx*vec2(.41,.19)+t*vec2(.049,.031)).xy-.5)*.38;
        slope+=(texture2D(waves,uv*vec2(.64,1.31)-t*vec2(.055,.105)).zw-.5)*.2;
        slope*=vec2(.095,.145)*(.25+.75*breeze);
        float crest=impulse(splash,slope);
        crest+=.75*impulse(clue,slope);
        vec3 n=normalize(vec3(slope.x,1.,slope.y));
        vec3 r=reflect(-view,n);
        vec4 proj=mirrorMatrix*vec4(p,1.);
        vec2 sampleUV=proj.xy/proj.w*.5+.5+vec2(slope.x*.125,slope.y*.71);
        vec3 reflected=texture2D(mirrorMap,sampleUV).rgb;
        float facing=max(.0,dot(n,view));
        float fresnel=.043+.89*pow(1.-facing,4.);
        float d=floorData.x;
        vec2 refraction=uv*.58+refract(-view,n,.751).xz*d*.7+slope*.48;
        vec3 bottom=texture2D(bed,refraction).rgb*vec3(.53,.71,.44)*light;
        float shade=texture2D(waves,uv*.012).x;
        vec3 water=mix(bottom,deep*(.65+.55*shade),1.-exp(-d*clarity*2.7));
        vec3 col=mix(water,reflected,fresnel);
        float glitter=pow(max(0.,dot(r,sun)),1100.);
        col+=vec3(1.,.83,.57)*glitter*light*.8;
        col*=1.-.57*floorData.y;
        if(clue.z<1.6){
          vec2 offset=uv-clue.xy-vec2(clue.z*.78,-clue.z*.4);
          offset=vec2(dot(offset,vec2(.89,-.45)),dot(offset,vec2(.45,.89)));
          col*=1.-.35*exp(-dot(offset*offset,vec2(12.,97.)))*sin(clue.z*1.9635);
        }
        col+=crest*vec3(.25,.33,.36);
        gl_FragColor=vec4(col,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }),
    scene,
  )
  const spray = new T.InstancedMesh(
    own(new T.SphereGeometry(0.014, 6, 5)),
    own(
      new T.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.81,
      }),
    ),
    39,
  )
  const dummy = new T.Object3D()
  spray.frustumCulled = false
  scene.add(spray)
  let lastYaw = 10
  function update(state) {
    clock.value = state.time * (settings.reduced ? 0.17 : 1)
    const direction = camera.getWorldDirection(vec())
    const yaw = atan2(direction.x, -direction.z)
    if (dirty || abs(yaw - lastYaw) > 0.21) {
      dirty = false
      lastYaw = yaw
      mirror.position.copy(camera.position)
      mirror.position.y *= -1
      mirror.lookAt(mirror.position.clone().add(vec(sin(yaw), 0.36, -cos(yaw))))
      mirror.updateMatrixWorld()
      reflection.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
      const previous = renderer.getRenderTarget()
      reflectedScene.add(world)
      renderer.setRenderTarget(target)
      renderer.render(reflectedScene, mirror)
      renderer.setRenderTarget(previous)
      scene.add(world)
    }
    for (const [event, v] of [
      [state.splash, splash],
      [state.clue, clue],
    ])
      event ? v.set(event.x, event.z, event.age) : v.set(0, 0, 10)
    spray.visible = splash.z < 0.68
    if (spray.visible) {
      const t = splash.z
      for (let i = 0; i < spray.count; i++) {
        const a = i * 2.4,
          r = t * (0.22 + (i % 7) * 0.19),
          h = t * (1.6 + (i % 9) * 0.19 - 4.9 * t)
        dummy.position.set(splash.x + r * cos(a), h, splash.y + r * sin(a))
        dummy.scale.set(1, 1.4 + abs(1 - t * 5), 1)
        dummy.updateMatrix()
        spray.setMatrixAt(i, dummy.matrix)
      }
      spray.instanceMatrix.needsUpdate = true
    }
  }
  return {
    update,
    dispose() {
      scene.remove(world, water, spray)
      scene.fog = null
      spray.dispose()
      clean.forEach((v) => v.dispose())
    },
  }
}
export function lakeURL(name,ext){return import.meta.env.BASE_URL + 'lake/' + name + '.' + ext}
