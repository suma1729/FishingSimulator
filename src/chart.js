// Plan view is schematic. The marked bank coordinates come from the spot catalog.
export function terrain(deep, layer, spots, species, maxDepth) {
  const shore = deep
    ? 'M22 63 Q12 60 8 48 T17 23 Q25 15 34 31 Q47 42 51 24 Q56 18 62 33 Q69 37 74 13 Q85 4 91 23 L85 46 Q96 60 90 76 Q84 88 76 71 Q68 63 58 79 L40 92 Q30 90 34 76 Q34 69 22 63Z'
    : 'M23 67 C11 63 16 54 11 44 S15 22 21 24 Q27 25 31 16 C48 3 46 36 61 34 S80 17 89 37 Q95 47 84 54 Q79 57 85 64 T75 73 Q70 71 65 80 C58 89 45 85 49 76 Q49 67 34 76 Q26 82 23 67Z'
  const colors = ['#b2d7bf', '#85bcb3', '#67a8a6', '#4b9197', '#387d89', '#306b79']
  const contours = colors
    .slice(0, layer === 'Depth' ? 6 : 1)
    .map(
      (c, i) =>
        `<path d="${shore}" fill="${c}" stroke="#e9f4d4" stroke-width=".14" transform="translate(50 52) scale(${1 - i * 0.136}) translate(-50 -52)"/>`,
    )
    .join('')
  const areas = spots
    .map((s, i) => {
      const r = layer === 'Habitat' ? s.speciesWeights[species] * 13 : layer === 'Cover' ? 5 + s.cover * 9 : 0
      return `<ellipse cx="${s.x * 100}" cy="${s.z * 100}" rx="${r}" ry="${r * 0.9}" fill="${layer === 'Habitat' ? '#ffcd56' : i === 1 ? '#8f8276' : '#477943'}" opacity=".8"/>`
    })
    .join('')
  return `<defs>
<filter id="relief"><feTurbulence type="fractalNoise" baseFrequency=".17" numOctaves="5" seed="41"/><feColorMatrix values="0 0 0 0 .11 0 0 0 0 .26 0 0 0 0 .17 1.4 0 0 0 -.31"/></filter>
<filter id="bank" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".18" numOctaves="5" seed="9" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs>
<rect width="100" height="100" fill="#c6c89c"/>
<rect width="100" height="100" filter="url(#relief)"/>
<g fill="none" stroke="#faf0ce" stroke-width=".5" stroke-dasharray="1 1">
<path d="M-1 75 Q13 86 23 66 M42 0 Q57 9 60 33 M75 73 Q82 87 101 85"/>
</g>
<g filter="url(#bank)"><path d="${shore}" fill="none" stroke="#e6d9ac" stroke-width="4"/>${contours}${areas}</g>
${layer === 'Depth' ? '<g text-anchor="middle" fill="#e1f3e7" font-size="2.7" font-weight="700"><text x="50" y="54">' + maxDepth + ' m</text><text x="26" y="44">' + maxDepth / 2 + ' m</text><text x="76" y="48">' + maxDepth / 3 + ' m</text></g>' : ''}
<g transform="translate(7 11)" fill="#163a34"><path d="M0 -3 L-1.6 4 0 2 1.6 4Z"/><text y="-4" font-size="2.8" text-anchor="middle">N</text></g>`
}
