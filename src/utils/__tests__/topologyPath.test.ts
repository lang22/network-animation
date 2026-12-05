import { TOPOLOGY_NODES } from '@/services/protocols/topology';
import { topologyPacketPosition } from '../topologyPath';

const node = (id: string) => TOPOLOGY_NODES.find(item => item.id === id)!;

describe('topologyPacketPosition', () => {
  it('starts at 主机 A and ends at Web 服务器', () => {
    const start = topologyPacketPosition(true, 47, 0);
    const end = topologyPacketPosition(true, 47, 1);

    expect(start.x).toBeCloseTo(node('hostA').x);
    expect(start.y).toBeCloseTo(node('hostA').y);
    expect(end.x).toBeCloseTo(node('webServer').x);
    expect(end.y).toBeCloseTo(node('webServer').y);
  });

  it('passes the gateway halfway', () => {
    const middle = topologyPacketPosition(true, 47, 0.5);

    expect(middle.x).toBeCloseTo(node('gateway').x);
    expect(middle.y).toBeCloseTo(node('gateway').y);
  });

  it('runs the other way for server-to-client packets', () => {
    expect(topologyPacketPosition(false, 47, 0).x).toBeCloseTo(node('webServer').x);
    expect(topologyPacketPosition(false, 47, 0.5).x).toBeCloseTo(node('gateway').x);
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
