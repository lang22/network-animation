import { TOPOLOGY_LINKS, TOPOLOGY_NODES } from '@/services/protocols/topology';
import { buildLinkPath, pointAtProgress, toPoints } from '../linkPath';

describe('buildLinkPath', () => {
  it('routes 主机 A → Web 服务器 through the switch and gateway', () => {
    const path = buildLinkPath(TOPOLOGY_NODES, TOPOLOGY_LINKS, 'hostA', 'webServer');

    expect(path.map(node => node.id)).toEqual(['hostA', 'switch', 'gateway', 'webServer']);
  });

  it('routes ARP broadcast via the switch', () => {
    const path = buildLinkPath(TOPOLOGY_NODES, TOPOLOGY_LINKS, 'hostA', 'hostB');

    expect(path.map(node => node.id)).toEqual(['hostA', 'switch', 'hostB']);
  });

  it('returns the node itself when from and to are the same', () => {
    const path = buildLinkPath(TOPOLOGY_NODES, TOPOLOGY_LINKS, 'hostA', 'hostA');

    expect(path.map(node => node.id)).toEqual(['hostA']);
  });

  it('returns an empty path when there is no link route', () => {
    expect(buildLinkPath(TOPOLOGY_NODES, [], 'hostA', 'webServer')).toEqual([]);
    expect(buildLinkPath(TOPOLOGY_NODES, [], 'nope', 'webServer')).toEqual([]);
  });
});

describe('pointAtProgress', () => {
  const points = toPoints(buildLinkPath(TOPOLOGY_NODES, TOPOLOGY_LINKS, 'hostA', 'webServer'));
  const node = (id: string) => TOPOLOGY_NODES.find(item => item.id === id)!;
  const distance = (a: string, b: string) => Math.hypot(node(a).x - node(b).x, node(a).y - node(b).y);
  const total = distance('hostA', 'switch') + distance('switch', 'gateway') + distance('gateway', 'webServer');

  it('starts and ends at the endpoints', () => {
    expect(pointAtProgress(points, 0)).toEqual({ x: 10, y: 50 });
    expect(pointAtProgress(points, 1)).toEqual({ x: node('webServer').x, y: node('webServer').y });
  });

  it('reaches the switch and gateway at their share of the distance', () => {
    const atSwitch = pointAtProgress(points, distance('hostA', 'switch') / total);
    const atGateway = pointAtProgress(points, (distance('hostA', 'switch') + distance('switch', 'gateway')) / total);

    expect(atSwitch.x).toBeCloseTo(node('switch').x, 0);
    expect(atGateway.x).toBeCloseTo(node('gateway').x, 0);
  });

  it('clamps progress outside 0..1', () => {
    expect(pointAtProgress(points, -1)).toEqual({ x: 10, y: 50 });
    expect(pointAtProgress(points, 2)).toEqual({ x: node('webServer').x, y: node('webServer').y });
  });
});
