import React from 'react';

const Endpoint = ({ x, y, server = false }: { x: number; y: number; server?: boolean }) => (
  <g transform={`translate(${x} ${y})`} strokeWidth="1.65">
    {server ? <>
      <rect x="-12" y="-11" width="24" height="9" rx="2.5"/>
      <rect x="-12" y="2" width="24" height="9" rx="2.5"/>
      <path d="M-7-6.5h2M-7 6.5h2"/>
    </> : <>
      <rect x="-13" y="-11" width="26" height="18" rx="2.5"/>
      <path d="M0 7v5m-6 0H6"/>
    </>}
  </g>
);

const diagrams = {
  tcp: <>
    <Endpoint x={37} y={34}/><Endpoint x={247} y={34} server/>
    <path d="M66 16h152l-5-4m5 4-5 4M218 34H66l5-4m-5 4 5 4M66 52h152l-5-4m5 4-5 4"/>
    <text x="142" y="19">SYN</text><text x="142" y="37">SYN-ACK</text><text x="142" y="55">ACK</text>
  </>,
  congestion: <>
    <path opacity=".45" strokeDasharray="3 4" d="M20 15h244M20 35h244M20 55h244"/>
    <path fill="currentColor" opacity=".12" d="M20 55 60 51 84 43 105 27 139 12V40l49-23v24l63-23v37Z"/>
    <path strokeWidth="2" d="M20 55 60 51 84 43 105 27 139 12V40l49-23v24l63-23"/>
    {[ [60,51],[84,43],[105,27],[139,12],[139,40],[188,17],[188,41],[251,18] ].map(([x,y]) =>
      <circle key={x + '-' + y} cx={x} cy={y} r="2.8" fill="currentColor" />)}
  </>,
  http: <>
    <rect x="20" y="20" width="34" height="28" rx="4" strokeWidth="1.7"/>
    <path d="M20 28h34M25 24h1m3 0h1m3 0h1"/>
    <Endpoint x={247} y={34} server/>
    <path d="M68 22h150l-5-4m5 4-5 4M218 46H68l5-4m-5 4 5 4"/>
    <text x="142" y="25">GET /</text><text x="142" y="49">200 OK</text>
  </>,
  dns: <>
    <text x="52" y="38">example.com</text><text x="229" y="38">93.184.216.34</text>
    <path d="M96 34h23m-4-4 4 4-4 4m45-4h18l-4-4m4 4-4 4"/>
    <circle cx="139" cy="34" r="14"/><ellipse cx="139" cy="34" rx="6" ry="14"/>
    <path d="M125 34h28"/>
  </>,
  dhcp: <>
    <Endpoint x={37} y={34} server/>
    <path d="M60 34h152m-5-4 5 4-5 4M91 34v-19h25m-25 19v19h25"/>
    <circle cx="91" cy="34" r="2.5" fill="currentColor"/>
    <text x="143" y="18">.101</text><text x="143" y="37">.100</text><text x="143" y="56">.102</text>
    <Endpoint x={247} y={34}/>
  </>,
  arp: <>
    <Endpoint x={35} y={34}/>
    <path strokeDasharray="4 4" d="M60 33 196 10M60 34h136M60 35l136 23"/>
    {[10,34,58].map(y => <rect key={y} x="205" y={y-6} width="16" height="12" rx="2"/>)}
    <path d="M205 10h-8m8 24h-8m8 24h-8" />
    <text x="253" y="37">MAC</text>
    <path strokeWidth="2" d="M195 39Q147 72 83 40l4 8m-4-8 9-1"/>
  </>,
};

export type ProtocolId = keyof typeof diagrams;
export const ProtocolSketch = ({ id }: { id: ProtocolId }) => (
  <svg className="sketch" viewBox="0 0 284 68" fill="none" stroke="currentColor" strokeWidth="1.4"
    strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    {diagrams[id]}
  </svg>
);
