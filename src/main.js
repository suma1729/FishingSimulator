import { Expedition, readyToTravel } from './expedition.js'
import { destinations, newPlan, planning, logbook, recordRelease, artwork } from './plans.js'
import { REGIONS, PROFILES } from './regions.js'
import './expansion.css'
import { terrain } from './chart.js'
import '@fontsource-variable/manrope'
import '@fontsource/cormorant-garamond/latin-600.css'
import './style.css'
import {
  MISSIONS,
  MAPS,
  SPECIES,
  SPOTS,
  RODS,
  REELS,
  LINES,
  LEADERS,
  HOOKS,
  WEIGHTS,
  LANDING_KIT,
  RIGS,
  BAITS,
  validateConfiguration,
  defaultConfiguration,
  getAffinity,
} from './catalog.js'
import { icons, btn, icon, fish, bait, pad, clock, emblem } from './ui.js'
import { Session, clamp } from './sim.js'
import { play } from './play.js'
const root = document.querySelector('main')
const defaults = {
  cast: 'KeyC',
  jig: 'KeyJ',
  reel: 'Space',
  hook: 'KeyF',
  land: 'KeyE',
  setup: 'KeyT',
  help: 'KeyH',
  pause: 'Escape',
  left: 'KeyA',
  right: 'KeyD',
  up: 'KeyW',
  down: 'KeyS',
  faster: 'ArrowUp',
  slower: 'ArrowDown',
  tighten: 'Equal',
  loosen: 'Minus',
}
const prefs = {
  quality: 'high',
  sound: true,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  contrast: false,
  sensitivity: 1,
  gesture: 70,
  keys: { ...defaults },
  done: [],
  records: {},
  seen: {},
  assist: false,
  index: 0,
  ...JSON.parse(localStorage.stillwater1 || '{}'),
}
// Preserve a legacy binding even when J was previously used for another action.
if (!prefs.keys.jig)
  prefs.keys.jig = Array.from('JKLIGQZXYUBNRMPOVCATHWESDF', (c) => 'Key' + c).find(
    (code) => !Object.values(prefs.keys).includes(code),
  )
prefs.keys = { ...defaults, ...prefs.keys }
const save = () => (localStorage.stillwater1 = JSON.stringify(prefs))
let index = prefs.index,
  m,
  map,
  c,
  session,
  tab,
  selected = {},
  layer = 'Depth',
  species,
  zoom = 1,
  pan = [0, 0],
  screen,
  quick = false,
  audio
function sound(type) {
  if (!prefs.sound) return
  audio ??= new AudioContext()
  if (audio.state === 'suspended') audio.resume()
  const n = audio.sampleRate * (type === 'splash' ? 0.65 : 0.12),
    b = audio.createBuffer(1, n, audio.sampleRate),
    data = b.getChannelData(0)
  for (let i = 0; i < n; i++) data[i] = (Math.random() - 0.5) * Math.exp((-5 * i) / n) * 0.34
  const src = audio.createBufferSource(),
    filter = audio.createBiquadFilter()
  filter.frequency.value = type === 'splash' ? 850 : type === 'bite' ? 3400 : 480
  src.buffer = b
  src.connect(filter).connect(audio.destination)
  src.start()
}
function show(id, content, back = 'home') {
  window.onkeydown = null
  const scroll = screen === id ? window.scrollY : 0
  screen = id
  root.innerHTML =
    id === 'home'
      ? content
      : `<div class="wrap"><div class="top row">${btn(back, 'Back', 'arrow-left', 'flat')}${emblem}${btn('home', 'Main menu', '', 'flat')}</div>${content}</div>`
  icons()
  window.scrollTo(0, scroll)
}
function home() {
  session = null
  plan = null
  returnToPlan = false
  quick = false
  show(
    'home',
    `<section class="home"><div class="brand">${emblem}<h1>Stillwater</h1><div class="subtitle">Fishing Simulator</div><div class="actions">
 ${btn('start', prefs.started ? 'Continue' : 'Start fishing', 'play', 'primary')}${btn('grounds', 'Fishing grounds', 'map')}${btn('library', 'Field films', 'play')}${btn('journal', 'Field journal', 'book-open')}</div><div class="menuLinks">${btn('missions', 'Lake missions', 'fish', 'flat')}${btn('settings', 'Settings', 'settings', 'flat')}</div></div>
 <div class="foot row"><button data-action="sound" aria-label="Toggle sound" title="Sound ${prefs.sound ? 'on' : 'off'}">${icon(prefs.sound ? 'volume-2' : 'volume-x')}</button><span class="row">${icon('map-pin')}Reedwater Lake</span></div></section>`,
  )
}
let plan = null,
  returnToPlan = false
