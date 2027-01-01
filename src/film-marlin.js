// North Atlantic plates. Motion is illustrative, with the jump slowed and months compressed.
const { sin, cos, PI, atan2, min, max } = Math
export function marlinScene(
  id,
  t,
  u,
  { c, r, grad, box, path, dot, label, place, boat, fish },
) {
  const gold = '#f5cb70',
    ink = '#081f42',
    sky = '#b5f0ff'
  function rays(x, y, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, 355)
    g.addColorStop(0, color)
    g.addColorStop(1, '#ffffff00')
    box(x - 355, y - 355, 710, 710, g)
  }
  // Position is the base of the bill. The narrow peduncle flexes before the tail.
  function marlin(x, y, k, angle, speed = 4) {
    const phase = t * speed
    const bend = 13 * sin(phase)
    const low = bend + 11,
      high = bend - 11
    place(x, y, k, angle + 0.009 * sin(phase + 0.4))
    place(-502, bend, 1, 0.065 * sin(phase - 0.85))
    c.scale(0.84 + 0.15 * cos(2 * phase - 1.6), 1)
    path(
      'M17 -8C-31 -26 -63 -92 -117 -132Q-61 -41 -67 -5Q-71 50 -116 122Q-66 89 -44 52Q-16 17 20 9Z',
      grad(-135, 251, '#113468', '#325f96', '#0c2752'),
      ink,
      2.4,
    )
    for (const dir of [-1, 1])
      for (let i = 0; i < 12; i++) {
        const a = 1 + i * 3.1
        path(
          `M-8 ${dir * 4}Q${-35 - i * 1.6} ${dir * a} ${-67 - i * 3.9} ${dir * (i * 10 + 2)}`,
          null,
          '#b1e6ff45',
          1.1,
        )
      }
    c.restore()
    const top = path(
      'M-108 -40Q-150 -107 -226 -145C-203 -105 -210 -85 -277 -76L-401 -33L-390 -12L-133 -18Z',
      grad(-141, 132, '#0a1e46', '#175599', '#102f59'),
      ink,
      2,
    )
    c.save()
    c.clip(top)
    for (let i = 0; i < 38; i++)
      path(`M${-116 - i * 7.7} -34q-3 -72 -72 -126`, null, '#8bd2ff52', 1.8)
    c.restore()
    path(`M-421 ${high - 6}q-19 -34 -44 -38q11 28 1 43Z`, ink, sky, 0.9)
    path(`M-411 ${low + 4}q-20 23 -43 34l-2 -40Z`, '#33618b', ink)
    path(
      'M-301 34Q-316 78 -388 106Q-353 81 -358 22Z',
      grad(25, 82, '#a4cee6', '#0c355f'),
      ink,
      2,
    )
    path('M-130 46Q-142 70 -244 107Q-182 72 -170 37Z', '#355f80', ink)
    const outline = `M-515 ${high}C-357 ${high - 3} -267 -112 -96 -59Q-51 -49 1 -12L199 -20Q203 -19 196 -17L1 -1L-56 19L-5 5Q-36 41 -104 55 C-249 91 -313 ${low + 10} -515 ${low}Z`
    const body = path(
      outline,
      grad(
        -78,
        145,
        '#031e49',
        '#115497',
        '#338ebf',
        '#b7dae8',
        '#fffbe7',
        '#8cabcc',
      ),
      ink,
      2,
    )
    c.save()
    c.clip(body)
    path('M-493 -1C-349 1 -183 -53 -18 -14Q-195 -83 -493 -1', '#59c4ef49')
    path('M-515 13C-376 3 -241 48 -109 22Q-174 63 -515 13', '#f8fff563')
    for (let j = 0; j < 15; j++) {
      let a = -135 - j * 21.5
      path(
        `M${a} -80q6 36 -20 98q0 -40 -3 -108`,
        grad(-66, 92, '#86d2fc00', '#a7f4fb64', '#a1e7f900'),
      )
    }
    for (let i = 0; i < 645; i++) {
      const a = r(),
        b = r()
      dot(
        -104 - a * 383,
        137 * b - 76,
        r() * 1.7 + 0.3,
        0.95,
        r() > 0.36 ? '#fefffa47' : '#022b6329',
        -0.28,
      )
    }
    path('M-499 0Q-328 -7 -123 -16', null, '#beddf26b', 1.5)
    path(
      'M-143 -39Q-114 -11 -133 26Q-98 46 -53 28Q-86 7 -90 -30Z',
      grad(-52, 95, '#082243', '#78b8cf', '#fdf7d8'),
    )
    path(
      'M-91 -25Q-94 4 -78 19C-108 18 -120 -4 -125 -31Q-109 -8 -91 -25',
      '#4884af',
    )
    path(
      'M-128 -46Q-139 3 -123 36Q-89 38 -64 20Q-103 35 -117 21Q-134 6 -128 -46',
      ink,
    )
    path('M-123 33Q-89 40 -56 16', null, '#fffdf4', 2)
    path('M-7 -16L-79 -33L-47 -40', '#74b1d597')
    path('M189 -18L-6 -5L-67 13L-5 -2Z', '#e7e1b5b0')
    c.restore()
    // Jaw hinge, eye and paired caudal keels.
    path(
      `M-74 13L-4 ${3 + 2 * cos(t * 3)}Q-35 33 -87 41`,
      grad(4, 37, '#719fc3', '#f9f4d8'),
      ink,
      1.3,
    )
    path('M-64 4Q-24 -6 92 -8', null, ink, 1.5)
    path(`M-493 ${bend - 3}l71 -4l-77 9Z`, ink)
    dot(-70, -12, 14, 13, ink)
    dot(-70, -12, 11, 11, '#ccddc6')
    dot(-70, -12, 9, 9, '#06172c')
    dot(-68, -16, 3, 3, '#ffffff')
    dot(-55, -20, 2.5, 1.1, ink)
    place(-130, 12, 1, 0.06 * cos(phase * 0.6))
    path(
      'M0 0Q-16 36 -157 102Q-108 71 -45 -3Z',
      grad(-3, 106, '#3f72a1', '#113663', '#031632'),
      ink,
      2,
    )
    for (let j = 0; j < 5; j++)
      path(`M${-8 - j * 7} 5Q-53 40 -127 84`, null, '#90cde054')
    c.restore()
    c.restore()
  }
  function migration(local) {
    // Rough equirectangular sketch. Reference points Bermuda, Bahamas and Cabo Verde.
    box(0, 0, 1200, 560, grad(0, 560, '#104463', '#186b81', '#124158'))
    for (let i = 0; i < 16; i++) {
      path(
        `M${505 + i * 10} -30q140 66 76 189t-34 154q87 119 -25 267`,
        null,
        '#a9ece827',
        3,
      )
    }
    const shore =
      'M0 0H531L487 38L453 28L410 67L436 64L413 81L390 82L350 90L343 112L319 150L295 202L249 235L231 267L247 294L234 314L216 280L210 243L172 232L123 252L93 240L46 264L0 306ZM0 361L70 338L77 314L141 306L127 357L108 388L144 439L168 481L219 487L242 516L314 457L391 475L446 462L548 551L616 560H0ZM155 325L211 312L264 336L316 356L266 361L203 332ZM306 351L340 340L387 372L321 364ZM1200 0H1160L1142 84L1084 94L1100 151L1160 156L1117 219L1079 244L1067 295L1015 315L1009 387L985 417L1031 499L1084 526L1200 509Z'
    for (let i = 7; i > 0; i--) path(shore, null, '#adf5dd28', i * 9)
    path(shore, grad(0, 560, '#73958b', '#cfcb9b', '#acb58c'), '#f7dfa5', 2.4)
    for (let i = 0; i < 14; i++) {
      box(i * 96, 0, 1.4, 560, '#ffffee22')
      box(0, i * 96, 1200, 1.4, '#ffffee22')
    }
    for (let i = 0; i < 16; i++) {
      dot(
        269 + r() * 41,
        279 + r() * 43,
        1 + r() * 4,
        1 + r() * 2,
        '#efe5ac',
        0.72,
      )
      dot(
        891 + r() * 34,
        382 + r() * 32,
        1 + r() * 2,
        1 + r() * 3,
        '#efe5ac',
        0.1,
      )
    }
    c.textAlign = 'center'
    c.fillStyle = '#ddffef9e'
    c.font = '600 42px "Cormorant Garamond",serif'
    c.fillText('North Atlantic', 702, 104)
    label(1130, 350, 'Africa')
    label(891, 453, 'Cabo Verde')
    label(394, 159, 'Bermuda')
    label(343, 248, 'Bahamas')
    label(615, 493, 'Sketch only')
    const a = local ? 1 : min(1, u * 1.15)
    c.beginPath()
    c.moveTo(420, 211)
    for (let i = 0; i <= Math.floor(120 * a); i++) {
      const f = i / 120
      c.lineTo(
        420 + 478 * f,
        211 + 180 * f - 58 * sin(f * PI) + 13 * sin(f * 4 * PI),
      )
    }
    c.strokeStyle = local ? '#d7f6fb66' : gold
    c.lineWidth = 4
    c.stroke()
    const point = (x, y, color) => {
      dot(x, y, 11, 11, ink)
      dot(x, y, 7, 7, color)
    }
    point(420, 211, gold)
    point(896, 393, gold)
    point(
      420 + 478 * a,
      211 + 180 * a - 58 * sin(a * PI) + 13 * sin(a * 4 * PI),
      gold,
    )
    if (local) {
      const b = min(1, u * 1.14)
      c.beginPath()
      for (let i = 0; i <= Math.floor(240 * b); i++) {
        const f = i / 240
        c.lineTo(296 + 29 * sin(f * 27), 296 + 22 * sin(f * 19))
      }
      c.strokeStyle = '#c9fbed'
      c.lineWidth = 2.3
      c.stroke()
      point(296 + 29 * sin(b * 27), 296 + 22 * sin(b * 19), '#c9fbed')
      label(566, 352, 'Near the Bahamas  ·  ' + Math.round(b * 203) + ' days')
      path('M414 341L326 312', null, '#c9fbed', 2)
    }
  }
  function wake(x, y) {
    for (let j = 0; j < 69; j++) {
      const age = (r() + t * 0.4) % 1
      dot(
        x - age * 212,
        y + sin(j * 3) * age * 49,
        1 + 3 * r(),
        1 + r() * 2,
        '#fffdf784',
      )
    }
  }
  function seam() {
    const x = 765 + u * 219
    boat(x, 65, 1.48)
    for (let i = 0; i < 38; i++)
      dot(
        256 + 742 * r(),
        96 + r() * 43,
        12 + r() * 49,
        2 + r() * 3,
        '#efffff67',
        -0.09,
      )
    const lx = x - 454,
      ly = 165 + sin(t * 3) * 9
    path(`M${x - 154} 29Q${x - 265} 106 ${lx} ${ly}`, null, sky, 2)
    place(lx, ly, 1, 0.08 * sin(t * 4))
    box(-34, -11, 35, 22, grad(-11, 22, '#142d6a', '#dbfacb', '#55a5dc'))
    dot(-10, -2, 6, 6, gold)
    dot(-10, -2, 4, 4, ink)
    for (let i = 0; i < 18; i++)
      path(
        `M-34 ${i - 9}q-39 ${-27 * sin(t * 4 + i)} -101 ${-21 * cos(t * 5 + i)}`,
        null,
        i % 2 ? '#eea1bd' : '#8c84df',
        2.4,
      )
    c.restore()
    wake(lx - 69, ly)
    marlin(366 + 160 * u, 458 - 150 * u, 0.68, -0.29)
    label(865, 348, 'Heavy marlin trolling rig')
    path(`M749 338L${lx + 16} ${ly + 12}`, null, sky, 1.5)
  }
  function leap() {
    // Ballistic centre of mass with a tangent pitch. Show the instant of re-entry in slow motion.
    const p = (u - 0.5) * 1.44 + 0.5
    const x = 363 + 534 * p,
      y = 404 - 859 * p * (1 - p)
    const angle = atan2(859 * (2 * p - 1), 534)
    box(0, 0, 1200, 327, grad(0, 327, '#286b92', '#8dd9e4', '#fff0bc'))
    dot(965, 163, 61, 61, '#fffae5')
    rays(965, 163, '#ffeba996')
    for (let j = 0; j < 48; j++)
      dot(r() * 1200, 99 + 173 * r(), r() * 154, 1 + r() * 6, '#fffafa5e')
    box(0, 311, 1200, 249, grad(311, 249, '#1c4963', '#288ba6', '#063850'))
    for (let j = 0; j < 230; j++)
      dot(
        (r() * 1200 + t * 9) % 1200,
        311 + 209 * r(),
        r() * 53,
        r() * 2.2,
        '#9cebfb77',
      )
    const ax = x + 101 * cos(angle),
      ay = y + 101 * sin(angle)
    // Droplets trail the moving tail, then fall back under gravity.
    for (let i = 0; i < 78; i++) {
      const drift = r() * 0.3
      const phase = p - drift
      const theta = atan2(859 * (2 * phase - 1), 534)
      const dx = 363 + 534 * phase - 174 * cos(theta) + (r() - 0.5) * 43
      const dy =
        404 -
        859 * phase * (1 - phase) -
        174 * sin(theta) +
        drift * drift * 1280 +
        51 * r()
      dot(dx, dy, 1 + r() * 1.5, 1 + r() * 2.5, '#fffdf9bd', 0.25)
    }
    marlin(ax, ay, 0.54, angle, 5)
    path(
      `M-32 216Q${ax * 0.5} ${ay + 66} ${ax - 18 * cos(angle)} ${ay - 18 * sin(angle) + 6}`,
      null,
      '#fefbd2',
      1.8,
    )
    box(0, 394, 1200, 166, grad(394, 166, '#21667c', '#12364b'))
    for (const [impact, position] of [
      [0.06, 317],
      [0.88, 961],
    ]) {
      for (let j = 0; j < 137; j++) {
        const d = p - impact + r() * 0.21
        const vx = 726 * (r() - 0.47),
          vy = 1360 * r()
        if (d >= 0 && d <= 0.5) {
          const level = 407 + 3100 * d * d - vy * d
          if (level < 423)
            dot(
              position + vx * d,
              level,
              1 + r() * 4,
              2 + r() * 6,
              '#f6fffbd8',
              r() - 0.5,
            )
        }
      }
    }
    for (let j = 0; j < 125; j++)
      dot(
        (r() * 1200 + t * 21) % 1200,
        392 + r() * 179,
        3 + r() * 66,
        r() * 3.5,
        '#b1ebdf60',
        0.03 * sin(t + j),
      )
  }
  function release() {
    // The crew stays on board. The fish is never lifted.
    box(0, 0, 1200, 162, grad(0, 162, '#5ca3c1', '#ffefbf'))
    boat(502, 157, 1.41)
    place(395, 158 + 5 * sin(2 * t))
    dot(0, -62, 9, 10, '#68402c')
    path('M-14 -65L10 -67L2 -74L-7 -76Z', '#f0c77a')
    path('M-9 -51H8L15 -21H-17Z', '#e5ebd7', ink)
    path('M-6 -52L-5 -23H12L10 -51Z', '#eb7a2c')
    path('M-4 -46L-20 -34L-35 -31', null, '#ffebc5', 7)
    c.restore()
    const f = max(0, (u - 0.32) / 0.68)
    marlin(480 + 1030 * f * f, 324 + 101 * f, 0.75 - 0.12 * f, 0.08, 4.7)
    wake(110 + 1030 * f * f, 300 + 101 * f)
  }
  switch (id) {
    case 'blueTrack':
    case 'blueLocal':
      migration(id === 'blueLocal')
      break
    case 'blueLeap':
      leap()
      break
    case 'blueFree':
      release()
      break
    case 'blueSeam':
      seam()
      break
    case 'blueDive': {
      box(0, 0, 1200, 560, grad(0, 560, '#0b244200', '#00122db8'))
      const phase = u * PI
      const x = 201 + 844 * u,
        y = 116 + 262 * sin(phase)
      const angle = atan2(262 * PI * cos(phase), 844)
      for (let i = 0; i < 4; i++)
        fish(
          'tuna',
          442 + 947 * u + i * 161,
          360 + sin(t + i) * 42 + i * 17,
          0.37,
          -0.07,
          false,
        )
      marlin(x, y, 0.62, angle, 5)
      break
    }
    case 'marlin': {
      rays(684, 25, '#fdfde768')
      const x = 697 + 188 * u,
        y = 290 + 16 * sin(t * 1.3)
      marlin(x, y, 1.14 + 0.052 * u, -0.045)
      for (let i = 0; i < 34; i++)
        dot(
          1200 * r(),
          (589 + 515 * r() - 22 * t) % 560,
          r() * 4,
          r() * 3,
          '#ccedfa55',
        )
      break
    }
  }
}
