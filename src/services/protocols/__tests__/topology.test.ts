import {
  INTERNET_ZONE, LAN_ZONE, TOPOLOGY_LINKS, TOPOLOGY_ZONES, topologyNodes,
} from '../topology';
import { DNS_NODES } from '../dnsService';
import { DHCP_NODES } from '../dhcpService';
import { ARP_NODES } from '../arpService';

describe('topology', () => {
  it('is shared by DNS / DHCP / ARP', () => {
    const ids = topologyNodes().map(node => node.id);

    expect(DNS_NODES.map(node => node.id)).toEqual(ids);
    expect(DHCP_NODES.map(node => node.id)).toEqual(ids);
    expect(ARP_NODES.map(node => node.id)).toEqual(ids);
  });

  it('has the LAN and internet zones', () => {
    expect(TOPOLOGY_ZONES.map(zone => zone.id)).toEqual(['lan', 'internet']);
    expect(TOPOLOGY_ZONES[0].label).toContain('局域网');
    expect(TOPOLOGY_ZONES[1].label).toContain('互联网');
  });

  it('handles every id used by the protocol scripts', () => {
    const ids = new Set(topologyNodes().map(node => node.id));

    expect(ids.has('hostA')).toBe(true);
    expect(ids.has('hostB')).toBe(true);
    expect(ids.has('dhcpServer')).toBe(true);
    expect(ids.has('gateway')).toBe(true);
    expect(ids.has('localDns')).toBe(true);
    expect(ids.has('authDns')).toBe(true);
    expect(ids.has('webServer')).toBe(true);
  });

  it('connects devices with links that reference real nodes', () => {
    const ids = new Set(topologyNodes().map(node => node.id));

    expect(TOPOLOGY_LINKS.length).toBeGreaterThanOrEqual(6);
    for (const link of TOPOLOGY_LINKS) {
      expect(ids.has(link.from)).toBe(true);
      expect(ids.has(link.to)).toBe(true);
    }
    expect(TOPOLOGY_LINKS.some(link => link.kind === 'wan')).toBe(true);
  });

  it('places the gateway between the LAN and the internet', () => {
    const gateway = topologyNodes().find(node => node.id === 'gateway');

    expect(gateway).toBeDefined();
    expect(gateway!.x).toBeGreaterThan(LAN_ZONE.x + LAN_ZONE.w / 2);
    expect(gateway!.x).toBeLessThan(INTERNET_ZONE.x);
  });

  it('returns fresh copies so pages cannot mutate the shared nodes', () => {
    const first = topologyNodes();
    first[0].label = 'mutated';

    expect(topologyNodes()[0].label).not.toBe('mutated');
  });

  it('keeps every node inside the canvas', () => {
    for (const node of topologyNodes()) {
      expect(node.x).toBeGreaterThan(0);
      expect(node.x).toBeLessThan(100);
      expect(node.y).toBeGreaterThan(0);
      expect(node.y).toBeLessThan(100);
    }
  });
});