async function film(mode, after, force = false) {
  if (!force && prefs.seen[mode]) return after()
  screen = 'film'
  const { showFilms } = await import('./films.js')
  showFilms(
    root,
    mode,
    () => {
      if (mode !== 'library') {
        prefs.seen[mode] = true
        save()
      }
      after()
    },
    prefs,
  )
}
function grounds() {
  plan = null
  returnToPlan = false
  show('grounds', destinations())
}
function visit() {
  show('trip', planning(plan), 'grounds')
}
function journal(id = 'pike') {
  show('journal', logbook(prefs.records, id), returnToPlan ? 'visit' : 'home')
}
function choose(mode) {
  if (mode === 'shore') return film('shore', missions)
  plan = newPlan(mode)
  film(mode, visit)
}
function summary() {
  const s = session,
    win = s.won
  show(
    'report',
    `<section class="panel center"><small>${s.map.name} · ${clock(360 - s.left)} elapsed</small>
 <h2>${win ? 'Expedition complete' : 'Time’s up'}</h2><div class="paper">${artwork(s.m.id)}
 ${s.catches.map((f) => '<p>' + PROFILES[f.id].name + ' · ' + f.length + ' cm · Released</p>' + (f.id === 'marlin' ? `<strong class="trophy">${icon('trophy')} Bluewater trophy</strong><p>${clock(f.fightSeconds)} fight · ${f.maxLine} m of line out at peak</p>` : '')).join('') || 'No fish landed'}
 </div><p>${s.events.filter((e) => e.type === 'bite').length} takes · ${s.events.filter((e) => e.type === 'loss').length} lost · ${s.events.filter((e) => e.type === 'missNet').length} missed approaches</p>
 <p>${s.events.filter((e) => e.type === 'loss').at(-1)?.reason || s.site.clue} ${PROFILES[s.m.id].technique}</p>
 <div class="row bar">${btn('visit', 'Review plan')}${btn('journal', 'Field journal')}${btn('depart', 'Try again', 'rotate-ccw', 'primary')}</div></section>`,
    'grounds',
  )
}
async function depart() {
  if (!readyToTravel(plan)) return
  screen = 'game'
  session = new Expedition(plan)
  prefs.lastTrip = plan.mode
  prefs.started = true
  save()
  await play(root, session, prefs, sound, (a) => {
    if (a === 'released') {
      recordRelease(session, prefs)
      save()
      return
    }
    if (a === 'report') summary()
    else if (a === 'setup') visit()
    else home()
  })
}
function missions() {
  show(
    'missions',
    `<small>Mission selection · ${prefs.done.length} / 8 complete</small><h2>Missions</h2><div class="grid missions">${MISSIONS.map((o, i) => btn('mission:' + i, `<div class="paper">${fish(o.id)}</div><span><small>${pad(i + 1)} · ${MAPS[o.mapId].name}</small><b>${o.title}</b><br>${o.targetCount} × ${SPECIES[o.id].name}</span>${icon(prefs.done.includes(i) ? 'check' : 'chevron-right')}`)).join('')}</div>`,
  )
}
function brief(i) {
  session = null
  quick = false
  index = i
  m = MISSIONS[i]
  map = MAPS[m.mapId]
  species = m.id
  c = { ...defaultConfiguration(m.id), drag: 55 }
  selected = { Fish: species, 'Bait & lures': c.baitId }
  zoom = 1
  pan = [0, 0]
  const w = m.conditions
  show(
    'brief',
    `<section class="panel center"><small>Mission ${pad(i + 1)} / 08 · ${map.name}</small><h2>${m.title}</h2>
 <div class="paper split">${fish(m.id)}<div><small>Target catch</small><h3>${m.targetCount} × ${SPECIES[m.id].name}</h3><em>${SPECIES[m.id].scientificName}</em></div></div>
 <p>${m.briefing}</p><div class="row bar">${icon('sun')}${w.timeOfDay} · ${w.label} · ${w.temperatureC} °C ${icon('wind')}${w.windMps} m/s</div><div class="row bar">${icon('waves')}${index < 5 ? 'Moderately clear' : 'Mildly turbid'} · 0–${map.maxDepthM} m ${icon('clock')}${clock(m.durationSeconds)}</div>
 <p>${m.objective}</p>${btn('prepare', 'Prepare for mission ' + icon('arrow-right'), '', 'primary')}</section>`,
    'missions',
  )
}
const tabs = ['Map', 'Fish', 'Rods & tackle', 'Bait & lures', 'Setup']
const groups = { rodId: RODS, reelId: REELS, lineId: LINES, leaderId: LEADERS, hookId: HOOKS, rigId: RIGS }
const option = (items, id) =>
  Object.values(items)
    .map((o) => `<option value="${o.id}" ${o.id === id ? 'selected' : ''}>${o.name}</option>`)
    .join('')
