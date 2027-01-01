import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { lakeURL } from './lake.js'
import { makeFish, tackle } from './expedition-models.js'
const { sin, cos, min, max, PI, abs } = Math,
  tau = 2 * PI
const clamp = (x) => max(0, min(1, x))
const shaderEnd = `
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`
const skyGLSL = `
uniform sampler2D sky;
uniform float angle;
vec3 clouds(vec3 ray){
  vec2 uv=vec2(atan(ray.x,-ray.z)/6.283185+angle,asin(max(.001,ray.y))*.63662);
  return texture2D(sky,uv).rgb;
}`

// The boat and the bore are the local origins. Only the sky, surface and flotsam
// travel, avoiding precision loss on long crossings.
export function createWorld(T, renderer, scene, camera, initial, prefs) {
  const ice = initial.mode === 'ice',
    low = prefs.quality === 'low',
    reduced = prefs.reduced
  let seed = 7112 + initial.spot * 73
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const resources = new Set()
  const own = (x) => (resources.add(x), x)
  const v = (...p) => new T.Vector3(...p)
  function add(p, o, x = 0, y = 0, z = 0) {
    p.add(o)
    o.position.set(x, y, z)
    return o
  }
  const group = (p, ...a) => add(p, new T.Group(), ...a)
  const mesh = (p, g, m, ...a) => add(p, new T.Mesh(own(g), own(m)), ...a)
  const mat = (color, opts = {}) => own(new T.MeshPhongMaterial({ color, ...opts }))
  const box = (p, m, x, y, z, w, h, d) => mesh(p, new T.BoxGeometry(w, h, d), m, x, y, z)
  function ball(p, m, x, y, z, w, h = w, d = w) {
    let o = mesh(p, new T.SphereGeometry(1, 14, 9), m, x, y, z)
    o.scale.set(w, h, d)
    return o
  }
  function beam(p, m, a, b, r, end = r, n = 12) {
    const d = b.clone().sub(a),
      o = mesh(p, new T.CylinderGeometry(end, r, d.length(), n), m)
    o.position.lerpVectors(a, b, 0.5)
    o.quaternion.setFromUnitVectors(v(0, 1, 0), d.normalize())
    return o
  }
  function cord(p, m, points, r, n = 24) {
    return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(points), n, r, 7), m)
  }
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
      mesh(p, mergeGeometries(gs), m)
      for (const g of gs) {
        resources.delete(g)
        g.dispose()
      }
    }
  }
  function paint(w, h, draw) {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    draw(c.getContext('2d'), w, h)
    let t = own(new T.CanvasTexture(c))
    t.colorSpace = T.SRGBColorSpace
    t.wrapS = t.wrapT = T.RepeatWrapping
    return t
  }
  function tex(name) {
    let t = own(new T.TextureLoader().load(lakeURL(name, 'jpg')))
    t.colorSpace = T.SRGBColorSpace
    t.wrapS = t.wrapT = T.RepeatWrapping
    return t
  }
  const steel = mat(0xbbcfda, { specular: 0xffffff, shininess: 85 }),
    black = mat(0x152430),
    gold = mat(0xe49d37, { specular: 0xffe399 }),
    white = mat(0xf1eddc)
  const api = {
    T,
    v,
    rand,
    paint,
    own,
    add,
    group,
    mesh,
    mat,
    box,
    ball,
    beam,
    cord,
    batch,
    steel,
    black,
    gold,
    white,
  }
  const world = group(scene),
    top = group(world),
    below = group(world)
  const light = add(
    world,
    new T.DirectionalLight(ice ? 0xffdba8 : 0xfff0d7, ice ? 1.32 : 1.9),
    -6,
    ice ? 3 : 8,
    -6,
  )
  const fill = add(world, new T.HemisphereLight(ice ? 0xe2edff : 0xf0faff, ice ? 0xceddec : 0x9caab1, 1.93))
  const sky = tex(ice ? 'kloppenheim_06_puresky' : 'kloofendal_38d_partly_cloudy_puresky')
  sky.wrapT = T.ClampToEdgeWrapping
  const noise = own(
    new T.DataTexture(
      Uint8Array.from({ length: 256 * 256 * 4 }, () => 256 * rand()),
      256,
      256,
    ),
  )
  noise.wrapS = noise.wrapT = T.RepeatWrapping
  noise.generateMipmaps = true
  noise.minFilter = T.LinearMipMapLinearFilter
  noise.magFilter = T.LinearFilter
  noise.needsUpdate = true
  const u = {
    sky: { value: sky },
    angle: { value: ice ? 0.65 : 0.64 },
    noiseTex: { value: noise },
    clock: { value: 0 },
    travel: { value: 0 },
    power: { value: 0 },
    hole: { value: 0 },
    winter: { value: ice ? 1 : 0 },
    depth: { value: 0 },
  }
  api.u = u
  api.low = low
  api.tex = tex
  function dome(parent, fragment) {
    const d = mesh(
      parent,
      new T.SphereGeometry(440, 48, 20),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: u,
        vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
        fragmentShader: 'varying vec3 dir;' + fragment + shaderEnd,
      }),
    )
    d.renderOrder = -5
  }
  dome(
    top,
    skyGLSL +
      `uniform float winter;void main(){vec3 c=clouds(normalize(dir));gl_FragColor=vec4(c*mix(vec3(.86,1.,1.16),vec3(1.,.98,1.09),winter),1.);`,
  )
  dome(
    below,
    `
    uniform float winter,clock,depth;
    uniform sampler2D noiseTex;
    void main(){
      vec3 d=normalize(dir);
      float sun=pow(max(0.,dot(d,normalize(vec3(-.25,.78,-1.)))),5.);
      vec2 uv=vec2(d.x/(d.y+1.6),.007*clock);
      float rays=texture2D(noiseTex,uv*.19).x*.6+texture2D(noiseTex,uv*.53).y*.4;
      vec3 col=mix(vec3(.003,.051,.14),vec3(.014,.073,.079),winter)
        +(.17+sun*(.35+rays))*exp(-depth*.09)*mix(vec3(.04,.54,.73),vec3(.17,.48,.46),winter);
      col*=max(.15,.83+d.y*1.25);
      gl_FragColor=vec4(col,1.);
    `,
  )
  const surface = ice ? winterLake(api, top, initial) : offshore(api, top)
  const rod = tackle(api, top, ice, initial.lure)
  const sub = underwater(api, below, initial)
  const models = {}
  const air = new T.FogExp2(ice ? 0xf9e4d3 : 0xbadcf1, ice ? 0.006 : 0.003)
  const fog = new T.FogExp2(ice ? 0x336467 : 0x086090, ice ? 0.36 : 0.2)
  let travel = 0,
    power = initial.moving ? 1 : 0,
    turn = initial.heading || 0
  function update(s, dt) {
    const { phase, time: t } = s,
      drill = phase === 'drill',
      landing = phase === 'landing',
      release = phase === 'release',
      landed = phase === 'landed'
    const close = landing || release || landed,
      submerged = close || (ice && !drill && phase !== 'ready')
    top.visible = !submerged
    below.visible = submerged
    scene.fog = submerged ? fog : air
    light.intensity = submerged ? 1.4 : ice ? 1.32 : 1.9
    fill.intensity = submerged ? 2.45 : 1.93
    const motion = reduced ? 0 : 1
    u.clock.value = t
    u.depth.value = close ? 0.4 : s.depth || 0
    power += (+!!s.moving - power) * min(1, dt * 1.55)
    travel += dt * (0.11 + power * (reduced ? 0.75 : 3.85))
    u.travel.value = travel
    u.power.value = power
    const diff = (s.heading || 0) - turn
    turn += Math.atan2(sin(diff), cos(diff)) * min(1, dt * 1.4)
    if (!ice) u.angle.value = 0.64 + turn / tau
    camera.position.set(0, ice ? 0.758 : 2.08 + 0.042 * sin(t * 1.65) * motion, 0)
    camera.rotation.set(
      ice ? -0.266 : -0.205 + 0.012 * sin(t * 1.65) * motion,
      0,
      ice ? 0 : 0.013 * sin(t * 1.16) * motion,
    )
    let fish = null
    for (const m of Object.values(models)) m.visible = false
    if (s.fish && (close || phase === 'fight' || (ice && phase === 'bite'))) {
      fish = models[s.fish.id] ??= makeFish(api, world, s.fish.id)
      fish.visible = true
      fish.userData.tick(
        t,
        landed ? 0.22 : release ? 1.15 : 0.66 + 0.25 * (s.tension || 0),
        phase === 'fight' && !!s.tailwalk,
      )
    }
    if (submerged) {
      camera.position.set(0, 0, 0)
      camera.rotation.set(0, 0, 0)
      sub(s, camera, fish, close)
    } else {
      const target = surface(s, fish, travel)
      rod(s, camera, target, dt)
    }
  }
  return {
    update,
    dispose() {
      scene.remove(world)
      scene.fog = null
      for (const x of resources) x.dispose()
      resources.clear()
    },
  }
}

