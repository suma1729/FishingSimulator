import { REGIONS, PROFILES } from './regions.js'
import { harbor, readyToTravel } from './expedition.js'
import { btn, fish, icon } from './ui.js'

export const artwork = (id) =>
  id === 'marlin'
    ? '<div class="marlinPlate" role="img" aria-label="Atlantic blue marlin"></div>'
    : ['mahi', 'wahoo', 'blackfin'].includes(id)
      ? `<div class="oceanFish ${id}"></div>`
      : fish(id)
export function newPlan(mode) {
  const region = REGIONS[mode]
  return { mode, target: region.species[0], gear: region.gear[0].id, route: [], focus: 0 }
}
export function destinations() {
  return `<small>Choose your water</small><h2>Fishing grounds</h2><div class="destinations">${['shore', 'sea', 'ice'].map((mode, i) => `<button class="destination" data-action="choose:${mode}"><div class="landscape ${mode}"></div><div><small>${['Northern Europe', 'Florida Keys · Summer', 'Finland · Winter'][i]}</small><h3>${['From the bank', 'Offshore', 'On the ice'][i]}</h3><p>${['Read the water, cast and land eight freshwater species.', 'Troll the Florida Straits for Atlantic blue marlin and other big fish.', 'Check access, drill a hole and jig beneath the ice.'][i]}</p><strong class="row">${['Choose a mission', 'Plot a route', 'Visit the lake'][i]} ${icon('arrow-right')}</strong></div></button>`).join('')}</div>`
}
export function chartMarkup(mode, route, position = null) {
  const ice = mode === 'ice',
    spots = REGIONS[mode].spots
  const points = [...(ice ? [] : [harbor]), ...route.map((i) => spots[i])]
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" class="seaChart" aria-hidden="true">
 <rect width="100" height="100" fill="${ice ? '#c2dad8' : '#205b72'}"/>
 ${Array.from({ length: 6 }, (_, i) => (ice ? `<ellipse cx="57" cy="50" rx="${52 - i * 7}" ry="${54 - i * 7}" transform="rotate(-25 57 50)" fill="#5083a2" fill-opacity=".12" stroke="#fafff8" stroke-opacity=".48" stroke-width=".28"/>` : `<path d="M-5 ${-44 + i * 10} Q${66 - i * 7} ${10 + i * 8} ${86 - i * 9} 112 H-5Z" fill="#58d2c1" fill-opacity=".15" stroke="#9cdbde" stroke-width=".17"/>`)).join('')}
 <path fill="${ice ? '#607c73' : '#c3c99e'}" d="${ice ? 'M0 0H44L29 5 18 14 20 24 6 36 0 53Z M100 49L91 56 93 66 81 83 63 94 44 100H100Z' : 'M0 50 L4 65 9 70 8 81 17 89 21 98 30 100H0Z'}"/>
 <path d="M0 25H100M0 50H100M0 75H100M25 0V100M50 0V100M75 0V100" fill="none" stroke="#fff" opacity=".22" stroke-width=".23" stroke-dasharray="1 1"/>
 ${ice ? '' : '<circle cx="9" cy="84" r="1.5" fill="#fff"/><text x="9" y="92" font-size="3" fill="#18332d">Port</text>'}
 <polyline fill="none" stroke="#ffe096" stroke-width=".85" stroke-dasharray="2 1" points="${points.map((p) => p.x + ',' + p.y).join(' ')}"/>
 ${position ? points.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="2" fill="#f3d09a"/>`).join('') + `<circle cx="${position.x}" cy="${position.y}" r="4" fill="white" stroke="#063145" stroke-width="1"/>` : ''}</svg>`
}
export function planning(plan) {
  const r = REGIONS[plan.mode],
    ice = plan.mode === 'ice',
    gear = r.gear.find((g) => g.id === plan.gear),
    focus = r.spots[plan.focus]
  const choose = (k, options, val) =>
    `<select data-plan="${k}">${options.map((o) => `<option value="${o.id}" ${val === o.id ? 'selected' : ''}>${o.name}</option>`).join('')}</select>`
  const list = plan.route.map((i) => r.spots[i].name).join(' → ')
  return `<div class="row bar"><div><small>${r.season} · 6 minutes · Release only</small><h2>${r.name}</h2></div><div class="row">${btn('study', 'Target guide', 'book-open')}${plan.target === 'marlin' ? btn('marlinFilm', 'Watch the marlin film', 'play') : btn('intro', 'Watch film', 'play')}</div></div>
 <div class="split planner"><div class="panel"><h3>${ice ? 'Choose a fishing area' : 'Plot your course'}</h3>
 <p>${ice ? 'Fictional access only. Conditions vary across natural ice. No single hole or game check proves it safe. Follow local authorities and go with an experienced adult.' : 'Select stops in order. The skipper follows the route and circles or drifts at each stop. Select a stop again to remove it.'}</p>
 <div class="expMap">${chartMarkup(plan.mode, plan.route)}${r.spots.map((s, i) => `<button style="left:${s.x}%;top:${s.y}%" data-action="waypoint:${i}" aria-pressed="${plan.route.includes(i)}" class="${plan.route.includes(i) ? 'primary' : ''}">${s.closed ? 'Closed · ' : plan.route.includes(i) ? (ice ? '✓ ' : plan.route.indexOf(i) + 1 + ' · ') : ''}${s.name}<span>${s.depth} m</span></button>`).join('')}</div>
 <small>${list || 'No stop selected'}</small><b>${focus.name} · ${focus.depth} m</b><p>${focus.description} ${focus.clue}</p></div>
 <div class="panel"><div class="paper">${artwork(plan.target)}</div><div class="row bar"><label>Target${choose(
   'target',
   r.species.map((id) => PROFILES[id]),
   plan.target,
 )}</label><label>Tackle${choose('gear', r.gear, plan.gear)}</label></div>
 <p>${gear.description}</p>
 ${plan.target === 'marlin' ? `<small>Trophy challenge · Release alongside</small><p>${plan.gear !== 'marlin-troll' ? 'Select the heavy marlin trolling rig before boarding.' : 'Try Bluewater Seam. Rest during long runs and recover line between jumps.'}</p>` : ''}
 ${
   ice
     ? `<small>Access point · Check before leaving</small>${[
         ['conditions', 'Guide checked local notices and changing conditions'],
         ['adult', 'Experienced adult will supervise the whole trip'],
         ['kit', 'Guide checked flotation, ice picks and rescue gear'],
       ]
         .map(
           ([key, title]) =>
             `<label class="check"><input type="checkbox" data-plan="${key}" ${plan[key] ? 'checked' : ''}>${title}</label>`,
         )
         .join('')}`
     : `<p>${r.safety.slice(0, 2).join(' ')}</p>`
 }
 <button data-action="depart" class="primary" ${readyToTravel(plan) ? '' : 'disabled'}>${ice ? 'Go to the ice' : 'Board the boat'} ${icon('arrow-right')}</button>
 <details><summary>Trip notes and sources</summary>${r.safety.map((t) => '<p>' + t + '</p>').join('')}${links(r)}</details></div></div>`
}
function links(p) {
  return p.sources.map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join(' · ')
}
export function logbook(records, id) {
  const p = PROFILES[id],
    rec = records[id]
  return `<small>${Object.keys(records).length} / ${Object.keys(PROFILES).length} discovered · Release log</small><h2>Field journal</h2>
 <section class="split book"><div class="list">${Object.values(PROFILES)
   .map((f) =>
     btn(
       'profile:' + f.id,
       '<span class="paper">' + artwork(f.id) + '</span>' + f.name + (records[f.id] ? icon('check') : ''),
       '',
       id === f.id ? 'active' : '',
     ),
   )
   .join('')}</div>
 <article class="paper"><small>${p.scientificName}</small><h3>${p.name}</h3><div style="max-width:380px;margin:auto">${artwork(id)}</div>
 ${rec && id === 'marlin' ? `<strong class="trophy">${icon('trophy')} Bluewater trophy</strong>` : ''}
 <div class="entry">${rec ? `${rec.count} released · Longest ${rec.length} cm · ${rec.weight.toFixed(2)} kg<br>${rec.place}` : 'Undiscovered · Release this fish to record a best'}</div>
 <small>Simulated catch range · ${p.min}–${p.max} cm</small>
 ${['identification', 'range', 'season', 'habitat', 'diet', 'behavior', 'technique', 'handling']
   .filter((k) => p[k])
   .map((k) => `<p><b>${k[0].toUpperCase() + k.slice(1)}</b>　${p[k]}</p>`)
   .join('')}
 <small>Sources</small>${links(p)}</article></section>`
}
export function recordRelease(s, prefs) {
  const f = s.catches.at(-1),
    old = prefs.records[f.id]
  const place = s.map.name + ' · ' + (s.site || s.e.spot).name
  const best = !old || old.length < f.length ? { length: f.length, weight: f.weight, place } : old
  prefs.records[f.id] = { ...best, count: (old?.count || 0) + 1 }
}
