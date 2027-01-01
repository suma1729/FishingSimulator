import { shotLength } from './film-script.js'
import { marlinScene } from './film-marlin.js'
// Original ink and gouache style cutaways. Coordinates in a 1200 × 560 view.
const { sin, cos, PI } = Math
const paint = {
  perch: ['#163632', '#677e49', '#c5bc68', '#fff4cc', '#d95f2d'],
  pike: ['#16352c', '#42644a', '#9a9e51', '#f4eabe', '#c58a40'],
  mahi: ['#023852', '#009799', '#efdb28', '#fff4a5', '#f6cc0e'],
  wahoo: ['#072341', '#356592', '#a5d6e0', '#f4fdff', '#294760'],
  tuna: ['#06172e', '#314766', '#91bdd0', '#fafcf4', '#1d3950'],
}
export function illustrate(canvas, id, mode, t) {
  const c = canvas.getContext('2d')
  c.setTransform(canvas.width / 1200, 0, 0, canvas.height / 560, 0, 0)
  const sea = mode === 'sea',
    ice = mode === 'ice',
    u = t / shotLength
  let seed = 7834
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function grad(y, h, ...colors) {
    const g = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function box(x, y, w, h, col) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function path(d, col, line, w = 1) {
    const p = new Path2D(d)
    if (col) {
      c.fillStyle = col
      c.fill(p)
    }
    if (line) {
      c.lineWidth = w
      c.strokeStyle = line
      c.stroke(p)
    }
    return p
  }
  function dot(x, y, a, b, col, rot = 0) {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x, y, a, b, rot, 0, 2 * PI)
    c.fill()
  }
  function label(x, y, s) {
    c.font = 'bold 21px "Manrope Variable", sans-serif'
    const w = c.measureText(s).width / 2 + 17
    box(x - w, y - 26, w * 2, 38, '#041c27d9')
    c.fillStyle = '#ffefbf'
    c.textAlign = 'center'
    c.fillText(s, x, y)
  }
  function place(x, y, k = 1, a = 0) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.scale(k, k)
  }
  function fish(type, x, y, k = 1, angle = 0, detail = true) {
    const p = type === 'pike',
      m = type === 'mahi',
      b = type === 'perch',
      w = type === 'wahoo',
      offshore = !b && !p
    const [dark, mid, side, light, fin] = paint[type]
    const h = p ? 37 : w ? 38 : b ? 74 : 61,
      beat = sin(t * (w ? 7 : 4) + k),
      flick = sin(t * 4.5 - k)
    place(x, y, k, angle + 0.016 * beat)
    if (w || p) c.scale(1.09, w ? 0.76 : 0.84)
    // Tail beats around the narrow peduncle. Fish facing to the right.
    place(-332, 0, 1, 0.1 * beat)
    c.scale(0.87 + 0.13 * cos(beat * 2.7), 1)
    path(
      offshore
        ? 'M14 -8Q-28 -20 -86 -84Q-59 -23 -51 0Q-58 24 -86 84Q-30 20 14 8Z'
        : 'M14 -12Q-22 -46 -84 -54Q-80 -22 -60 0Q-82 24 -84 54Q-18 46 14 12Z',
      grad(-60, 120, dark, fin, fin),
      dark,
      2,
    )
    if (detail)
      for (let i = -1; i <= 1; i += 0.12)
        path(
          'M0 0L' + (-54 - Math.abs(i) * 25) + ' ' + i * (offshore ? 73 : 48),
          null,
          '#172a353d',
          1.7,
        )
    c.restore()
    const start = p ? -230 : -99,
      end = p ? -308 : b ? -200 : -236
    const top = w
      ? 'M-101 -19L-117 -66 Q-202 -72 -228 -23Z'
      : m
        ? 'M-33 -49Q-80 -125 -325 -11L-44 0'
        : `M${start} -20L${start - 18} ${-h - 48} Q${start - 62} ${-h - 35} ${end} -26L${end} 0Z`
    path(
      top,
      grad(
        -h - 44,
        h + 40,
        offshore ? dark : '#adac60',
        offshore ? '#0c6486' : mid,
      ),
      dark,
      1.4,
    )
    if (b || w || type === 'tuna')
      path(
        w
          ? 'M-202 -22L-220 -49Q-238 -48 -251 -13Z'
          : 'M-196 -27L-226 -89Q-240 -71 -275 -15Z',
        mid,
        dark,
        2,
      )
    if (detail)
      for (let a = 0; a < (m ? 28 : 10); a++)
        path(
          `M${start - 6 - a * 7} -34L${start - 18 - a * 7} ${-h - 43 + (w ? 21 : m ? 14 + a * 1.7 : a * (p ? 4 : 3.1))}`,
          null,
          '#10232b99',
          1.6,
        )
    path(
      p || w
        ? 'M-224 14Q-239 56 -292 51L-273 9'
        : 'M-195 22Q-207 63 -270 74L-254 12',
      fin,
      dark,
    )
    if (w || type === 'tuna')
      for (let j = 0; j < 7; j++)
        for (const dir of [-1, 1]) {
          const x = -251 - j * 12,
            y = dir * (h * 0.56 + 8 - j * (w ? 2.7 : 4.7))
          path(
            `M${x} ${y * 0.55}l-9 ${dir * 14}l-4 ${-dir * 17}Z`,
            dark,
            '#dfecea',
            1.6,
          )
        }
    const nose = p
      ? 'Q-40 -8 2 -8L-5 3L3 7Q0 21 -57 21'
      : m
        ? 'Q-15 -77 -13 -24L3 -4L-4 3L2 6Q-18 30 -57 39'
        : w
          ? 'Q-30 -8 12 -6L8 1L11 5Q-14 8 -57 23'
          : 'Q-36 -28 0 -7L-6 2L0 6Q-17 26 -57 36'
    const shape = `M-340 -11C-265 -16 -208 ${-h * 1.52} -75 ${-h * 0.77}${nose} C-148 ${h * 1.54} -231 20 -340 11Z`
    const body = path(shape, grad(-h, h * 2, dark, mid, side, light), dark, 1.5)
    c.save()
    c.clip(body)
    if (b || w)
      for (let i = 0; i < (b ? 6 : 23); i++) {
        const x = -91 - i * (b ? 39 : 10.4),
          l = (b ? 17 : 8) + (i % 3) * 7
        path(
          `M${x} ${-h}q-18 16 -18 ${h + l}q-10 -25 ${b ? -22 : -6} ${-h - l}`,
          b ? '#162f28c4' : '#19346aba',
        )
      }
    if (detail) {
      for (let j = 0; j < 370; j++) {
        const a = r(),
          v = r()
        dot(
          -53 - 287 * a,
          (v * 2 - 1) * h,
          2.4,
          1.4,
          r() > 0.46 ? '#ffffd62e' : '#04182a28',
          0.3,
        )
      }
      if (m || p)
        for (let j = 0; j < 80; j++)
          dot(
            -39 - r() * 272,
            (r() * 2 - 1) * h,
            p ? 7 : 1 + r() * 3,
            p ? 3 : 2,
            p ? '#ece397a1' : '#00459fd3',
            -0.38,
          )
      path(
        'M-50 -3Q-211 -12 -346 4',
        null,
        '#eadf9d99',
        type === 'tuna' ? 5 : 1.4,
      )
      path(
        'M-37 18Q-78 48 -96 3Q-103 -15 -73 -27Q-92 -4 -66 12Z',
        '#f0f8e043',
        dark,
      )
      path('M-118 26Q-88 22 -83 -5Q-82 35 -118 26', '#fefad987')
    }
    c.restore()
    place(-95, 8, 1, flick * 0.105)
    path('M1 0Q-24 13 -68 39Q-56 4 -14 -5Z', grad(0, 39, mid, fin), dark)
    for (let i = 0; i < 4; i++)
      path(`M-8 1L${-32 - i * 9} ${5 + 10 * i}`, null, '#10273366')
    c.restore()
    if (!offshore) path(`M-92 ${h * 0.7}q-14 40 -64 50l18 -44`, fin, dark)
    const ex = p || w ? -57 : -39
    path(`M-3 3 Q${ex} 12 ${ex - 5} 5`, null, dark, 3)
    dot(ex, -10, 11, 11, dark)
    dot(ex, -10, 9, 9, '#ebc976')
    dot(ex, -10, 6, 6, '#03161e')
    dot(ex + 3, -13, 2.4, 2.4, '#fff')
    c.restore()
  }
  function school(x, y, n = 16, s = 1) {
    for (let i = 0; i < n; i++) {
      let a = i * 2.4,
        b = Math.sqrt(i) * s
      place(
        x + b * 51 * cos(a) + 6 * sin(t * 2 + i),
        y + b * 19 * sin(a) + 7 * sin(i + t),
        s * (0.55 + (i / n) * 0.45),
        0.09 * cos(i + t),
      )
      path(
        'M16 0Q2 -9 -20 -1L-29 -6L-26 0L-29 6L-20 1Q0 10 16 0',
        grad(-5, 10, '#113445', '#fffdc6', '#4a8f97'),
      )
      dot(8, -1, 1.4, 1.4, '#07212a')
      c.restore()
    }
  }
  function lure(x, y, scale = 1) {
    place(x, y, scale, 0.1 * sin(t * 6))
    path(
      'M0 0Q-29 -20 -82 -1L-99 -11L-96 14L-81 4Q-16 21 0 0',
      grad(-12, 23, '#bc4a1f', '#ffc545', '#fffeb6'),
    )
    path('M-6 1Q-41 4 -47 1Q-65 -12 -52 -20L-53 -14', null, '#eff5ee', 2)
    dot(-12, -2, 4, 4, '#122733')
    c.restore()
  }
  function weeds(x, y, n, k) {
    for (let i = 0; i < n; i++) {
      const a = x + r() * 350 * k,
        b = (r() - 0.47) * 140 + 15 * sin(t * 0.58 + i),
        h = r() * 450 + 90
      path(
        `M${a} ${y}q-46 -140 ${b} ${-h}q${-b + 34} ${h * 0.69} ${14 - b} ${h}`,
        grad(y - h, h, i % 2 ? '#aac475a1' : '#3e795f99', '#062b25ef'),
      )
    }
  }
  function water() {
    const colors = sea
      ? ['#6aeadf', '#086faf', '#022145']
      : ice
        ? ['#bde6e7', '#427a93', '#0d263b']
        : ['#bee2af', '#377b70', '#06282b']
    box(0, 0, 1200, 560, grad(0, 560, ...colors))
    for (let i = 0; i < 45; i++) {
      const x = r() * 1460 + 12 * sin(i + t * 0.53),
        w = 2 + r() ** 4 * 83
      path(
        `M${x} 0l-250 550h${w * 2}L${x + w} 0`,
        grad(0, 490, '#fffdd334', '#fbffdd00'),
      )
    }
    for (let i = 0; i < 160; i++)
      dot(
        1200 * r() + 21 * cos(t + i),
        110 * r() ** 3,
        3 + r() * 50,
        r() * 2,
        '#eefffa42',
        0.07 * sin(i + t),
      )
    for (let i = 0; i < 210; i++)
      dot(
        1200 * r() + 9 * t,
        560 * r() + 6 * sin(t + i),
        0.6 + r(),
        0.6 + r(),
        '#fffee477',
      )
    if (ice) {
      box(0, 0, 1200, 63, grad(0, 64, '#f3fcff', '#7ebacf'))
      for (let i = 0; i < 120; i++)
        dot(1200 * r(), 62, 39, r() * 11, '#c7e8eea0')
    }
    if (!sea) {
      path(
        'M0 359Q460 524 1200 420V560H0',
        grad(360, 200, '#77714c', '#102b28'),
      )
      for (let i = 0; i < 180; i++) {
        let x = r() * 1200,
          y = 470 + r() * 100,
          w = r() ** 2 * 53
        dot(
          x,
          y,
          w,
          w * 0.36,
          grad(y - w * 0.36, w * 0.8, '#86866d', '#0e2526'),
        )
      }
      if (!ice) {
        weeds(0, 570, 32, 1)
        weeds(1200, 570, 15, -0.5)
      }
    }
  }
  function boat(x, y, k) {
    place(x, y + 5 * sin(2 * t), k, 0.012 * cos(t * 2))
    path(
      'M-113 -10L31 -20L153 -35Q120 9 44 14H-108Z',
      grad(-32, 44, '#fffde6', '#afc6c1', '#203c4a'),
    )
    path('M-109 -8L120 -23', null, '#a24e23', 6)
    path('M-45 -16L-40 -62L25 -63L55 -20Z', '#214458', '#f5edde', 5)
    path(
      'M-58 -65H40M-2 -64V-110M-90 -12L-149 -89M-72 -12L-124 -108',
      null,
      '#202e30',
      4,
    )
    box(-129, -31, 20, 43, '#17272d')
    for (let j = 0; j < 58; j++)
      dot(-r() * 283, 8 + r() * 12, r() * 32, 1 + r() * 3, '#ebffedaa')
    c.restore()
  }
  function horizon() {
    box(0, 0, 1200, 560, grad(0, 313, ice ? '#6689aa' : '#4192b2', '#ffe8b6'))
    dot(795, 153, 51, 51, '#fff4bf')
    for (let i = 0; i < 76; i++)
      dot(r() * 1200, 42 + r() * 180, r() * 155, r() * 6, '#fffae627')
    if (ice) {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 180; i++) {
          const x = r() * 1250,
            y = 290 + j * 15,
            h = 25 + Math.pow(Math.abs(x - 670) / 630, 3) * 200 * r() + r() * 55
          path(
            `M${x - 18} ${y}l18 ${-h}l18 ${h}`,
            ['#7b939b', '#50677a', '#284658'][j],
          )
        }
      box(0, 319, 1200, 241, grad(319, 241, '#fbedd5', '#adbed6', '#597793'))
      for (let j = 0; j < 85; j++)
        dot(r() * 1200, 323 + r() * 236, r() * 165, 1 + r() * 3, '#fffdeb55')
      if (id !== 'snow') {
        box(596, 206, 14, 204, '#5a3b2b')
        box(444, 147, 318, 114, '#462c1f')
        box(450, 154, 306, 100, id === 'gate' ? '#20453e' : '#953e29')
        label(
          603,
          218,
          id === 'gate' ? 'GAME AREA  ·  CHECK GEAR' : 'CLOSED  ·  STAY ASHORE',
        )
      }
      for (let j = 0; j < 100; j++)
        dot(
          (r() * 1200 + 12 * t) % 1200,
          (r() * 560 + 37 * t) % 560,
          2,
          2,
          '#ffffffaa',
        )
    } else {
      box(0, 277, 1200, 283, grad(277, 290, '#165472', '#179cb4', '#06283d'))
      for (let j = 0; j < 470; j++)
        dot(
          (r() * 1200 + t * 16) % 1200,
          278 + r() * 282,
          r() * 62,
          1 + r() * 3,
          '#bdf4ef5c',
        )
      boat(395 + 356 * u, 335, 1.74)
    }
  }
  water()
  const twine = '#fffde4db',
    gold = '#ffd773'
  function sonar() {
    boat(418, 55, 1.12)
    path('M412 75L102 490H722Z', '#a3ffff26', '#c8fcff7d')
    fish('tuna', 373 + 141 * u, 265, 0.37)
    path('M0 460Q421 514 1200 437V560H0', '#1b3d42', '#a89d76', 7)
    const pulse = ((t + 0.25) % 4) / 4
    const dy = (pulse < 0.5 ? pulse : 1 - pulse) * 830
    const ex = 418 + (155 * dy) / 415
    path(
      `M${418 - (ex - 418)} ${dy + 66}q${ex - 418} ${dy * 0.25} ${2 * ex - 836} 0`,
      null,
      '#adfff2',
      6,
    )
    if (id !== 'ping' && pulse > 0.23 && pulse < 0.46) {
      const y = 262 - (pulse - 0.23) * 815
      path(`M374 ${y}q44 -15 88 0`, null, gold, 5)
    }
    if (['marks', 'trace'].includes(id)) {
      box(766, 57, 351, 439, '#143542')
      for (let j = 0; j < 5; j++) {
        const y = 76 + 99 * j
        box(778, y, 323, 1, '#ffffff3b')
        label(1060, y + 5, j * 5 + ' m')
      }
      path('M773 460Q910 438 1008 463', null, '#f77b46', 16)
      for (let i = 0; i < 3; i++) {
        const x = 779 + ((i * 71 + 228 - t * 15) % 219)
        path(`M${x} 283q28 -37 56 -4`, null, gold, 6)
      }
    } else label(885, 251, id === 'ping' ? 'Sound pulse' : 'An echo returns')
  }
  function chart() {
    box(0, 0, 1200, 560, '#0e4257')
    for (let i = 6; i >= 0; i--) {
      const x = i * 109
      path(
        `M${x} 0q260 100 48 271t65 300H0V0Z`,
        [
          '#dccfab',
          '#82bfad',
          '#5cb6b0',
          '#44939a',
          '#327882',
          '#28617a',
          '#194e68',
        ][i],
        '#9cd9ce88',
        1.8,
      )
    }
    for (let i = 0; i < 14; i++) {
      box(i * 100, 0, 1, 560, '#e9fff524')
      box(0, i * 100, 1200, 1, '#e9fff524')
    }
    for (let i = 0; i < 125; i++)
      dot(721 + r() * 100, 45 + r() * 403, 9, 4, '#dcc56ea8', r())
    label(292, 143, '50 m')
    label(559, 414, '105 m')
    label(951, 390, '410 m')
    const points = [
      [109, 379],
      [432, 238],
      [696, 174],
    ]
    path('M109 379L432 238L696 174', null, '#fff5cd', 4)
    for (const [x, y] of points) {
      dot(x, y, 13, 13, gold)
      dot(x, y, 8, 8, '#113039')
    }
    const d = Math.min(u * 2, 1.999),
      a = points[Math.floor(d)],
      b = points[Math.floor(d) + 1]
    place(
      a[0] + (b[0] - a[0]) * (d % 1),
      a[1] + (b[1] - a[1]) * (d % 1),
      1,
      -0.38,
    )
    path('M28 0L-18 17L-12 0L-18 -17Z', gold, '#143444', 3)
    c.restore()
    label(879, 117, 'Weedline  ·  175 m')
    label(260, 487, 'Illustration only')
  }
  function rig() {
    const slack = id === 'slack',
      run = id === 'drag',
      recover = id === 'recover'
    const x = run
        ? 675 + 277 * u
        : slack
          ? 829 - 402 * u
          : recover
            ? 809 - 315 * u
            : 568 + 66 * cos(t),
      y = 341 + sin(t * 2) * 16
    const bend = (slack ? 0.16 : run ? 0.96 : 0.61) + 0.05 * sin(t * 4)
    // Rod and reel inset against open water. The line follows the jaw.
    const tip = 691 - 161 * bend
    path(`M50 436Q442 -77 ${tip} 139`, null, '#061e26', 9)
    path(`M52 439Q446 -74 ${tip} 142`, null, '#ecd785', 2)
    path('M44 446L153 321', null, '#b88352', 24)
    dot(192, 364, 55, 55, '#1b2b35')
    dot(192, 364, 46, 46, '#b37430')
    dot(192, 364, 35, 35, '#253541')
    place(192, 364, 1, slack ? 0 : t * (run ? 2 : -4))
    path('M-34 0H44', null, '#efca84', 10)
    dot(38, 0, 12, 12, '#fcf2d6')
    c.restore()
    c.save()
    c.translate(x, y)
    c.scale(-1, 1)
    fish(sea ? 'wahoo' : 'perch', 0, 0, 0.91, 0.08)
    c.restore()
    path(
      `M${tip} 139Q${(tip + x) * 0.5 - (slack ? 292 : 0)} ${slack ? 689 : 245} ${x} ${y}`,
      null,
      twine,
      2.7,
    )
    label(
      860,
      157,
      slack
        ? 'Slack'
        : run
          ? 'Line going out'
          : recover
            ? 'Line coming in'
            : 'Rod bends',
    )
  }
  function net() {
    const x = id === 'land' ? 585 + 421 * u : 404 + 164 * u
    path(
      'M692 333Q702 520 935 460Q1022 436 1025 333',
      '#adddc133',
      '#cfeccd',
      2,
    )
    for (let i = 0; i < 15; i++)
      path(
        `M${695 + i * 23} 333L${754 + i * 11} ${436 + 34 * sin(i * 0.2)}`,
        null,
        '#dafcd673',
        2,
      )
    dot(858, 333, 171, 47, '#d7f0d95e')
    path('M1031 332L1230 99', null, '#17292d', 15)
    path('M687 333a171 47 0 0 1 342 0', null, '#f0d6aa', 8)
    fish('perch', x, 252 + (id === 'land' ? 125 : 9) * u, 0.66, 0.07)
    path('M687 333a171 47 0 0 0 342 0', null, '#f0d6aa', 9)
  }
  function underIce() {
    if (id === 'auger') {
      box(0, 0, 1200, 174, grad(0, 174, '#7aa7bb', '#fff2dd'))
      const y = 175 + u * 125
      box(0, 173, 1200, 97, grad(173, 95, '#f7f6eb', '#6498af'))
      box(554, 174, 92, Math.min(96, y - 174), '#21576e')
      place(600, y)
      box(-7, -255, 14, 252, '#354759')
      path('M0 -202H74V-231', null, '#2d3637', 10)
      for (let i = -5; i < 0; i++) {
        const shift = 9 * sin(t * 9)
        path(
          `M-43 ${i * 32}q${40 + shift} 16 86 13q-4 18 -86 9Z`,
          grad(i * 32, 30, '#f1bc49', '#a24523'),
        )
      }
      c.restore()
      label(818, 130, 'Ice auger')
      return
    }
    box(638, 0, 46, 74, grad(0, 74, '#ffffff', '#d3f1fa00'))
    const lift = id === 'bite' ? 0 : Math.max(0, sin(t * 3)),
      z = id === 'lower' ? 102 + Math.min(1, u * 2) * 209 : 318 - lift * 56
    const x = 663 + 7 * sin(3 * t)
    path(`M663 0L${x} ${z}`, null, twine, 2)
    dot(x, z, 12, 9, '#ffb134')
    path(`M${x} ${z}q-18 30 -28 6l6 3`, null, '#e6fbfc', 3)
    const reach = id === 'bite' ? Math.min(1, u * 1.36) : u * 0.5
    fish('perch', 366 + 277 * reach, 329 + sin(t) * 10, 0.79, -0.08)
    label(
      851,
      z + 10,
      id === 'lower'
        ? 'Lower'
        : reach === 1
          ? 'Bite!'
          : lift > 0.12
            ? 'Lift'
            : 'Pause',
    )
  }
  function raft() {
    for (let i = 0; i < 40; i++) {
      let x = 190 + r() * 875 + 9 * t,
        y = r() * 86
      path(`M${x} ${y}q-65 30 -16 97`, null, '#70521f', 4)
      for (let j = 0; j < 15; j++) {
        let a = x - 32 * sin(j * 0.176) + 6 * cos(t + i),
          b = y + j * 7
        dot(a, b, 18, 4, j % 2 ? '#b4852f' : '#81622d', j % 2 ? -0.96 : 0.96)
        if (j % 3 === 0) dot(a + 11, b, 6, 6, '#edc354')
      }
    }
  }
  switch (id) {
    case 'marlin':
    case 'blueDive':
    case 'blueTrack':
    case 'blueLocal':
    case 'blueSeam':
    case 'blueLeap':
    case 'blueFree':
      marlinScene(id, t, u, {
        c,
        r,
        grad,
        box,
        path,
        dot,
        label,
        place,
        boat,
        fish,
      })
      break
    case 'snow':
    case 'closed':
    case 'gate':
    case 'boat':
      horizon()
      break
    case 'ping':
    case 'echo':
    case 'trace':
    case 'marks':
      sonar()
      break
    case 'chart':
      chart()
      break
    case 'rod':
    case 'slack':
    case 'drag':
    case 'recover':
      rig()
      break
    case 'net':
    case 'land':
      net()
      break
    case 'lower':
    case 'jig':
    case 'bite':
    case 'auger':
      underIce()
      break
    case 'current':
      for (let i = 0; i < 5; i++) {
        let x = ((t * 86 + 255 * i) % 1350) - 150
        path(`M${x} 163q47 24 129 0l-18 -11m18 11l-11 20`, null, '#bdfef5af', 4)
      }
      fish('perch', 423 + 396 * u, 329, 0.77)
      break
    case 'reeds':
      school(352 + 230 * u, 253, 22, 1.5)
      weeds(0, 550, 13, 1.45)
      break
    case 'shoal':
    case 'winter':
      for (let i = 0; i < 5; i++)
        fish(
          'perch',
          235 + 340 * u + i * 112,
          207 + sin(i * 4 + t * 0.6) * 85 + i * 26,
          0.45 + 0.074 * i,
        )
      break
    case 'choices':
      path(
        'M351 173C203 309 423 237 332 337Q291 376 263 309',
        null,
        '#bf7451',
        17,
      )
      for (let i = 0; i < 8; i++)
        path(
          `M${334 + sin(i * 0.7) * 8} ${205 + i * 12}l-24 0`,
          null,
          '#ffedce33',
          3,
        )
      lure(958, 257, 2.31)
      label(319, 427, 'Worm  ·  perch')
      label(842, 427, 'Paddletail  ·  pike')
      break
    case 'swim': {
      const x = 650 + 299 * u,
        y = 266 + 28 * sin(t * 2)
      fish('pike', x - 115 - 62 * cos(t * 0.7), y + 68, 0.98, -0.19)
      path(`M${x} ${y}L1175 -10`, null, twine, 2)
      lure(x, y, 0.93)
      break
    }
    case 'raft':
    case 'bait':
      raft()
      school(336 + 200 * u, id === 'raft' ? 285 : 222, 24, 1.19)
      break
    case 'troll':
    case 'crew':
    case 'drift': {
      const x = 624 + 271 * u
      boat(x, 58, 1.74)
      if (id === 'crew') fish('mahi', x + 76, 252, 1.27)
      else {
        const a = id === 'drift' ? x - 36 : x - 430,
          y = id === 'drift' ? 337 : 212 + sin(t * 3) * 11
        path(`M${x - 156} 32L${a} ${y}`, null, twine, 2)
        if (id === 'drift') {
          school(a, y, 1, 1.7)
          fish('tuna', a - 70, 373, 0.96, -0.08)
        } else lure(a, y, 1.35)
      }
      break
    }
    case 'travel':
    case 'hunt':
      if (id === 'hunt') school(815 + 287 * u, 230)
      for (let i = 0; i < (id === 'travel' ? 6 : 2); i++)
        fish(
          'tuna',
          109 + 522 * u + 152 * i,
          227 + 97 * sin(i * 2) + i * 17,
          0.57 + i * 0.062,
        )
      break
    case 'free':
      fish('perch', 164 + 1114 * u, 284 + 32 * sin(t), 1.1)
      break
    default:
      if (id === 'mahi') raft()
      fish(
        id,
        id === 'wahoo' ? 512 + 655 * u : 784 + 172 * u,
        297 + sin(t) * 17,
        1.39 + 0.13 * u,
      )
  }
  const shade = c.createRadialGradient(612, 263, 225, 600, 278, 709)
  shade.addColorStop(0, '#00000000')
  shade.addColorStop(1, '#00111996')
  box(0, 0, 1200, 560, shade)
}