const select = (key, label, items) =>
  `<label>${label}<select data-field="${key}">${option(items, c[key])}</select></label>`
function setup() {
  const result = validateConfiguration(c, m.id)
  return `<div class="split"><div class="grid">${select(
    'spotId',
    'Starting spot',
    map.spotIds.map((id) => SPOTS[id]),
  )}${Object.keys(groups)
    .map((k, i) =>
      k === 'hookId' && c.rigId === 'spin'
        ? '<label>Hook<p>Fitted to lure</p></label>'
        : select(k, ['Rod', 'Reel', 'Main line', 'Leader', 'Hook', 'Rig'][i], groups[k]),
    )
    .join('')}
 ${select('baitId', 'Bait or lure', BAITS)}${select(
   'variantId',
   'Size',
   BAITS[c.baitId].variants.map((v) => ({ ...v, name: v.name + ' · ' + v.massG + ' g' })),
 )}
 ${
   c.rigId !== 'spin'
     ? select(
         'weightId',
         'Float or weight',
         Object.values(WEIGHTS).filter((w) => w.rigs.includes(c.rigId)),
       )
     : ''
 }
 ${c.rigId === 'float' ? '<label>Float depth (m)<input type="number" step=".1" min=".15" max="4.5" data-field="floatDepthM" value="' + c.floatDepthM + '"></label>' : ''}
 <label>Reel drag · ${c.drag}%<input type="range" min="5" max="100" data-field="drag" value="${c.drag}"></label></div>
 <aside><div class="paper"><small>Selected presentation</small>${bait(c.baitId)}<strong>${BAITS[c.baitId].name}</strong><p>${BAITS[c.baitId].description}</p>Landing net & handling kit included</div>
 ${[...result.errors, ...result.warnings].map((x) => '<p class="warning">' + x + '</p>').join('')}
 <div class="row bar">${btn('reset', 'Starter kit', 'rotate-ccw')}<button class="primary" data-action="launch" ${result.valid ? '' : 'disabled'}>${quick ? (session.practice ? 'Apply changes' : 'Apply changes · 20 s') : 'Start fishing'}</button></div>${!quick && index === 0 && prefs.trained && result.valid ? btn('practice', 'Repeat free practice') : ''}</aside></div>`
}
function guide() {
  const isFish = tab === 'Fish',
    isBait = tab === tabs[3]
  const items = isFish
    ? map.speciesRoster.map((id) => SPECIES[id])
    : isBait
      ? Object.values(BAITS)
      : [...Object.values(groups).flatMap(Object.values), ...Object.values(WEIGHTS), LANDING_KIT]
  const item = items[selected[tab + 'Index']] || items.find((a) => a.id === selected[tab]) || items[0]
  const equipment = [
    ...Object.values(RODS),
    ...Object.values(REELS),
    ...Object.values(LINES),
    LEADERS.mono,
    LEADERS.abrasion,
    LEADERS.wire,
  ]
  function art(o) {
    if (isFish) return fish(o.id)
    if (isBait) return bait(o.id)
    if (o === LANDING_KIT) return icon('fish')
    if (o === RIGS.float || (o.rigs?.includes('float') && WEIGHTS[o.id] === o)) return bait('float')
    if (HOOKS[o.id] === o) return bait('hook')
    if (o === RIGS.spin) return bait('spinner_small')
    const n = o === LEADERS.none ? 8 : equipment.includes(o) ? equipment.indexOf(o) : 15
    return `<div class="bait gear" style="background-position:${((n % 4) * 100) / 3}% ${(Math.floor(n / 4) * 100) / 3}%"></div>`
  }
  return `<div class="split" style="grid-template-columns: minmax(210px,1fr) 2fr"><div class="list">${items.map((a, i) => btn('item:' + i, '<div class="paper">' + art(a) + '</div>' + a.name, '', a === item ? 'active' : '')).join('')}</div>
 <article class="paper"><small>Field guide · ${tab}</small><h3>${item.name}</h3><div style="max-width:380px;margin:auto">${art(item)}</div>
 ${isFish ? `<em>${item.scientificName} · Danish name · ${item.danishName}</em>` : ''}
 <p>${item.description}</p>
 ${item.maxCastG ? `<p>Cast weight · ${item.minCastG}–${item.maxCastG} g</p>` : ''}
 ${item.capacityM ? `<p>Spool · ${item.capacityM} m　Maximum drag · ${item.maxDragN} N</p>` : ''}
 ${
   isFish
     ? '<strong>Juvenile diet</strong><p>' +
       item.dietBySize.juvenile +
       '</p><strong>Local bait options</strong><p>' +
       Object.values(BAITS)
         .filter((b) => b.affinity[item.id] >= 0.5)
         .map((b) => b.name)
         .join(' · ') +
       '</p>'
     : ''
 }
 ${
   isFish
     ? ['diet', 'habitat', 'seasonalActivityNotes', 'commonAnglingMethods', 'comparison']
         .map(
           (k, i) =>
             '<strong>' +
             ['Diet', 'Habitat', 'Conditions', 'Methods', 'Identification'][i] +
             '</strong><p>' +
             item[k] +
             '</p>',
         )
         .join('')
     : isBait
       ? `<p>${item.rigs.map((id) => RIGS[id].name).join(' · ')}</p><strong>Likely local catches</strong><p>${
           map.speciesRoster
             .filter((id) => item.affinity[id] >= 0.5)
             .map((id) => SPECIES[id].name)
             .join(', ') || 'Limited suitability'
         }</p>`
       : '<p>' + (item.components?.join(' → ') || '') + '</p>'
 }
 <small>Sources</small>${item.sources.map((s) => '<a target="_blank" rel="noopener" href="' + s.url + '">' + s.name + '</a>').join(' · ')}<p>Lake populations and catch odds are fictional. Check local rules before fishing.</p></article></div>`
}
function chart() {
  const s = SPOTS[c.spotId],
    spots = map.spotIds.map((id) => SPOTS[id])
  return `<div class="split"><div class="map"><div id="plot" style="position:absolute;inset:0;transform:translate(${pan[0]}px,${pan[1]}px) scale(${zoom})"><svg class="chart" viewBox="0 0 100 100" preserveAspectRatio="none">
 ${terrain(index >= 5, layer, spots, species, map.maxDepthM)}</svg>
 ${spots.map((a, i) => `<button data-action="spot:${i}" class="pin ${a === s ? 'primary' : ''}" style="top:${a.z * 100}%;left:${a.x * 100}%">${icon('map-pin')}${i + 1}</button>`).join('')}</div>
 <div class="zoom row">${btn('minus', '', 'minus')}${btn('plus', '', 'plus')}</div></div>
 <aside><small>Map layers</small><div class="row tabs">${['Shore', 'Depth', 'Cover', 'Habitat'].map((l) => btn('layer:' + l, l, '', l === layer ? 'active' : '')).join('')}</div>
 ${
   layer === 'Habitat'
     ? '<select id="species">' +
       option(
         map.speciesRoster.map((id) => SPECIES[id]),
         species,
       ) +
       '</select>'
     : ''
 }
 <p>${{ Shore: 'Green forest · sand shoreline · blue lake', Depth: 'Light to dark blue · 0–' + map.maxDepthM + ' m', Cover: 'Green vegetation · brown rock', Habitat: 'Larger gold areas suggest better habitat. Fish move throughout the lake.' }[layer]}</p>
 <div class="paper"><small>Spot ${spots.indexOf(s) + 1} · ${s.depthMinM}–${s.depthMaxM} m</small><h3>${s.name}</h3>${s.description}<p>${s.clue}</p></div></aside></div>`
}
function prep(next = 'Map') {
  tab = next
  show(
    'prep',
    `<div class="bar row"><div><small>${m.title} · ${m.targetCount} × ${SPECIES[m.id].name}</small><h2>${map.name}</h2></div>${tab === 'Setup' ? '' : btn('tab:4', 'Review setup ' + icon('arrow-right'), '', 'primary')}</div>
 <nav class="tabs row">${tabs.map((t, i) => btn('tab:' + i, t, ['map', 'fish', 'fishing-rod', 'book-open', 'settings'][i], tab === t ? 'active' : '')).join('')}</nav><section class="panel">${tab === 'Map' ? chart() : tab === 'Setup' ? setup() : guide()}</section><p>${SPOTS[c.spotId].name} · ${RODS[c.rodId].name} · ${BAITS[c.baitId].name}</p>`,
    quick ? 'resume' : 'backBrief',
  )
  const el = document.querySelector('.map')
  if (el)
    el.onpointerdown = (e) => {
      if (e.target.closest('button')) return
      el.setPointerCapture(e.pointerId)
      el.onpointermove = (ev) => {
        pan = [clamp(pan[0] + ev.movementX, -220, 220), clamp(pan[1] + ev.movementY, -160, 160)]
        document.querySelector('#plot').style.transform =
          'translate(' + pan[0] + 'px,' + pan[1] + 'px) scale(' + zoom + ')'
      }
      el.onlostpointercapture = () => (el.onpointermove = null)
    }
}
function settings() {
  show(
    'settings',
    `<section class="panel center"><h2>Settings</h2><div class="grid">
 ${['sound', 'reduced', 'contrast', 'quality', 'assist'].map((k, i) => btn('pref:' + k, ['Sound', 'Reduced motion', 'High contrast labels', 'Graphics', 'Longer reel taps'][i] + ' · ' + (k === 'quality' ? prefs[k] : prefs[k] ? 'On' : 'Off'))).join('')}
 <label>Pointer sensitivity<input type="range" min=".4" max="2" step=".1" value="${prefs.sensitivity}" data-setting="sensitivity"></label><label>Upward flick threshold<input type="range" min="30" max="160" value="${prefs.gesture}" data-setting="gesture"></label></div>
 <small>Controls · select an action and press a key</small><p>Move to aim or angle the rod. Hold the left mouse button to cast. Flick up to hook. Scroll to adjust drag. Tap to reel. Longer taps reduce the number of presses needed at the same top speed.</p><div class="grid">${Object.entries(
   prefs.keys,
 )
   .map(([k, v]) => btn('bind:' + k, k + ' · ' + v.replace('Key', '')))
   .join(
     '',
   )}</div><div class="row bar">${btn('keys', 'Reset controls')}${btn('home', 'Done', 'check', 'primary')}</div></section>`,
  )
}
function report() {
  const s = session,
    events = (t) => s.events.filter((e) => e.type === t),
    casts = events('cast')
  if (s.won && !prefs.done.includes(index)) {
    prefs.done.push(index)
    save()
  }
  show(
    'report',
    `<section class="panel center"><small>${m.title} · ${clock(m.durationSeconds - s.left)} elapsed</small><h2>${s.won ? 'Mission complete' : 'Time’s up'}</h2>
 <div class="paper">${s.catches.map((f) => '<p>' + SPECIES[f.id].name + ' · ' + f.length + ' cm · ' + f.weight.toFixed(2) + ' kg · Released</p>').join('') || 'No fish landed'}<strong>${casts.length} casts · ${events('bite').length} bites · ${events('hook').length} hooked · ${events('loss').length} lost</strong></div>
 <p>${getAffinity(c.baitId, m.id, c.variantId) < 0.5 ? 'Your final bait has low appeal for this target.' : 'Your final bait suits this species.'} ${SPOTS[c.spotId].speciesWeights[m.id] < 0.5 ? 'Try a spot with better habitat.' : SPOTS[c.spotId].clue}</p>
 <p>${casts.length ? casts.filter((e) => e.feedback === 'Clean release').length + ' clean releases · ' + (casts.reduce((n, e) => n + e.error, 0) / casts.length).toFixed(1) + ' m average range error.' : ''} ${s.poor > s.wet * 0.45 ? 'Try changing speed or letting the bait settle.' : 'Even a good presentation may go unnoticed.'}</p>
 <p>${events('miss').length} missed takes · ${s.unsafe.toFixed(1)} s outside safe tension. ${events('loss').at(-1)?.reason || ''}</p>
 <div class="row bar">${btn('retry', 'Retry', 'rotate-ccw')}${btn('review', 'Review setup')}${index < 7 && s.won ? btn('mission:' + (index + 1), 'Next mission', 'arrow-right', 'primary') : btn('missions', 'Missions', 'map', 'primary')}</div></section>`,
  )
}
async function launch(resume = false) {
  screen = 'game'
  prefs.lastTrip = null
  prefs.index = index
  prefs.started = true
  save()
  const { depth, cover } = await import('./lake.js')
  if (!resume) {
    if (quick) {
      session.equip(c)
      session.event('setup', { ...c })
      if (!session.practice) session.left -= 20
    } else session = new Session(index, c, depth, index === 0 && !prefs.trained)
  }
  session.cover = cover
  session.paused = false
  quick = false
  await play(root, session, prefs, sound, (action) => {
    if (action === 'released') {
      recordRelease(session, prefs)
      save()
      return
    }
    if (action === 'trained') {
      prefs.trained = true
      save()
      return
    }
    if (action === 'setup') {
      quick = true
      c = { ...session.config, drag: session.drag }
      prep('Setup')
    } else if (action === 'report') report()
    else home()
  })
}
root.onchange = (e) => {
  const a = e.target,
    k = a.dataset.field
  if (a.dataset.plan) {
    const k = a.dataset.plan
    if (k === 'target' && a.value === 'marlin') plan.gear = 'marlin-troll'
    else if (k === 'target' && plan.target === 'marlin' && plan.gear === 'marlin-troll')
      plan.gear = REGIONS.sea.gear[REGIONS.sea.species.indexOf(a.value)].id
    plan[k] = a.type === 'checkbox' ? a.checked : a.value
    visit()
    return
  }
  if (a.dataset.setting) {
    prefs[a.dataset.setting] = +a.value
    save()
    return
  }
  if (a.id === 'species') {
    species = a.value
    prep(tab)
  }
  if (k) {
    c[k] = a.type === 'select-one' ? a.value : +a.value
    if (k === 'rigId') {
      c.weightId = Object.values(WEIGHTS).find((w) => w.rigs.includes(c.rigId))?.id
      c.hookId = c.rigId === 'spin' ? null : c.hookId || 'medium'
    }
    if (k === 'baitId') c.variantId = BAITS[a.value].defaultVariantId
    prep(tab)
  }
}
root.onclick = (e) => {
  const b = e.target.closest('button[data-action]')
  if (!b || screen === 'game') return
  const [a, k] = b.dataset.action.split(':'),
    i = +k
  sound('click')
  const actions = {
    backBrief: () => brief(index),
    home,
    missions,
    settings,
    sound: () => {
      prefs.sound = !prefs.sound
      save()
      home()
    },
    start: () => (prefs.lastTrip ? choose(prefs.lastTrip) : film('shore', () => brief(prefs.index))),
    grounds,
    choose: () => choose(k),
    visit,
    depart,
    journal: () => {
      returnToPlan = false
      journal(screen === 'report' && plan ? plan.target : 'pike')
    },
    profile: () => journal(k),
    study: () => {
      returnToPlan = true
      journal(plan.target)
    },
    library: () => film('library', home, true),
    marlinFilm: () => film('marlin', visit, true),
    intro: () => film(plan.mode, visit, true),
    waypoint: () => {
      plan.focus = i
      if (plan.mode === 'ice') {
        plan.route = REGIONS.ice.spots[i].closed ? [] : [i]
        plan.conditions = false
      } else if (plan.route.includes(i)) plan.route = plan.route.filter((v) => v !== i)
      else plan.route.push(i)
      visit()
    },
    mission: () => film('shore', () => brief(i)),
    prepare: () => prep(),
    tab: () => prep(tabs[i]),
    spot: () => {
      c.spotId = map.spotIds[i]
      prep()
    },
    layer: () => {
      layer = k
      prep()
    },
    plus: () => {
      zoom = Math.min(2, zoom + 0.25)
      prep()
    },
    minus: () => {
      zoom = Math.max(1, zoom - 0.25)
      pan = [0, 0]
      prep()
    },
    item: () => {
      const list = document.querySelector('.list')
      const pos = list.scrollTop
      selected[tab + 'Index'] = i
      prep(tab)
      document.querySelector('.list').scrollTop = pos
    },
    reset: () => {
      c = { ...defaultConfiguration(m.id), drag: 55 }
      prep(tab)
    },
    practice: () => {
      prefs.trained = false
      launch()
    },
    launch: () => launch(),
    resume: () => {
      c = { ...session.config }
      launch(true)
    },
    retry: () => launch(),
    review: () => prep('Setup'),
    pref: () => {
      prefs[k] = k === 'quality' ? (prefs[k] === 'low' ? 'high' : 'low') : !prefs[k]
      save()
      settings()
    },
    keys: () => {
      prefs.keys = { ...defaults }
      save()
      settings()
    },
    bind: () => {
      b.textContent = 'Press a key…'
      window.onkeydown = (ev) => {
        ev.preventDefault()
        const old = Object.keys(prefs.keys).find((a) => prefs.keys[a] === ev.code)
        if (old) prefs.keys[old] = prefs.keys[k]
        prefs.keys[k] = ev.code
        save()
        window.onkeydown = null
        settings()
      }
    },
  }
  actions[a]?.()
}
home()
