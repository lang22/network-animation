import React from 'react';
import { devices, Visit, VisitEvent } from '@/services/protocols/visitService';
import { TOPOLOGY_LINKS, TOPOLOGY_NODES } from '@/services/protocols/topology';

const symbols: Record<string, React.ReactNode> = {
  hostA: <path d="M-13 6v-18h26V6M-17 9h34l-3 3h-28Z M-5-3h10"/>,
  switch: <path d="M-15-10h30v20h-30Zm5 7h19l-4-4M10 3H-9l4 4"/>,
  gateway: <path d="M-14-1h28v12h-28zM-10-1v-12M10-1v-12M-9 5h1m5 0h1M6 5h3M-5-8q5-5 10 0M-2-5q2-2 4 0"/>,
  localDns: <><circle r="11" cx="-2" cy="-2"/><path d="m6 6 8 8m-20-16h8m-4-4v8"/></>,
  webServer: <><circle r="14"/><ellipse rx="6" ry="14"/><path d="M-14 0h28"/></>,
  dhcpServer: <path d="M-13-12h26v10h-26zM-13 2h26v10h-26zM-8-7h2m-2 14h2"/>,
};
const desktop: Record<string, number[]> = {
  hostA: [78, 201], switch: [272, 201], gateway: [470, 201], webServer: [739, 201],
  dhcpServer: [272, 57], localDns: [470, 57], rootDns: [739, 26], tldDns: [739, 78], authDns: [739, 130],
};
const mobile: Record<string, number[]> = {
  hostA: [42, 207], switch: [128, 207], gateway: [215, 207], webServer: [311, 207],
  dhcpServer: [60, 70], localDns: [164, 70], rootDns: [301, 29], tldDns: [301, 82], authDns: [301, 135],
};

const connections = TOPOLOGY_LINKS.filter(link => devices[link.from] && devices[link.to]);
const hosts = new Map(TOPOLOGY_NODES.map(node => [node.id, node]));

interface MapProps {
  visit: Visit;
  event: VisitEvent;
  compact?: boolean;
}

export const VisitMap = ({ visit, event, compact }: MapProps) => {
  const layout = compact ? mobile : desktop;
  const coords = (id: string) => layout[id].join(',');
  const path = (ids: string[]) => ids.flatMap((id, i) => {
    const previous = ids[i - 1];
    if (compact && (id === 'dhcpServer' || previous === 'dhcpServer') && i > 0) {
      return ['112,70', coords(id)];
    }
    return [coords(id)];
  }).join(' ');
  const route = path(event.route);
  const color = event.lost ? '#ff877f' : 'var(--mint)';
  const description = event.route.map(id => devices[id]).join(' → ');
  return (
    <svg className={compact ? 'visit-map small' : 'visit-map wide'} role="img" aria-label={description}
      viewBox={compact ? '0 0 356 274' : '0 0 840 278'} fill="none">
      {!compact && <>
        <path d="M376 8v260" stroke="#31465a" strokeDasharray="3 6" />
        <text x="28" y="30" fill="#8096b0" fontSize="12" letterSpacing="2">局域网</text>
        <text x="397" y="30" fill="#8096b0" fontSize="12" letterSpacing="2">出口</text>
      </>}
      {connections.map(({ id, from, to }) =>
        <polyline key={id} points={path([from, to])} stroke="#374d65" strokeWidth="1.5" />)}
      {event.route.length > 1 && <>
        <polyline points={route} stroke={color} strokeWidth="2" opacity=".76" strokeDasharray="5 4" />
        <polyline className="visit-packet" points={route} pathLength="1" stroke={color}
          strokeLinecap="round" strokeWidth="9" strokeDasharray=".001 2"
          style={{ strokeDashoffset: event.lost ? 'calc(-.78 * var(--travel, 0))' : 'calc(-1 * var(--travel, 0))' }} />
      </>}
      {Object.entries(layout).map(([id, [x, y]]) => {
        const active = event.route.includes(id);
        const tone = active ? color : '#91acd0';
        const fill = active ? (event.lost ? '#3b222c' : '#103939') : '#142339';
        const ip = id === 'hostA' ? visit.lease && event.phase === 'DHCP' ? '0.0.0.0' : visit.ip : hosts.get(id)?.ip;
        const name = id === 'tldDns' ? visit.domain.slice(visit.domain.lastIndexOf('.')) + ' 顶级域' : devices[id];
        const radius = compact ? 20 : 24;
        const width = compact ? 94 : 138;
        return (
          <g key={id} transform={`translate(${x} ${y})`} textAnchor="middle">
            <title>{devices[id]} {ip}</title>
            {symbols[id] ? <>
              {active && <circle r={radius + 7} fill={color} opacity=".09" />}
              <rect x={-radius} y={-radius} width={radius * 2} height={radius * 2} rx="13"
                stroke={tone} strokeOpacity={active ? 1 : .42} fill={fill}/>
              <g stroke={tone} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                transform={compact ? 'scale(.78)' : undefined}>{symbols[id]}</g>
              <text y={radius + 20} fill={active ? tone : '#d3deec'} fontSize={compact ? 11 : 14}
                paintOrder="stroke" stroke="#0c1521" strokeWidth="4">{name}</text>
              <text y={radius + 36} fill="#96adc3" fontSize={compact ? 9 : 12} fontFamily="Consolas, monospace"
                paintOrder="stroke" stroke="#0c1521" strokeWidth="4">
                {ip || 'L2'}
              </text>
            </> : <>
              <rect x={-width / 2} y="-16" width={width} height="32" rx="8" stroke={tone} fill={fill} />
              <text y="4" fill={tone} fontSize={compact ? 11 : 13}>{name.length > 12 ? devices[id] : name}</text>
            </>}
          </g>
        );
      })}
    </svg>
  );
};
