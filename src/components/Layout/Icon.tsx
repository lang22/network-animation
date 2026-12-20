import React from 'react';

const paths = {
  grid: 'M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm10 1a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1ZM3 15a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Zm11 0a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1Z',
  star: 'm12 2 3.1 6.35 7 1.02-5.05 4.94 1.2 6.96L12 18l-6.25 3.27 1.2-6.96L1.9 9.37l7-1.02Z',
  book: 'M12 6C9 4 6 4 2 4.5V19c4-.5 7-.5 10 1.5C15 18.5 18 18.5 22 19V4.5C18 4 15 4 12 6Zm0 0v14.5',
  search: 'M17 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  close: 'm6 6 12 12M6 18 18 6',
  layers: 'm12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
  arrow: 'M3 12h17m-6-6 6 6-6 6',
  back: 'M21 12H4m6 6-6-6 6-6',
  tcp: 'M3 7h17l-4-4m5 14H4l4 4M3 7v3m18 7v-3',
  congestion: 'M3 3v17h18M6 15l5-6 4 3 6-8',
  http: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2c-5.5 5-5.5 15 0 20 5.5-5 5.5-15 0-20Z',
  dns: 'M9 3h6v5H9zM3 16h6v5H3zm12 0h6v5h-6zM12 8v4M6 16v-4h12v4',
  dhcp: 'M4 3h16a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm0 11h16a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1ZM7 6.5h.2M7 17.5h.2',
  arp: 'M12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM8 7.5a6 6 0 0 0 0 9m8 0a6 6 0 0 0 0-9M5 4a10.7 10.7 0 0 0 0 16m14 0a10.7 10.7 0 0 0 0-16',
  controls: 'M4 7h4m5 0h7M4 17h8m5 0h3M13 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm4 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  file: 'M5 2h9l5 5v15H5ZM14 2v6h5M9 12h6m-6 4h6',
};

export const Icon = ({ name, size = 18, filled = false }: {
  name: keyof typeof paths;
  size?: number;
  filled?: boolean;
}) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
    fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round">
    <path d={paths[name]} />
  </svg>
);
