import './films.css'
import { icons, icon, clock, emblem } from './ui.js'
import { films, shotLength } from './film-script.js'
import { illustrate } from './film-art.js'
import credits from '../docs/films.md?raw'

const chapters = { shore: 'From the bank', sea: 'Offshore', ice: 'On the ice' }
const button = (id, label, symbol = '', style = '') =>
  `<button class="${style}" data-film="${id}">${icon(symbol)}${label}</button>`
function references(codes) {
  return credits
    .split('\n')
    .filter(
      (line) =>
        line.startsWith('- ') && line[3] === '.' && codes.includes(line[2]),
    )
    .flatMap((line) =>
      Array.from(
        line.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g),
        ([, name, url]) =>
          `<a href="${url}" target="_blank" rel="noopener noreferrer">${name} ↗</a>`,
      ),
    )
    .join('')
}

export function showFilms(root, mode, onClose, prefs = {}) {
  const library = mode === 'library'
  const container = document.createElement('section')
  root.replaceChildren(container)
  const $ = (selector) => container.querySelector(selector)
  const control = (id) => $('[data-film="' + id + '"]')
  const speech = window.speechSynthesis
  let film,
    frame,
    elapsed = 0,
    start,
    lastCue = -1,
    lastDraw = -Infinity,
    paused = false,
    voice,
    read = false,
    cc = true,
    spokenAt,
    utterance
  const reduced =
    prefs.reduced ?? matchMedia('(prefers-reduced-motion: reduce)').matches
  const abort = new AbortController()
  const signal = abort.signal
  function voices() {
    voice = speech
      ?.getVoices()
      .find((v) => v.localService && v.lang.startsWith('en'))
    const button = control('voice')
    if (button) {
      button.hidden = !voice || prefs.sound === false
      if (!voice) read = false
    }
  }
  function silence() {
    if (utterance) {
      utterance = null
      speech.cancel()
    }
  }
  function narrate() {
    silence()
    if (!read || !voice || paused || !film) return
    const line = new SpeechSynthesisUtterance(film.shots[lastCue][2])
    line.voice = voice
    line.rate = 1
    line.onend = () => {
      if (utterance === line) utterance = null
    }
    line.onerror = () => {
      if (utterance !== line) return
      utterance = null
      read = false
      cc = true
      update()
      control('voice').hidden = true
    }
    utterance = line
    spokenAt = performance.now()
    speech.speak(line)
  }
  function stop() {
    cancelAnimationFrame(frame)
    silence()
  }
  function close() {
    stop()
    if (library && film) browse()
    else {
      abort.abort()
      onClose()
    }
  }
  function browse() {
    const previous = films.indexOf(film)
    film = null
    container.className = 'wrap film-library'
    container.innerHTML = `<header class="row">${button('exit', 'Back', 'arrow-left')}${emblem}</header>
 <small>Stillwater &nbsp; / &nbsp; Field guide</small><h2>Field films</h2>
 ${Object.entries(chapters)
   .map(
     ([m, title]) =>
       `<h3>${title}</h3><div class="film-${m}">${films.map((f, i) => (m !== f.mode ? '' : button(i, `<canvas width="400" height="187" aria-hidden="true"></canvas><span>${f.title}<small>${i === films.findIndex((k) => k.mode === m) ? 'Introduction' : 'Short film'} &nbsp; · &nbsp; ${clock(f.duration)}</small></span>`))).join('')}</div>`,
   )
   .join('')}`
    const thumbnails = [
      'pike',
      'rod',
      'land',
      'mahi',
      'marks',
      'wahoo',
      'tuna',
      'snow',
      'jig',
      'closed',
      'marlin',
    ]
    container.querySelectorAll('canvas').forEach((el) => {
      const i = Number(el.parentElement.dataset.film)
      illustrate(el, thumbnails[i], films[i].mode, 5)
    })
    icons()
    if (previous >= 0) {
      control(previous).focus()
      control(previous).scrollIntoView({ block: 'nearest' })
    } else {
      window.scrollTo(0, 0)
      control('exit').focus({ preventScroll: true })
    }
  }
  function watch(f) {
    film = f
    container.className = 'film-player'
    container.innerHTML = `<header><div><small>${chapters[f.mode]} &nbsp; / &nbsp; Field films</small><h2>${f.title}</h2></div>
 ${button('exit', library ? 'All films' : 'Skip film', 'arrow-right')}</header>
 <div class="film-stage"><canvas width="1200" height="560" aria-hidden="true"></canvas><small></small></div>
 <div class="film-subs"></div>
 <div class="film-seek"><input type="range" min="0" max="${film.duration}" step=".1" value="0" aria-label="Film position"><time></time></div>
 <footer>${button('play', 'Pause', 'pause', 'primary')}${button('replay', 'Replay', 'rotate-ccw')}
 ${button('cc', 'Captions')}${button('voice', 'Narrate')}${button('notes', 'Transcript', 'book-open')}</footer>
 <dialog><header><h3>${film.title}</h3>${button('notes', 'Close', 'x')}</header>${film.shots.map(([, label, line], i) => `<p><b>${clock(i * shotLength)} &nbsp; ${label}</b><br>${line}</p>`).join('')}
 <small>Sources · open online</small>${references(film.sources)}</dialog>`
    voices()
    $('input').oninput = (e) => seek(Number(e.target.value))
    document.fonts.ready.then(() => {
      if (film === f && container.isConnected) draw(true)
    })
    window.scrollTo(0, 0)
    seek(0, true)
    control('play').focus({ preventScroll: true })
  }
  function update() {
    const done = elapsed >= film.duration
    control('play').innerHTML = paused
      ? icon('play') + (done ? 'Replay' : 'Play')
      : icon('pause') + 'Pause'
    control('replay').hidden = done
    control('exit').innerHTML =
      (library ? 'All films' : done ? 'Continue' : 'Skip film') +
      icon('arrow-right')
    control('exit').classList.toggle('primary', done && !library)
    control('play').classList.toggle('primary', !done || library)
    for (const [id, value, label] of [
      ['cc', cc, 'Captions'],
      ['voice', read, 'Narrate'],
    ]) {
      control(id).setAttribute('aria-pressed', value)
      control(id).textContent = label + ' · ' + (value ? 'On' : 'Off')
    }
    $('.film-subs').style.visibility = cc ? 'visible' : 'hidden'
    icons()
  }
  function draw(force) {
    const cue = Math.min(
      Math.floor(elapsed / shotLength),
      film.shots.length - 1,
    )
    const [id, label, words] = film.shots[cue]
    const changed = cue !== lastCue
    if (force || changed || (!reduced && elapsed - lastDraw >= 1 / 25)) {
      illustrate(
        $('canvas'),
        id,
        film.mode,
        reduced
          ? ({
              bite: 7,
              land: 7.9,
              auger: 7,
              echo: 5.2,
              blueLeap: 4,
              blueTrack: 7.7,
              blueLocal: 7.7,
              blueFree: 3.2,
            }[id] ?? 5)
          : elapsed - shotLength * cue,
      )
      lastDraw = elapsed
    }
    if (changed) {
      lastCue = cue
      $('.film-stage small').textContent = label
      $('.film-subs').textContent = words
      narrate()
    }
    const time = clock(Math.floor(elapsed)) + ' / ' + clock(film.duration)
    if ($('time').textContent !== time) {
      $('time').textContent = time
      $('input').setAttribute('aria-valuetext', time)
    }
    $('input').value = elapsed
  }
  function tick(now) {
    if (!container.isConnected) {
      stop()
      abort.abort()
      return
    }
    // Let slower local voices finish before advancing a caption. A timeout protects against a stalled engine.
    const next = (lastCue + 1) * shotLength
    const position = Math.max(0, (now - start) / 1000)
    if (utterance && position >= next && now - spokenAt < 12000) {
      start = now - (next - 0.01) * 1000
      frame = requestAnimationFrame(tick)
      return
    }
    elapsed = Math.min(film.duration, position)
    draw(false)
    if (elapsed >= film.duration) {
      paused = true
      silence()
      update()
    } else frame = requestAnimationFrame(tick)
  }
  function seek(to, play = !paused) {
    stop()
    elapsed = to
    paused = !play || elapsed >= film.duration
    lastCue = -1
    start = performance.now() - to * 1000
    draw(true)
    update()
    if (!paused) frame = requestAnimationFrame(tick)
  }
  function toggle() {
    seek(elapsed === film.duration ? 0 : elapsed, paused)
  }
  container.onclick = (e) => {
    e.stopPropagation()
    const id = e.target.closest('button')?.dataset.film
    if (id === undefined) return
    switch (id) {
      case 'exit':
        close()
        break
      case 'play':
        toggle()
        break
      case 'replay':
        seek(0, true)
        break
      case 'cc':
        cc = !cc
        update()
        break
      case 'voice':
        read = !read
        if (read) seek(lastCue * shotLength, true)
        else {
          silence()
          update()
        }
        break
      case 'notes': {
        const dialog = $('dialog')
        if (dialog.open) dialog.close()
        else {
          if (!paused) toggle()
          dialog.showModal()
        }
        break
      }
      default:
        watch(films[Number(id)])
    }
  }
  document.addEventListener(
    'keydown',
    (e) => {
      if ($('dialog')?.open) return
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        close()
      }
      if (
        film &&
        e.code === 'Space' &&
        (!container.contains(e.target) ||
          e.target === control('play') ||
          e.target.matches('input'))
      ) {
        e.preventDefault()
        if (!e.repeat) toggle()
      }
    },
    { signal },
  )
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden && film && !paused) toggle()
    },
    { signal },
  )
  speech?.addEventListener('voiceschanged', voices, { signal })
  if (library) browse()
  else watch(films.find((f) => f.mode === mode || f.id === mode))
}