function offshore(
  {
    T,
    group,
    v,
    mesh,
    mat,
    box,
    ball,
    beam,
    batch,
    steel,
    black,
    white,
    gold,
    u,
    rand,
    low,
    paint,
    own,
    add,
  },
  top,
) {
  // Non-linear sampling concentrates the crests and troughs near the angler.
  const ocean = new T.PlaneGeometry(2, 2, low ? 84 : 168, low ? 74 : 138)
  const pos = ocean.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = (pos.getY(i) + 1) * 0.5
    pos.setXYZ(i, x * (12 + 370 * x ** 4), 0, 1 - z * (22 + 350 * z ** 6))
  }
  mesh(
    top,
    ocean,
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: u,
      vertexShader: `
    varying vec3 p,n;
    uniform float clock,travel;
    void wave(vec2 d,float a,float k,float speed){
      float phase=dot(d,vec2(p.x,p.z+travel))*k+clock*speed;
      p.y+=a*sin(phase);
      n.xz-=d*(a*k*cos(phase));
    }
    void main(){
      p=position;n=vec3(0.,1.,0.);
      wave(vec2(.6,.8),.135,.91,1.58);
      wave(vec2(-.8,.6),.065,1.83,-2.14);
      wave(vec2(.2,.98),.047,2.77,2.83);
      wave(vec2(.93,.37),.023,4.87,3.54);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
      fragmentShader:
        skyGLSL +
        `
    varying vec3 p,n;
    uniform sampler2D noiseTex;
    uniform float clock,travel,power;
    void main(){
      vec2 uv=vec2(p.x,p.z+travel);
      vec4 a=texture2D(noiseTex,uv*.012+clock*.003);
      vec4 b=texture2D(noiseTex,uv*.035-clock*.006);
      vec4 c=texture2D(noiseTex,uv*.108+vec2(.013,-.009)*clock);
      vec3 N=normalize(n+vec3((a.r+b.g+c.b-1.5)*.24,0.,(a.g+b.b+c.r-1.5)*.26));
      vec3 V=normalize(cameraPosition-p);
      vec3 R=reflect(-V,N);
      float fresnel=.035+.69*pow(1.-clamp(dot(N,V),0.,1.),4.);
      vec3 albedo=mix(vec3(.002,.047,.125),vec3(.001,.268,.35),clamp(.24+p.y-N.z*.61,0.,1.));
      vec3 col=mix(albedo,clouds(vec3(R.x,abs(R.y),R.z)),fresnel);
      float sun=max(0.,dot(R,normalize(vec3(-.6,.59,-1.))));
      col+=vec3(1.,.98,.9)*(pow(sun,420.)*4.+pow(sun,38.)*.08);
      float d=max(0.,-p.z-1.7);
      float wing=abs(p.x)+.62*(a.b-.5)+.2*b.x;
      float wake=1.-smoothstep(.15,1.3+.06*d,abs(wing-1.38-d*.225));
      wake+=.79*(1.-smoothstep(.25,1.95+.12*d,wing));
      float foam=power*min(1.,wake)*exp(-d*.047);
      col=mix(col,vec3(.08,.58,.67),foam*.82);
      col=mix(col,vec3(.91,.995,1.),smoothstep(1.48,1.87,foam+.45*a.w+.51*b.w+.61*c.w)*power);
      col=mix(col,vec3(.51,.68,.8),smoothstep(44.,380.,-p.z)*.62);
      gl_FragColor=vec4(col,1.);
    ` +
        shaderEnd,
    }),
  )
  const grain = paint(1024, 256, (c) => {
    c.fillStyle = '#bc8b63'
    c.fillRect(0, 0, 1024, 256)
    for (let i = 0; i < 4200; i++) {
      const x = rand() * 1024,
        y = rand() * 256
      c.fillStyle = rand() < 0.5 ? '#512f151f' : '#ebc2772e'
      c.fillRect(x, y, rand() * 153 + 4, rand() * 1.8)
    }
  })
  const boat = group(top),
    teak = mat(0xffffff, { map: grain }),
    trim = mat(0x653f2b)
  box(boat, white, 0, 0.79, -1.68, 4.4, 0.7, 0.27)
  box(boat, black, 0, 1.07, -1.65, 4.4, 0.04, 0.32)
  box(boat, teak, 0, 1.13, -1.65, 4.4, 0.088, 0.36)
  for (let i = 0; i < 4; i++) box(boat, trim, 0, 1.175, -1.8 + i * 0.091, 4.4, 0.002, 0.006)
  for (let i = -1; i <= 1; i++) {
    box(boat, black, i * 1.35, 0.86, -1.53, 1.29, 0.34, 0.031)
    box(boat, white, i * 1.35, 0.86, -1.5, 1.27, 0.32, 0.052)
    box(boat, steel, i * 1.35, 0.94, -1.468, 0.12, 0.038, 0.015)
  }
  for (const sign of [-1, 1]) {
    box(boat, white, sign * 2.08, 0.85, -0.56, 0.3, 0.62, 2)
    box(boat, teak, sign * 2.08, 1.13, -0.56, 0.32, 0.088, 1.81)
    for (const x of [0.58, 1.26, 1.72]) {
      beam(boat, steel, v(sign * x, 1.17, -1.65), v(sign * x, 1.187, -1.65), 0.075)
      beam(boat, black, v(sign * x, 1.187, -1.65), v(sign * x, 1.19, -1.65), 0.045)
    }
    const a = v(sign * 1.26, 1.17, -1.65),
      b = v(sign * 2.66, 3.7, -3.25)
    const at = (t) => a.clone().lerp(b, t)
    beam(boat, black, a, b, 0.023, 0.004)
    beam(boat, steel, a, at(0.087), 0.038)
    beam(boat, gold, at(0.129), at(0.16), 0.075)
    beam(boat, black, at(0.121), at(0.129), 0.068)
    beam(boat, steel, at(0.16), at(0.166), 0.062)
    for (let j = 0; j < 4; j++) beam(boat, steel, at(0.13 + j * 0.006), at(0.132 + j * 0.006), 0.076)
    for (let i = 1; i <= 8; i++) beam(boat, gold, at(i * 0.116), at(i * 0.116 + 0.009), 0.021 - i * 0.00175)
    for (const dx of [-0.062, 0.062])
      beam(boat, steel, v(sign * 0.91 + dx, 1.17, -1.65), v(sign * 0.91 + dx, 1.24, -1.65), 0.018)
    beam(boat, steel, v(sign * 0.91 - 0.17, 1.24, -1.65), v(sign * 0.91 + 0.17, 1.24, -1.65), 0.02)
  }
  batch(boat)
  const birds = Array.from({ length: 7 }, () => {
    const bird = group(top)
    for (const side of [-1, 1]) {
      const wing = group(bird)
      beam(wing, black, v(), v(side * 0.5, 0.23, 0), 0.052, 0.036, 4)
      beam(wing, black, v(side * 0.5, 0.23, 0), v(side * 1, 0.09, 0.16), 0.039, 0.001, 4)
    }
    return bird
  })
  const weeds = [],
    algae = [mat(0x796028), mat(0xb18036), mat(0x71632a)]
  for (let j = 0; j < 12; j++) {
    const patch = group(top)
    for (let i = 0; i < 21; i++)
      ball(patch, algae[i % 3], rand() * 1.8, rand() * 0.05, rand() * 0.64, 0.21, 0.057, 0.14)
    batch(patch)
    weeds.push(patch)
  }
  // A burst of droplets trails a hooked fish coming out of the water.
  const spray = own(new T.BufferGeometry())
  const drops = Array.from({ length: low ? 52 : 112 }, () => [rand() * tau, rand(), rand()])
  spray.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(drops.length * 3), 3))
  const mist = add(
    top,
    new T.Points(
      spray,
      own(new T.PointsMaterial({ color: 0xffffff, size: 0.033, transparent: true, opacity: 0.76 })),
    ),
  )
  mist.frustumCulled = false
  const ring = mesh(
    top,
    new T.RingGeometry(0.9, 1, 44),
    new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, side: T.DoubleSide }),
  )
  ring.rotation.x = -PI / 2
  return (s, fish, travel) => {
    const t = s.time
    birds.forEach((b, i) => {
      const a = i * 0.68 + t * 0.17
      b.position.set(13 + 9 * cos(a) + i, 4 + sin(a) + (i % 3), -35 + i * 1.24 + sin(a) * 6)
      b.rotation.y = -a
      b.rotation.z = 0.2 * sin(a)
      b.children.forEach((w, k) => (w.rotation.z = (k ? 1 : -1) * 0.34 * sin(6 * t + i)))
    })
    weeds.forEach((p, i) => {
      p.visible = s.spot === 0
      const x = -5 - 0.31 * i + cos(i),
        z = -((travel + i * 2.5) % 31) - 2
      p.position.set(x, 0.12 * sin((0.6 * x + 0.8 * (z + travel)) * 0.91 + t * 1.58), z)
    })
    const marlin = fish && s.fish.id === 'marlin'
    const d = marlin
      ? 7.3 + min(5, s.dist * 0.094)
      : fish
        ? min(15, 3.4 + s.dist * 0.26)
        : max(4, s.dist || 6)
    const target = v(sin(s.bearing || 0) * d * 0.65, 0.01, -d)
    let sprayX = target.x
    if (fish) {
      const size = s.fish.length * 0.01
      if (marlin) {
        const leap = clamp(s.jump || 0),
          seconds = s.runAge || 0
        const reach = min(1, leap * 2)
        const pitch = s.tailwalk
          ? -reach * (1.17 + 0.115 * sin(seconds * 13))
          : -0.11 - reach * 1.04 * cos(PI * min(1, seconds / 1.4))
        const lift = s.tailwalk ? 0.445 * abs(sin(pitch)) + 0.041 * sin(seconds * 13) : 0.62 * leap
        fish.scale.setScalar(size)
        fish.position.copy(target)
        // Keep the fish to the open side of the rod. The tail drives a spray
        // trail while the bill pitches down for re-entry.
        fish.position.x += d * (0.225 - 0.054 * min(3.6, seconds))
        fish.position.y = size * (lift - 0.17 * (1 - reach))
        fish.rotation.set(0.16 * sin(t * 4), 0.15 * sin(t * 3), pitch)
        target.copy(fish.localToWorld(v(-0.261, -0.008, 0.021)))
        sprayX = fish.localToWorld(v(s.tailwalk ? 0.437 : 0.35 * reach, 0, 0)).x
      } else {
        fish.scale.setScalar(size * min(2.2, 1 + d * 0.085))
        fish.position.copy(target)
        fish.position.y = -0.24 + (s.jump || 0) * 1.65
        fish.rotation.set(0.16 * sin(t * 4), 0.18 * sin(t * 3), -0.2 - 0.45 * (s.jump || 0))
        target.copy(fish.localToWorld(v(-0.47, 0, 0)))
        sprayX = target.x
      }
    }
    ring.visible = mist.visible = !!fish || s.phase === 'bite'
    if (ring.visible) {
      mist.position.set(sprayX, 0.1, -d)
      mist.material.size = marlin ? 0.064 : 0.033
      mist.scale.setScalar(marlin ? 1.38 : 1)
      const amp = s.jump || 0
      drops.forEach(([a, speed, offset], i) => {
        const k = (t * (1.55 + speed) + offset) % 1
        spray.attributes.position.setXYZ(
          i,
          cos(a) * k * speed * 1.3,
          k * (1 - k) * (1.5 + 3.5 * amp) * speed,
          sin(a) * k * speed,
        )
      })
      spray.attributes.position.needsUpdate = true
    }
    ring.position.set(sprayX, 0.16, -d)
    ring.scale.setScalar(0.32 + ((t * 1.7) % 1))
    ring.material.opacity = 1 - ((t * 1.7) % 1)
    return target
  }
}

function winterLake(
  { T, own, group, v, mesh, mat, box, ball, beam, cord, batch, steel, black, white, gold, u, rand, paint },
  top,
  initial,
) {
  const z = -1.52
  const floor = new T.PlaneGeometry(460, 460)
  floor.rotateX(-PI / 2)
  mesh(
    top,
    floor,
    new T.ShaderMaterial({
      uniforms: u,
      vertexShader: `
    varying vec3 p;
    void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,
      fragmentShader:
        skyGLSL +
        `
    varying vec3 p;
    uniform sampler2D noiseTex;
    uniform float hole;
    void main(){
      vec2 uv=p.xz;
      vec3 a=texture2D(noiseTex,uv*vec2(.004,.012)).rgb;
      vec3 b=texture2D(noiseTex,uv*vec2(.043,.079)).rgb;
      vec3 c=texture2D(noiseTex,uv*.37).rgb;
      float r=length(uv+vec2(0.,1.52));
      vec3 d=normalize(p-cameraPosition);
      vec3 R=reflect(d,normalize(vec3((b.r+c.r-1.)*.065,1.,(b.b+c.g-1.)*.065)));
      float s=smoothstep(.75,1.45,a.r+b.g*.57+c.r*.38+.54*smoothstep(.43,2.,r));
      vec3 col=mix(vec3(.24,.4,.52)+clouds(R)*.48,vec3(.83,.88,.95),s);
      col*=.84+.16*a.g+.15*(c.g-.5)+.095*(b.r-.5);
      col*=1.-hole*.32*(1.-smoothstep(.17,.48,r+.09*(b.b-.5)));
      if(r<.184*hole) discard;
      gl_FragColor=vec4(mix(col,vec3(.92,.85,.77),smoothstep(15.,190.,-p.z)*.6),1.);
    ` +
        shaderEnd,
    }),
  )
  const tree = paint(256, 512, (c) => {
    c.fillStyle = '#29393b'
    c.fillRect(124, 4, 9, 508)
    for (let j = 0; j < 320; j++) {
      let y = 475 - (455 * j) / 320,
        side = j % 2 ? 1 : -1,
        w = side * (8 + y * 0.22) * (0.36 + 0.64 * rand())
      for (let k = 0; k < 52; k++) {
        const t = rand(),
          x = 128 + w * t,
          h = y + (0.5 * t + 0.14 * rand()) * abs(w)
        c.fillStyle = rand() > 0.5 ? '#19303b' : '#354d51'
        c.fillRect(x, h, 4, 6 + rand() * 12)
        if (rand() > 0.26) {
          c.fillStyle = rand() > 0.43 ? '#bccfda' : '#ebf3fa'
          c.fillRect(x, h - 2, 5, 6)
        }
      }
    }
  })
  tree.wrapS = tree.wrapT = T.ClampToEdgeWrapping
  const forest = group(top),
    pine = mat(0xc0cfdd, { map: tree, alphaTest: 0.37, side: T.DoubleSide })
  for (let i = 0; i < 650; i++) {
    let x = rand() * 280 - 140,
      h = 4 + rand() * 11
    const y = 2 + 2 * sin(x * 0.053 + initial.spot) + rand() * 3
    mesh(forest, new T.PlaneGeometry(h * 0.51, h), pine, x, h / 2 + y - 1, -96 - rand() * 55).rotation.z =
      rand() * 0.09 - 0.045
  }
  const snow = mat(0xd3e0ee)
  for (let i = -12; i <= 12; i++)
    ball(forest, snow, i * 11, -2, -98, 19, 4.7 + 2 * sin(i * 0.58 + initial.spot), 10)
  const hut = mat(0x883428),
    trim = mat(0x4f2521)
  for (let i = 0; i < 2; i++) {
    const x = (i ? 49 : -28) + initial.spot * 6
    box(forest, hut, x, 2, -59, 5, 4, 4)
    box(forest, black, x, 2, -56.9, 0.8, 2.4, 0.15)
    box(forest, trim, x + 1.5, 4.6, -59, 0.46, 1.44, 0.52)
    for (let j = 0; j < 7; j++) box(forest, trim, x, 0.51 * j + 0.2, -56.99, 5, 0.05, 0.06)
    ball(forest, snow, x, 0, -56, 6, 0.83, 2)
    for (const side of [-1, 1]) {
      box(forest, white, x + side * 1.35, 4, -59, 3.3, 0.36, 5).rotation.z = -side * 0.39
      box(forest, gold, x + side * 1.35, 3, -56.96, 0.79, 0.77, 0.1)
    }
  }
  batch(forest)
  const bore = group(top, 0, 0, z),
    chips = group(bore),
    auger = group(top, 0, 0, z),
    red = mat(0xe6471b)
  mesh(
    bore,
    new T.CylinderGeometry(0.184, 0.174, 0.14, 60, 1, true),
    mat(0x6694a7, { side: T.DoubleSide }),
    0,
    -0.07,
    0,
  )
  const pool = mesh(bore, new T.CircleGeometry(0.18, 64), mat(0x092e39, { specular: 0x9ae1ed }), 0, -0.041, 0)
  pool.rotation.x = -PI / 2
  for (let i = 0; i < 165; i++) {
    const a = rand() * tau,
      r = 0.191 + 0.21 * rand() ** 2
    mesh(
      chips,
      new T.IcosahedronGeometry(0.012 + rand() * 0.032),
      i % 4 ? snow : white,
      cos(a) * r,
      0.006,
      sin(a) * r,
    ).scale.y = 0.25 + rand() * 0.46
  }
  batch(chips)
  beam(auger, red, v(), v(0, 1.26, 0), 0.026)
  cord(
    auger,
    steel,
    [v(0, 1.21, 0), v(0, 1.27, 0), v(0.23, 1.31, 0), v(0.23, 1.57, 0), v(0, 1.63, 0), v(0, 1.72, 0)],
    0.016,
  )
  beam(auger, black, v(0.23, 1.34, 0), v(0.23, 1.54, 0), 0.033)
  ball(auger, black, 0, 1.73, 0, 0.066, 0.041, 0.066)
  const vertices = [],
    indices = []
  for (let i = 0; i <= 152; i++) {
    let a = (tau * i) / 38,
      k = 2 * i
    vertices.push(0, (0.18 * i) / 38, 0, 0.164 * cos(a), (0.18 * i) / 38, 0.164 * sin(a))
    if (i) indices.push(k - 2, k - 1, k, k, k - 1, k + 1)
  }
  const helix = new T.BufferGeometry()
  helix.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  helix.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((vertices.length * 2) / 3), 2))
  helix.setIndex(indices)
  helix.computeVertexNormals()
  red.side = T.DoubleSide
  mesh(auger, helix, red)
  beam(auger, steel, v(-0.164, 0, 0), v(0.164, 0, 0), 0.022)
  batch(auger)
  const flakes = new T.BufferGeometry()
  flakes.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 2500 * 3 }, () => rand() * 17 - 8.5),
      3,
    ),
  )
  const points = new T.Points(
    flakes,
    new T.PointsMaterial({ color: 0xffffff, size: 0.019, transparent: true, opacity: 0.78 }),
  )
  own(flakes)
  own(points.material)
  top.add(points)
  const height = flakes.attributes.position,
    first = new Float32Array(height.array)
  // Flakes of ice rise with the auger and settle around the rim.
  const shards = new T.BufferGeometry()
  shards.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(150), 3))
  const shavings = new T.Points(own(shards), own(new T.PointsMaterial({ size: 0.015, color: 0xe9fafa })))
  bore.add(shavings)
  return (s) => {
    const d = s.drill ?? 1
    points.position.set(sin(s.time * 0.4), 0, -7)
    for (let j = 0; j < height.count; j++)
      height.setY(j, ((((first[j * 3 + 1] + 8.5 - s.time * 0.71) % 17) + 17) % 17) - 8.5)
    height.needsUpdate = true
    u.hole.value = min(1, d * 3)
    shavings.visible = d > 0.05 && d < 0.8
    if (shavings.visible) {
      for (let i = 0; i < 50; i++) {
        const k = (i * 0.417 + d * 8) % 1,
          a = i * 6.71,
          r = 0.152 + k * 0.24
        shards.attributes.position.setXYZ(i, sin(a) * r, k * (1 - k) * (0.25 + 0.16 * cos(a)), cos(a) * r)
      }
      shards.attributes.position.needsUpdate = true
    }
    bore.scale.setScalar(max(0.001, u.hole.value))
    auger.visible = d < 1
    auger.rotation.y = d * 36
    auger.position.y = -0.48 * d + max(0, d - 0.78) * 10
    return v(0, -0.05, z)
  }
}

