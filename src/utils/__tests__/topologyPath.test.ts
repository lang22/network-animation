import { TOPOLOGY_NODES } from '@/services/protocols/topology';
import { tcpLinkRoute, tcpRouteLength, topologyPacketPosition } from '../topologyPath';

const node = (id: string) => TOPOLOGY_NODES.find(item => item.id === id)!;
const distance = (a: string, b: string) => Math.hypot(node(a).x - node(b).x, node(a).y - node(b).y);

describe('topologyPacketPosition', () => {
  it('follows the links 主机 A → 交换机 → 网关 → Web 服务器', () => {
    expect(tcpLinkRoute()).toEqual(['hostA', 'switch', 'gateway', 'webServer']);
  });

  it('starts at 主机 A and ends at Web 服务器', () => {
    const start = topologyPacketPosition(true, 47, 0);
    const end = topologyPacketPosition(true, 47, 1);

    expect(start.x).toBeCloseTo(node('hostA').x);
    expect(start.y).toBeCloseTo(node('hostA').y);
    expect(end.x).toBeCloseTo(node('webServer').x);
    expect(end.y).toBeCloseTo(node('webServer').y);
  });

  it('passes the switch and then the gateway', () => {
    const total = tcpRouteLength();
    const atSwitch = topologyPacketPosition(true, 47, distance('hostA', 'switch') / total);
    const atGateway = topologyPacketPosition(
      true,
      47,
      (distance('hostA', 'switch') + distance('switch', 'gateway')) / total,
    );

    expect(atSwitch.x).toBeCloseTo(node('switch').x, 0);
    expect(atGateway.x).toBeCloseTo(node('gateway').x, 0);
  });

  it('runs the same route backwards for server-to-client packets', () => {
    expect(topologyPacketPosition(false, 47, 0).x).toBeCloseTo(node('webServer').x);
    expect(topologyPacketPosition(false, 47, 1).x).toBeCloseTo(node('hostA').x);
  });

  it('separates tracks mid-flight and converges at both ends', () => {
    const handshakeLane = topologyPacketPosition(true, 14, 0.5);
    const dataLane = topologyPacketPosition(true, 56, 0.5);

    expect(handshakeLane.y).toBeLessThan(dataLane.y);
    // 两端收敛回节点本身
    expect(topologyPacketPosition(true, 14, 0).y).toBeCloseTo(node('hostA').y);
    expect(topologyPacketPosition(true, 14, 1).y).toBeCloseTo(node('webServer').y);
  });
});
