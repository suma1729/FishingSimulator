import { clamp } from './sim.js'
import { SPECIES } from './catalog.js'
import { icons, btn, clock } from './ui.js'

export async function play(root, s, prefs, sound, exit) {
  root.innerHTML = '<div class="overlay">Preparing the shoreline…</div>'
  const [T, { createLake }, { createRod }] = await Promise.all([
    import('three'),
    import('./lake.js'),
    import('./rod.js'),
  ])
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.025, 800)
  camera.position.set(0, 1.65, 0)
  camera.rotation.order = 'YXZ'
  const probe = document.createElement('canvas'),
    gl = probe.getContext('webgl2')
  if (!gl) {
    root.innerHTML =
      '<section class="panel center"><h2>WebGL 2 unavailable</h2>Enable hardware acceleration or open the game in a WebGL 2 browser.<button>Return to menu</button></section>'
    root.querySelector('button').onclick = () => exit('home')
    return
  }
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  const cpu = info && /swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  const renderer = new T.WebGLRenderer({ antialias: !cpu && prefs.quality === 'high' }),
    canvas = renderer.domElement
  const lake = createLake(
      T,
      renderer,
      scene,
      camera,
      s.index,
      s.spot,
      cpu ? { ...prefs, quality: 'low' } : prefs,
    ),
    rod = createRod(T, scene, camera)
  s.reducedMotion = prefs.reduced
  root.replaceChildren(canvas)
  const hud = document.createElement('div')
  hud.className = 'hud'
  if (prefs.contrast) hud.style.cssText = 'font-size:18px;text-shadow:1px 1px 2px black,-1px -1px 2px black'
  root.append(hud)
  const ac = new AbortController(),
    on = (el, ev, fn) => el.addEventListener(ev, fn, { signal: ac.signal })
  function resize() {
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(
      Math.min(
        cpu ? (prefs.quality === 'high' ? 740 : 520) / innerWidth : prefs.quality === 'high' ? 1.5 : 0.85,
        devicePixelRatio,
      ),
    )
    renderer.setSize(innerWidth, innerHeight, false)
  }
  resize()
  on(window, 'resize', resize)
  let held = {},
    help = s.help ?? s.index === 0,
    signature = '',
    last = performance.now(),
    acc = 0,
    stopped = false,
    prevY = 0,
    prevT = 0,
    prevPhase = '',
    lastReel = 0
  const aiming = () => ['ready', 'charge'].includes(s.phase)
  function clear() {
    held = {}
    s.reeling = false
    if (s.phase === 'charge') s.ready('Cast cancelled')
  }
  function leave(action) {
    clear()
    stopped = true
    s.help = help
    ac.abort()
    rod.dispose()
    lake.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    exit(action)
  }
  function action(k, down = true) {
    if (!down) {
      held[k] = false
      if (k === 'cast') s.throw()
      if (k === 'reel') s.reeling = false
      return
    }
    if (k === 'pause') {
      if (s.phase === 'charge') clear()
      else {
        clear()
        s.paused = !s.paused
      }
      return
    }
    if (k === 'quit') {
      leave('home')
      return
    }
    if (s.paused) return
    held[k] = true
    switch (k) {
      case 'cast':
        s.load()
        break
      case 'reel':
        if (!aiming()) s.reeling = true
        break
      case 'hook':
        s.hook()
        break
      case 'land':
        s.land()
        break
      case 'release':
        if (s.phase === 'landed') s.enter('release')
        break
      case 'faster':
      case 'slower':
        s.speed = clamp(s.speed + (k === 'faster' ? 1 : -1), 1, 5)
        break
      case 'tighten':
      case 'loosen':
        s.drag = clamp(s.drag + (k === 'tighten' ? 5 : -5), 5, 100)
        break
      case 'help':
        help = !help
        break
      case 'setup':
        if (s.phase === 'ready') {
          s.reeling = false
          leave('setup')
        }
        break
      case 'train':
      case 'begin':
        if (s.practice) {
          s.ready()
          s.events = []
          s.attempt = 0
          s.practice = k === 'train'
          if (!s.practice) {
            s.time = 0
            s.splash = null
            s.message = ''
            exit('trained')
          }
        }
        break
      case 'bait':
        s.empty = false
        s.tell('Fresh bait fitted')
        break
      case 'recover':
        s.left -= 8
        s.ready('Rig recovered · 8 s')
        break
    }
  }
  for (const ev of ['keydown', 'keyup'])
    on(window, ev, (e) => {
      const k = Object.keys(prefs.keys).find((k) => prefs.keys[k] === e.code)
      if (!k || (e.target.matches('input') && ['ArrowUp', 'ArrowDown'].includes(e.code))) return
      e.preventDefault()
      if (!e.repeat) action(k, ev === 'keydown')
    })
  on(window, 'blur', () => {
    clear()
    s.paused = true
  })
  on(canvas, 'wheel', (e) => {
    e.preventDefault()
    action(e.deltaY < 0 ? 'tighten' : 'loosen')
  })
  on(canvas, 'pointermove', (e) => {
    if (s.paused) return
    const x = clamp(((e.clientX / innerWidth) * 2 - 1) * prefs.sensitivity, -1, 1),
      y = clamp((1 - (e.clientY / innerHeight) * 2) * prefs.sensitivity, -1, 1)
    if (aiming()) {
      s.aimX = x
      s.aimY = y
    } else {
      s.rodX = x
      s.rodY = y
      if (e.timeStamp - prevT < 180 && prevY - e.clientY > prefs.gesture) action('hook')
      if (e.timeStamp - prevT > 180 || e.clientY > prevY) {
        prevT = e.timeStamp
        prevY = e.clientY
      }
    }
  })
  on(root, 'pointerdown', (e) => {
    if (e.button !== 0) return
    const k = e.target === canvas ? 'cast' : e.target.closest('button')?.dataset.action
    if (k === 'cast' || k === 'reel') {
      root.setPointerCapture(e.pointerId)
      action(k)
    }
  })
  on(root, 'pointerup', () => {
    if (held.cast) action('cast', false)
    if (held.reel) action('reel', false)
  })
  on(root, 'pointercancel', clear)
  on(hud, 'click', (e) => {
    const k = e.target.closest('button')?.dataset.action
    if (k && !['cast', 'reel'].includes(k)) action(k)
  })
  on(hud, 'input', (e) => {
    if (e.target.type === 'range') s.drag = +e.target.value
  })
  const key = (k) =>
    prefs.keys[k]
      .replace('Key', '')
      .replace('Equal', '+')
      .replace('Minus', '−')
      .replace('ArrowUp', '↑')
      .replace('ArrowDown', '↓')
  const control = (k, label, cls = '') => btn(k, label + ' · ' + key(k), '', cls)
  function draw() {
    const phase = s.phase,
      ready = aiming(),
      fight = phase === 'fight',
      caught = phase === 'landed',
      pr = s.practice
    const sig = [s.paused, phase, help, s.canLand, s.empty, pr, s.attempt, s.speed].join()
    if (sig !== signature) {
      signature = sig
      const hint = pr
        ? [
            'Aim into the dashed ring. Hold the cast button and release in the gold band.',
            'Try an early release, then compare the range.',
            'Make a free cast. Hold for about ¾ second, then release.',
            'Start the session. Hold ' +
              key('reel') +
              ' to reel, adjust speed with ' +
              key('faster') +
              ' / ' +
              key('slower') +
              ' and lift with ' +
              key('hook') +
              ' on a bite.',
          ][Math.min(3, s.attempt)]
        : ready
          ? s.e.spot.clue +
            ' Move to aim. Hold left click or ' +
            key('cast') +
            ' and release in the gold band.'
          : fight
            ? 'Keep tension in the middle. Lower the rod or ease drag during runs. Reel to recover slack.'
            : s.e.bait.description +
              (s.rig === 'spin' ? ' Hold ' + key('reel') + ' to retrieve.' : ' Wait for a take.') +
              ' Flick up or press ' +
              key('hook') +
              ' on a take.'
      hud.innerHTML = s.paused
        ? `<div class="overlay"><section class="panel"><h2>Paused</h2>${btn('pause', 'Resume', 'play', 'primary')}${btn('quit', 'Leave session')}</section></div>`
        : `
 <div class="top row"><div class="glass"><small>${pr ? 'Casting practice · ' + Math.min(3, s.attempt + 1) + '/3' : s.m.title + ' · ' + s.catches.filter((f) => f.id === s.m.id).length + '/' + s.m.targetCount}</small><strong>${SPECIES[s.m.id].name}　<span id="clock"></span></strong></div>
 <div class="row">${pr ? btn('train', 'Repeat') + btn('begin', s.attempt >= 3 ? 'Start session' : 'Skip practice', '', 'primary') : ''}${ready && phase === 'ready' ? control('setup', 'Setup') : ''}${control('help', 'Help')}${control('pause', 'Pause')}</div></div>
 ${(help || pr) && !caught && phase !== 'release' ? '<div class="glass hint">' + hint + '<br><small>' + [key('left'), key('right'), key('up'), key('down')].join(' ') + ' · Aim / rod　' + key('land') + ' · Land</small></div>' : ''}
 <div id="marker"><span></span></div><div id="region"></div><div id="toast" class="glass toast"></div>
 <div class="bottom">
 ${
   caught
     ? `<div class="glass"><small>${s.fish.id === s.m.id ? 'Target landed' : 'Incidental catch'}</small><h3>${SPECIES[s.fish.id].name}</h3>${s.fish.length} cm · ${s.fish.weight.toFixed(2)} kg<br>Keep fish wet and support the body. Follow local rules.</div>${btn('release', 'Release fish', 'waves', 'primary')}`
     : phase === 'release'
       ? ''
       : `
 <div class="glass"><small>${s.e.rig.name}</small>${s.e.bait.name}<div id="depth"></div></div>
 ${ready ? '<div class="glass" style="min-width:245px"><small>Hold to cast · release in gold</small><div class="meter"><b></b></div></div>' : fight ? `<div class="glass" style="min-width:245px"><div id="tension"></div><div class="meter load"><b></b></div><label>Drag <span id="drag"></span> · ${key('loosen')} / ${key('tighten')}<input type="range" min="5" max="100" value="${s.drag}"></label></div>` : ''}
 <div class="row">${ready ? (s.empty ? btn('bait', 'Re-bait', '', 'primary') : control('cast', 'Hold to cast', 'primary')) : phase === 'snag' ? btn('recover', 'Recover rig · 8 s') : phase === 'bite' ? control('hook', s.rig === 'hair' ? 'Lift rod' : 'Set hook', 'primary') : s.canLand ? control('land', 'Land fish', 'primary') : phase === 'flight' ? '' : control('slower', '−') + '<span class="glass">Speed ' + s.speed + '</span>' + control('faster', '+') + control('reel', 'Hold to reel', 'primary')}</div>`
 }</div>`
      icons()
    }
    if (s.paused) return
    const el = (id) => hud.querySelector('#' + id)
    el('clock').textContent = pr ? 'Untimed' : clock(s.left)
    const project = (id, x, z, visible) => {
      const a = el(id),
        v = new T.Vector3(x, 0, z).project(camera)
      a.hidden = !visible || Math.abs(v.x) > 1 || v.z > 1
      a.style.left = (v.x + 1) * 50 + '%'
      a.style.top = (1 - v.y) * 50 + '%'
    }
    const x = s.rangeAim * Math.sin(s.angle),
      z = -s.rangeAim * Math.cos(s.angle)
    project('marker', x, z, ready)
    project('region', s.spot === 1 ? 5 : -4, -14, ready && (pr ? s.attempt < 2 : help))
    el('marker').firstChild.textContent =
      s.rangeAim.toFixed(1) +
      ' m' +
      (help ? ' · ' + s.depthAt(s.index, s.spot, x, z).toFixed(1) + ' m deep' : '')
    const msg =
      phase === 'snag'
        ? 'Snag · stop reeling and lower the rod to ease free'
        : phase === 'bite'
          ? (s.rig === 'hair' ? 'Take! Lift · ' : 'Bite! Set hook · ') + key('hook')
          : s.time < s.until
            ? s.message
            : ''
    el('toast').hidden = !msg
    el('toast').textContent = msg
    if (ready || fight)
      hud.querySelector('.meter b').style.marginLeft = clamp(fight ? s.tension : s.charge / 1.12) * 99 + '%'
    if (fight) {
      el('tension').textContent =
        (s.tension < 0.1 ? 'Slack' : s.tension > 0.82 ? 'High load' : 'Controlled') +
        (s.slip ? ' · Drag slipping' : '')
      el('drag').textContent = s.drag + '%'
      hud.querySelector('input').value = s.drag
    }
    if (el('depth'))
      el('depth').textContent =
        ready || phase === 'flight'
          ? s.e.spot.name
          : s.dist.toFixed(1) +
            ' m line' +
            (fight
              ? ''
              : ' · ' + s.depth.toFixed(1) + ' m down' + (s.depth >= s.bottom - 0.02 ? ' · Bottom' : ''))
  }
  function frame(now) {
    if (stopped) return
    const dt = Math.max(0, (now - last) / 1000)
    last = now
    if (!s.paused) {
      acc += Math.min(dt, 361)
      while (acc >= 1 / 60) {
        const x = (+!!held.right - !!held.left) / 60,
          y = (+!!held.up - !!held.down) / 60
        if (aiming()) {
          s.aimX = clamp(s.aimX + x, -1, 1)
          s.aimY = clamp(s.aimY + y, -1, 1)
        } else {
          s.rodX = clamp(s.rodX + x, -1, 1)
          s.rodY = clamp(s.rodY + y, -1, 1)
        }
        s.step(1 / 60)
        acc -= 1 / 60
      }
      if (s.phase === 'done') {
        leave('report')
        return
      }
      if (prevPhase !== s.phase) {
        if (s.phase === 'bite') sound('bite')
        if (prevPhase === 'flight') sound('splash')
        prevPhase = s.phase
      }
      if (s.reeling && now - lastReel > 250) {
        sound('reel')
        lastReel = now
      }
      const pitch = ['landed', 'release'].includes(s.phase) ? -0.838 : -0.16 + 0.064 * s.aimY
      camera.rotation.y = -s.angle * 0.69
      camera.rotation.x += (pitch - camera.rotation.x) * (prefs.reduced ? 1 : 1 - Math.exp(-dt * 6))
      camera.updateMatrixWorld()
      lake.update(s, dt)
      rod.update(s, Math.min(dt, 0.1))
      renderer.render(scene, camera)
    }
    draw()
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