function underwater(
  { T, group, v, mesh, mat, box, ball, beam, cord, batch, steel, black, gold, u, rand, tex, own, add },
  below,
  initial,
) {
  const ice = initial.mode === 'ice',
    bed = group(below),
    ceiling = group(below)
  const particles = own(new T.BufferGeometry())
  particles.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Array.from({ length: 4500 }, () => rand() * 5 - 2.5),
      3,
    ),
  )
  const dust = add(
    below,
    new T.Points(
      particles,
      own(new T.PointsMaterial({ color: 0xc2ffe8, size: 0.005, transparent: true, opacity: 0.38 })),
    ),
  )
  if (ice) {
    const gravel = tex('river_small_rocks')
    gravel.repeat.set(5, 5)
    mesh(bed, new T.PlaneGeometry(19, 19), mat(0x758576, { map: gravel })).rotation.x = -PI / 2
    const moss = mat(0x596a41, { map: tex('lichen_rock') })
    const grass = [mat(0x586637), mat(0x889456), mat(0x3c5635)]
    for (let i = 0; i < 56; i++) {
      let x = rand() * 11 - 5.5,
        z = -1 - rand() * 5,
        w = 0.07 + rand() ** 3 * 0.64
      ball(bed, moss, x, 0, z, w, w * 0.64, w * 0.86)
      if (i % 3 === 0)
        for (let k = 0; k < 11; k++) {
          const y = rand() * (initial.spot === 1 ? 1.44 : 0.46)
          cord(
            bed,
            grass[k % 3],
            [v(x, 0, z), v(x + rand() * 0.21, y * 0.52, z), v(x + 0.41 - rand() * 0.62, y, z)],
            0.009,
            6,
          )
        }
    }
    batch(bed)
    const topMat = mat(0xa3d5d9, { map: tex('lichen_rock'), emissive: 0x264644, side: T.DoubleSide })
    mesh(ceiling, new T.RingGeometry(0.183, 10, 90), topMat).rotation.x = 0.5 * PI
    mesh(
      ceiling,
      new T.CircleGeometry(0.185, 48),
      new T.MeshBasicMaterial({ color: 0xcaf8ff }),
      0,
      0.01,
      0,
    ).rotation.x = 0.5 * PI
    for (let i = 0; i < 68; i++) {
      const a = rand() * tau,
        r = 0.36 + 5 * rand()
      ball(ceiling, topMat, r * sin(a), 0, r * cos(a), 0.06, 0.01, 0.054)
    }
  } else {
    const surface = new T.ShaderMaterial({
      uniforms: u,
      side: T.DoubleSide,
      vertexShader: `varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:
        `varying vec3 p;uniform float clock;uniform sampler2D noiseTex;
    void main(){
      vec2 uv=p.xy;
      float a=texture2D(noiseTex,uv*.024+clock*.003).g;
      float b=texture2D(noiseTex,uv*.071-clock*.005).b;
      float f=smoothstep(.33,1.47,a+b);
      vec3 col=mix(vec3(.002,.16,.28),vec3(.29,.83,1.),f);
      gl_FragColor=vec4(col,1.);
    ` + shaderEnd,
    })
    mesh(ceiling, new T.PlaneGeometry(48, 48), surface).rotation.x = 0.5 * PI
    // The underside of the stern sits behind the leader.
    box(ceiling, mat(0x082b36), -0.82, -0.075, 0.56, 3.8, 0.15, 1.08)
  }
  const jig = group(below),
    orange = mat(0xff5726, { emissive: 0x993705 }),
    long = initial.lure !== 'perch-jig'
  ball(
    jig,
    long ? steel : gold,
    0,
    -0.023,
    0,
    long ? 0.072 : 0.016,
    initial.lure === 'zander-jig' ? 0.011 : 0.018,
    0.014,
  )
  ball(jig, orange, long ? -0.044 : 0, -0.023, 0.008, 0.015)
  ball(jig, black, long ? -0.044 : 0, -0.021, 0.021, 0.005)
  if (long) beam(jig, orange, v(0.054, -0.02, 0), v(0.093, -0.012, 0), 0.004, 0.022)
  cord(jig, steel, [v(0, -0.03, 0), v(0, -0.06, 0), v(0.019, -0.064, 0), v(0.023, -0.05, 0)], 0.0018)
  // Soften distant ice and surface reflections into the water column.
  ceiling.traverse((o) => {
    if (!o.isMesh || o.material.isMeshBasicMaterial) return
    if (o.material.isShaderMaterial) {
      o.material.transparent = true
      o.material.fragmentShader = o.material.fragmentShader.replace(
        'vec4(col,1.)',
        'vec4(col,.85*(1.-smoothstep(.65,3.,length(uv))))',
      )
    } else {
      o.material.transparent = true
      o.material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
         diffuseColor.a*=1.-smoothstep(.7,3.0,length(vViewPosition));
         #include <opaque_fragment>
       `,
        )
      }
    }
  })
  // A long-handled release tool reaches down from the boat, clear of the bill.
  const tool = group(below),
    hull = group(below)
  if (!ice) {
    beam(tool, steel, v(0, 0.028, 0), v(0, 1.52, 0), 0.012, 0.02)
    beam(tool, orange, v(0, 0.07, 0), v(0, 0.139, 0), 0.019)
    beam(tool, black, v(0, 0.81, 0), v(0, 1.47, 0), 0.026)
    cord(tool, steel, [v(0, 0.055, 0), v(0, 0, 0), v(-0.026, -0.019, 0), v(-0.042, 0.009, 0)], 0.008)
    // The wrist and glove stay behind the grip and away from the animal.
    const wetsuit = mat(0x356476),
      glove = mat(0x172b3b),
      grip = mat(0x52667a)
    beam(tool, wetsuit, v(0.062, 1.04, -0.05), v(0.105, 1.79, -0.08), 0.068, 0.112)
    beam(tool, orange, v(0.062, 1.084, -0.05), v(0.062, 1.12, -0.05), 0.074)
    beam(tool, glove, v(0.056, 0.968, -0.037), v(0.062, 1.068, -0.05), 0.078, 0.075)
    ball(tool, glove, 0.032, 0.941, -0.012, 0.086, 0.102, 0.069)
    for (let i = 0; i < 4; i++) ball(tool, grip, 0.006, 0.872 + 0.033 * i, 0.042, 0.062, 0.021, 0.029)
    ball(tool, glove, -0.038, 0.976, 0.049, 0.028, 0.056, 0.029).rotation.z = 0.76
    batch(tool)
    const navy = mat(0x083041)
    box(hull, navy, 0.76, 0.039, -0.24, 1.67, 0.34, 0.48)
    box(hull, mat(0x165565), 0.73, -0.032, 0.002, 1.56, 0.022, 0.012)
    beam(hull, navy, v(-0.074, -0.132, 0), v(1.59, -0.132, 0), 0.018)
    batch(hull)
  }
  const line = add(
    below,
    new T.Line(
      own(new T.BufferGeometry().setFromPoints(Array.from({ length: 16 }, () => v()))),
      own(new T.LineBasicMaterial({ color: 0xf9f4d0 })),
    ),
  )
  return (s, camera, fish, close) => {
    const t = s.time,
      release = s.phase === 'release',
      landed = s.phase === 'landed'
    const marlin = s.fish?.id === 'marlin'
    const length = (s.fish?.length || 38) * 0.01
    const z = close
      ? length * (marlin ? max(0.88, 1.67 / camera.aspect) : max(1.47, 2.4 / camera.aspect))
      : max(0.91, length * 1.72)
    const h = Math.tan((camera.fov * PI) / 360) * z
    const arc = clamp((t - (s.jigTime ?? -2)) / 0.9)
    const lift = !fish && ice ? min(0.24, s.goal * 0.52 || 0.18) * sin(arc * PI) ** 1.5 : 0
    let depth = close ? h * 0.77 : max(0.14, s.depth + lift)
    bed.visible = !close && s.bottom - depth < 3.6
    bed.position.set(0, min(-0.1, depth - s.bottom - 0.115), -z)
    ceiling.visible = close || depth < 1.6
    ceiling.position.set(0, depth, -z)
    dust.position.set(0.13 * sin(t), 0.1 * sin(t * 0.4), -z - 0.9)
    jig.visible = !fish
    jig.position.set(
      (initial.lure === 'pike-lure' ? lift * 0.79 : 0) + 0.023 * sin(t * 3),
      lift + 0.015 * sin(t * 2.7),
      -z,
    )
    jig.rotation.z = 0.14 * sin(4 * t)
    let target = jig.position
    if (fish) {
      const x = (close ? s.fishX || 0 : sin(s.bearing || 0) * 0.81) * 0.56 * h * camera.aspect
      const away = release ? s.age ** 1.5 : 0
      const center = landed || release
      fish.scale.setScalar(length)
      // Head up as the fish approaches the bore, away on release.
      const approach = ice && close && !center ? 0.6 * (1 - abs(s.fishX || 0)) : 0
      fish.rotation.set(
        0.055 * sin(t * 2),
        -0.78 * clamp(away),
        0.048 * sin(4 * t) + 0.21 * clamp(away) - approach,
      )
      fish.position.set(
        (center ? 0 : x) - away * length * 1.48,
        0.018 * sin(3 * t) - away * length * 0.25,
        -z - away * length * 1.45,
      )
      target = fish.localToWorld(marlin ? v(-0.26, -0.006, 0.019) : v(-0.5, 0, 0.005))
    }
    hull.visible = marlin
    hull.scale.setScalar(length)
    hull.position.set(0, depth, -z)
    tool.visible = marlin && (landed || (release && s.age < 0.56))
    if (tool.visible) {
      const rise = release ? clamp(s.age / 0.56) : 0
      const gripScale = length / 2.84
      tool.scale.setScalar(gripScale)
      tool.position.set(-length * 0.26 + 0.29 * rise, 0.013 + length * 0.71 * rise, -z + length * 0.035)
      if (landed) tool.position.copy(target).add(v(0.011, 0.013, 0.046))
      tool.rotation.z = -0.49
    }
    line.visible = !release && (!landed || marlin)
    const pos = line.geometry.attributes.position
    const bow = fish ? 0.15 * clamp(1 - (s.tension || 0) * 4) : 0.009
    for (let i = 0; i < 16; i++) {
      const a = i / 15
      pos.setXYZ(i, target.x * a + sin(PI * a) * bow, depth + (target.y - depth) * a, -z + (target.z + z) * a)
    }
    pos.needsUpdate = true
    line.frustumCulled = false
  }
}
