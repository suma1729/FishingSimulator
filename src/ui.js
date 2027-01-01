import {
  createIcons,
  Map,
  Settings,
  Volume2,
  VolumeX,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Play,
  Check,
  Pause,
  Keyboard,
  Fish,
  BookOpen,
  Compass,
  Sun,
  Clock,
  Wind,
  Waves,
  FishingRod,
  Plus,
  Minus,
  CircleHelp,
  X,
  ChevronRight,
  Trophy,
  RotateCcw,
} from 'lucide'
export const icons = () =>
  createIcons({
    icons: {
      Map,
      Settings,
      Volume2,
      VolumeX,
      ArrowRight,
      ArrowLeft,
      MapPin,
      Play,
      Check,
      Pause,
      Keyboard,
      Fish,
      BookOpen,
      Compass,
      Sun,
      Clock,
      Wind,
      Waves,
      FishingRod,
      Plus,
      Minus,
      CircleHelp,
      X,
      ChevronRight,
      Trophy,
      RotateCcw,
    },
  })
export const icon = (n) => (n ? '<i data-lucide="' + n + '"></i>' : '')
export const btn = (action, label, i = '', cls = '') =>
  `<button data-action="${action}" class="${cls}">${icon(i)}${label}</button>`
export const fish = (id) => {
  const n = ['pike', 'perch', 'roach', 'bream', 'tench', 'rudd', 'zander', 'carp'].indexOf(id)
  return `<div class="fish" style="background-position:${(n % 2) * 100}% ${(Math.floor(n / 2) * 100) / 3}%"></div>`
}
export const bait = (id) => {
  const n = [
    'worm',
    'maggot',
    'caster',
    'bread',
    'corn',
    'pellet',
    'boilie',
    'spinner_small',
    'spinner_large',
    'spoon',
    'plug',
    'paddle',
    'jig',
    'float',
    'reel',
    'hook',
  ].indexOf(id)
  return `<div class="bait" style="background-position:${((n % 4) * 100) / 3}% ${(Math.floor(n / 4) * 100) / 3}%"></div>`
}
export const pad = (n) => String(n).padStart(2, '0')
export const clock = (t) => pad(Math.floor(Math.ceil(t) / 60)) + ':' + pad(Math.ceil(t) % 60)
export const emblem = `<svg viewBox="0 0 124 64" class="emblem" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">
<path d="M12 47C35 47 33 12 86 13L104 16 93 21 104 22C92 32 78 35 62 34Q39 34 31 48M17 46Q29 42 13 29Q27 29 32 39M45 25L45 14Q57 10 69 14M80 17Q76 26 84 31M67 28L56 40Q67 38 73 32M37 37Q58 20 80 22M8 49Q22 45 39 49T73 49T116 49M24 55Q35 53 48 56T81 55L102 54M53 60H73"/>
<circle cx="89" cy="19" r="1.4" fill="currentColor"/><path d="M44 30l1 .1m6-4 1 .1m6-4 1 .1m6-3 1 .1m5-2 1 .1M14 39l-5-3m29-9-3-5m57 19 3-4m6 6 6-2"/></svg>`
