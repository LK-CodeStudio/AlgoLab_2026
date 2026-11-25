// Own SVG icons and illustrations (no external files).
(function () {
  'use strict';
  const P = {
    home: '<path d="M3 11.5 12 4l9 7.500M5.500 10v10h13V10"/><path d="M10 20v-6h4v6"/>',
    course: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11.500V16c3 3 9 3 12 0v-4.500M22 9v6"/>',
    algo: '<circle cx="12" cy="6" r="3"/><circle cx="5" cy="18" r="3"/><circle cx="19" cy="18" r="3"/><path d="m10.500 8.500-4 7M13.500 8.500l4 7"/>',
    lab: '<path d="M9 3h6M10 3v6l-5.500 9.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 15h9"/>',
    compare: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
    chart: '<path d="M4 4v16h16"/><path d="M8 16v-4M12.500 16V8M17 16v-6"/>',
    saved: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.500h6V4M9 10h6M9 14h6"/>',
    gear: '<circle cx="12" cy="12" r="3.200"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>',
    search: '<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
    sort: '<path d="M7 20V5M3.500 8.500 7 5l3.500 3.500M17 4v15M13.500 15.500 17 19l3.500-3.500"/>',
    graph: '<circle cx="5" cy="17" r="2.500"/><circle cx="12" cy="6" r="2.500"/><circle cx="19" cy="15" r="2.500"/><path d="m6.500 15 4-7M13.500 8l4 5M7.500 17l9-1.500"/>',
    cube: '<path d="m12 2.500 8.500 4.800v9.400L12 21.500l-8.500-4.800V7.300zM3.500 7.300 12 12l8.500-4.700M12 12v9.500"/>',
    ring: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="4" r="2"/><circle cx="19" cy="16" r="2"/><circle cx="5" cy="16" r="2"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.6.500 1 1.300 1 2h5c0-.7.4-1.500 1-2A6 6 0 0 0 12 3z"/>',
    first: '<path d="M6 5v14M19 5l-9 7 9 7z"/>', prev: '<path d="M11 5 3 12l8 7zM21 5l-8 7 8 7z"/>',
    next: '<path d="m13 5 8 7-8 7zM3 5l8 7-8 7z"/>', last: '<path d="M18 5v14M5 5l9 7-9 7z"/>',
    play: '<path d="M7 4.500 19 12 7 19.500z"/>', pause: '<path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/>'
  };
  const icon = name => `<svg class="ic ${/first|prev|next|last|play|pause/.test(name) ? 'solid' : ''}" viewBox="0 0 24 24" aria-hidden="true">${P[name] || P.algo}</svg>`;

  const rings = (cx, cy) => [150, 115, 80].map((r, i) => `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * .28}" fill="none" stroke="url(#gLine)" stroke-width="${1 + i * .5}" opacity="${.35 + i * .2}"/>`).join('');
  const spark = pts => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8fd4ff" filter="url(#glow)"/>`).join('');

  const laptop = () => `<svg class="art" viewBox="0 0 340 220" aria-hidden="true">${rings(170, 170)}
    <ellipse cx="170" cy="172" rx="120" ry="30" fill="url(#gHalo)"/>
    <path d="M92 38 248 22l14 112-154 22z" fill="#10153d" stroke="url(#gLine)" stroke-width="4" stroke-linejoin="round"/>
    <path d="M102 47 239 33l11 92-135 19z" fill="url(#gScreen)"/>
    <path d="m158 73-18 17 20 14M188 70l20 13-17 18M180 66l-12 45" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)"/>
    <path d="m108 156 154-22 36 28-160 32z" fill="url(#gBase)" stroke="#8c7bff" stroke-width="1.500"/>
    <path d="m142 164 110-18 16 12-112 20z" fill="#0d1238" opacity=".75"/>
    ${spark([[40, 60, 3], [300, 45, 2.500], [315, 130, 3.500], [55, 150, 2]])}</svg>`;

  const magnifier = () => `<svg class="art small" viewBox="0 0 220 130" aria-hidden="true">${rings(100, 92)}
    <path d="m128 80 44 34" stroke="url(#gBase)" stroke-width="17" stroke-linecap="round"/>
    <circle cx="100" cy="56" r="44" fill="url(#gScreen)" stroke="url(#gLine)" stroke-width="8"/>
    <text x="100" y="68" text-anchor="middle" style="font-size:34px;font-weight:700">Aa</text>
    ${spark([[28, 30, 2.500], [190, 40, 3], [180, 90, 2]])}</svg>`;

  const server = (x, y) => `<g transform="translate(${x} ${y})"><path d="m0 12 24-12 24 12v36L24 60 0 48z" fill="url(#gBase)" stroke="#9fb4ff" stroke-width="1.200"/>
    <path d="m0 12 24 12 24-12M24 24v36" fill="none" stroke="#9fb4ff" stroke-width="1.200"/>${[28, 38].map(d => `<path d="m5 ${d} 14 7" stroke="#8fe9ff" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>`;
  const servers = () => `<svg class="art small" viewBox="0 0 260 130" aria-hidden="true">${rings(130, 90)}${server(106, 4)}${server(42, 46)}${server(172, 42)}${spark([[25, 40, 2.500], [238, 30, 3]])}</svg>`;
  const flask = () => `<svg class="art small" viewBox="0 0 220 130" aria-hidden="true">${rings(110, 100)}
    <path d="M94 14h32M100 14v30L68 100q-4 12 9 12h66q13 0 9-12L120 44V14" fill="#161c52" stroke="url(#gLine)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M82 80h56l12 22q3 6-5 6H75q-8 0-5-6z" fill="url(#gScreen)"/>${spark([[100, 90, 4], [122, 68, 3], [108, 52, 2], [40, 50, 2.500], [180, 35, 3]])}</svg>`;

  // Available thumbnails; each algorithm picks one with its `thumb` field.
  const dot = (x, y, c = '#4f7dff') => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/>`;
  const box = (x, y, c, w = 26, h = 18) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`;
  const link = d => `<path d="${d}" stroke="#7f8cff" stroke-width="2" fill="none" opacity=".8"/>`;
  const split = last => box(62, 4, '#ffa24a') + link('M75 22 38 38M75 22v16M75 22l37 16') + box(22, 38, '#2e90fa', 30) + box(60, 38, '#ffa24a', 30) + box(98, 38, last, 30);
  const THUMBS = {
    columns: () => [18, 34, 26, 46, 30, 52, 38].map((h, i) => box(18 + i * 17, 60 - h, i % 3 === 2 ? '#8b4dff' : '#2e90fa', 11, h)).join(''),
    merge: () => split('#ffa24a'),
    quick: () => split('#c24dff'),
    graph: () => link('M20 44 52 14 88 30 124 12M20 44 68 52 88 30 130 48 68 52 52 14') + dot(20, 44) + dot(52, 14, '#8b4dff') + dot(88, 30) + dot(124, 12, '#22c3ee') + dot(68, 52, '#22c3ee') + dot(130, 48, '#8b4dff'),
    tree: () => link('M75 12 42 34M75 12l33 22M42 34 24 54M42 34l18 20M108 34l18 20') + dot(75, 12, '#22c3ee') + dot(42, 34) + dot(108, 34) + dot(24, 54, '#8b4dff') + dot(60, 54, '#8b4dff') + dot(126, 54, '#8b4dff'),
    layers: () => [0, 1, 2].map(i => `<path d="m75 ${6 + i * 15} 42 12-42 12-42-12z" fill="${['#b07bff', '#7b5cff', '#3f6fe8'][i]}" stroke="#cfd6ff" stroke-width=".8"/>`).join(''),
    ring: () => '<circle cx="75" cy="32" r="24" fill="none" stroke="#7f8cff" stroke-width="3"/>' + dot(75, 8, '#8b4dff') + dot(99, 32, '#22c3ee') + dot(75, 56, '#c24dff') + dot(51, 32),
    search: () => [0, 1, 2, 3].map(i => box(14 + i * 24, 36, i === 2 ? '#8b4dff' : '#2b3a8c', 20, 20)).join('') + '<circle cx="112" cy="26" r="17" fill="#22c3ee22" stroke="#22c3ee" stroke-width="5"/><path d="m124 38 15 15" stroke="#22c3ee" stroke-width="7" stroke-linecap="round"/>',
    transform: () => box(16, 10, '#2b3a8c', 46, 44) + link('M66 32h18m-7-7 7 7-7 7') + box(88, 10, '#6a35e0', 46, 44) + dot(39, 32, '#22c3ee') + dot(111, 32, '#fff')
  };
  const thumb = a => `<svg class="thumb" viewBox="0 0 150 64" aria-hidden="true">${(THUMBS[a.thumb] || THUMBS.transform)()}</svg>`;

  globalThis.Art = { icon, laptop, magnifier, servers, flask, thumb };
})();
