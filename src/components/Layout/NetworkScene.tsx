import React from 'react';

// The circuit traces and the moving highlights use the same isometric paths.
const routes = [
  'M142 157l62-31 97 49 48-24',
  'M346 156l91 46 94-47',
  'M395 145l96-48 51 26',
  'M147 148l-65 33-37-19-85 43',
  'M365 170l-125 63-72-36-96 48',
  'M318 151l-55-28 47-24-119-60',
  'M542 150l62 31 114-57',
  'M356 148l-72 36 114 57 116-58 97 48',
  'M569 100l55-28 56 28 94-47',
];

const NetworkScene = () => (
  <svg className="network-art" viewBox="0 0 680 270" fill="none" aria-hidden="true" strokeLinejoin="round">
    <defs>
      <linearGradient id="deck" x2="1" y2=".6">
        <stop stopColor="#20566c"/><stop offset=".5" stopColor="#123047"/><stop offset="1" stopColor="#081c32"/>
      </linearGradient>
      <linearGradient id="rim">
        <stop stopColor="#20ffdc"/><stop offset=".5" stopColor="#a4ffff"/><stop offset="1" stopColor="#359eff"/>
      </linearGradient>
      <linearGradient id="glass" x2=".2" y2="1">
        <stop stopColor="#7affea" stopOpacity=".65"/><stop offset=".54" stopColor="#00f4cc" stopOpacity=".1"/>
        <stop offset="1" stopColor="#00ffce" stopOpacity=".8"/>
      </linearGradient>
      <linearGradient id="blueGlass" x2="1" y2=".4">
        <stop stopColor="#00efd0" stopOpacity=".78"/><stop offset=".65" stopColor="#046fb5" stopOpacity=".38"/>
        <stop offset="1" stopColor="#1cbbff" stopOpacity=".8"/>
      </linearGradient>
      <radialGradient id="aura">
        <stop stopColor="#16fce3" stopOpacity=".45"/><stop offset="1" stopColor="#05cfc3" stopOpacity="0"/>
      </radialGradient>
      <pattern id="mesh" width="56" height="28" patternUnits="userSpaceOnUse">
        <path d="M0 0 56 28M56 0 0 28" stroke="#327596" strokeOpacity=".25" strokeWidth=".7"/>
        <circle cx="28" cy="14" r="1.15" fill="#4498ac" opacity=".6"/>
      </pattern>
      <filter id="shine" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation="3" result="blur"/>
        <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <g id="slab" stroke="#42b6d8" strokeWidth="1">
        <path fill="#0b3b4b" d="M-82 0v10L0 51l82-41V0"/>
        <path fill="#0c243d" d="M0 41v10l82-41V0"/>
        <path fill="url(#deck)" d="M0-41 82 0 0 41-82 0Z"/>
        <path d="M-70 2 0 37 70 2" stroke="url(#rim)" opacity=".65"/>
      </g>
      <g id="rack">
        <path d="M-45 0v17L0 40l45-23V0" fill="#123c54" stroke="#47cfe4"/>
        <path d="M0 23v17l45-23V0" fill="#0a203b" stroke="#3786c7"/>
        <path d="M-45 0 0-23 45 0 0 23Z" fill="url(#deck)" stroke="url(#rim)"/>
        <path d="m-38 10 14 7" stroke="#4cffe3" strokeWidth="2.5" filter="url(#shine)"/>
        <path d="m-18 20 2 1m2 1 2 1m2 1 2 1" stroke="#87faff" strokeWidth="2"/>
        <path d="m7 27 31-16" stroke="#3076ac" strokeWidth="5" strokeDasharray="1 2"/>
      </g>
      <g id="bit" stroke="#99fff5" strokeWidth=".9">
        <path d="M-7-4 0-8 7-4v8L0 8l-7-4Z" fill="#0cbbcf"/>
        <path d="M-7-4 0-8 7-4 0 0Z" fill="#86fff1"/>
        <path d="M-7-4 0 0v8l-7-4Z" fill="#25f7cc"/>
      </g>
    </defs>
    <path fill="url(#mesh)" d="M0 0h680v270H0z"/>
    <ellipse cx="345" cy="134" rx="240" ry="126" fill="url(#aura)" opacity=".46"/>
    {routes.map((path, i) => (
      <g key={path}>
        <path d={path} stroke={i % 2 ? '#267eb2' : '#1fbbbd'} strokeWidth="1.4"/>
        <path className="signal" style={{ animationDelay: `-${i * .72}s` }}
          d={path} stroke="url(#rim)" strokeWidth="2.3" strokeDasharray="24 178" filter="url(#shine)"/>
      </g>
    ))}
    <g fill="#55fbe7" filter="url(#shine)">
      {[[204,126],[437,202],[491,97],[604,181],[82,181],[240,233],[191,39],[398,241],[514,183],[624,72]].map(([x,y]) =>
        <ellipse key={x} cx={x} cy={y} rx="3.5" ry="2.2" />)}
    </g>
    <use href="#bit" x="238" y="141" filter="url(#shine)"/>
    <use href="#bit" x="468" y="184" filter="url(#shine)"/>
    <use href="#bit" x="287" y="86"/>
    <use href="#bit" x="581" y="212"/>
    <g transform="translate(348 151)">
      <use href="#slab" y="14"/>
      <path d="M-82 11 0 52 82 11" stroke="url(#rim)" strokeWidth="3" filter="url(#shine)"/>
      <use href="#slab"/>
      <path d="M-56 0 0 28 56 0 0-28Z" stroke="#53f8d0" fill="#017d80" opacity=".7"/>
      <ellipse rx="104" ry="60" fill="url(#aura)"/>
    </g>
    <g className="core" transform="translate(348 86)" stroke="url(#rim)" strokeWidth="1.6">
      <path d="M-49-24 0 0l49-24L0-48Z" fill="#35f7e4" fillOpacity=".27"/>
      <path d="M-49-24V30L0 55V0Z" fill="url(#glass)"/>
      <path d="M49-24V30L0 55V0Z" fill="url(#blueGlass)"/>
      <path d="M-49 30 0 6l49 24M0 6v-54" stroke="#80ffff" strokeDasharray="3 3" opacity=".6"/>
      <ellipse cy="4" rx="65" ry="59" fill="url(#aura)" stroke="none"/>
      <use href="#bit" transform="translate(0 4) scale(3.2)" filter="url(#shine)"/>
      <path d="M-49-24 0 0l49-24M0 0v55" stroke="#b2fff9" filter="url(#shine)"/>
    </g>
    <g transform="translate(544 135)">
      <use href="#slab" transform="scale(.74)"/>
      <use href="#rack" y="-33"/><use href="#rack" y="-55"/><use href="#rack" y="-77"/>
      <path d="m-25-77 25-13 25 13-25 13Z" stroke="#43bcd0" opacity=".7"/>
    </g>
    <g transform="translate(139 155)">
      <path d="M-56-6 13-41 66-13v5L-4 28-56 0Z" fill="#104766" stroke="#4fbfdd"/>
      <path d="M-56-6 13-41 66-13-4 22Z" fill="url(#deck)" stroke="url(#rim)"/>
      <path d="M-56-6-65-69 6-104l8 63Z" fill="#155176" stroke="url(#rim)" strokeWidth="2"/>
      <path d="M-51-12-58-66 1-96 8-42Z" fill="#061c30" stroke="#388cb9"/>
      <g transform="matrix(1 -.5 .12 1 -49 -60)" strokeWidth="2.3">
        <path d="M0 0 5 4 0 8m9 0h8M0 16h26m3 0h8M6 23h14M0 37h15" stroke="#60ffe0"/>
        <path d="M23 23h18M6 30h24" stroke="#459af9"/>
      </g>
      <path d="m-39-5 52-26 17 9L-21 4Z" stroke="#3dafc2" fill="#092138"/>
      <path d="m-33-5 46-23m-41 26 46-23M-22 1l46-23" stroke="#5fddeb" strokeDasharray="3 2"/>
      <path d="M-2 6 16-3l8 4-18 9Z" fill="#28728a" stroke="#50a9b7"/>
      <path d="M-4 22 66-13" stroke="#72ffff" strokeWidth="1.8"/>
    </g>
  </svg>
);

export default NetworkScene;
