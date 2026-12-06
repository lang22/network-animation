// TCP 报文在统一拓扑上的坐标（百分比），沿链路行走
import { TOPOLOGY_LINKS, TOPOLOGY_NODES } from '@/services/protocols/topology';
import { buildLinkPath, pointAtProgress, toPoints } from '@/utils/linkPath';

export interface TopologyPoint {
  x: number;
  y: number;
}

const nodeById = new Map(TOPOLOGY_NODES.map(node => [node.id, node]));

/** 主机 A → 交换机 → 网关 → Web 服务器，按链路顺序走 */
const DOWN_PATH = toPoints(buildLinkPath(TOPOLOGY_NODES, TOPOLOGY_LINKS, 'hostA', 'webServer'));
const UP_PATH = [...DOWN_PATH].reverse();

/** 轨道 14%..80% 压缩到路径基线上下约 ±18%，避免压到主机 B / 主机 C */
const LANE_SCALE = 0.55;
const LANE_ORIGIN = 47;

/**
 * trackY 沿用原来的轨道百分比，用来给不同消息分道；
 * 分道偏移在两端收敛为 0，让报文从节点本身出发、到达节点本身。
 */
export function topologyPacketPosition(
  fromClient: boolean,
  trackY: number,
  progress: number,
): TopologyPoint {
  const points = fromClient ? DOWN_PATH : UP_PATH;
  const lane = (trackY - LANE_ORIGIN) * LANE_SCALE;
  const t = Math.min(Math.max(progress, 0), 1);
  const point = pointAtProgress(points, t);

  return { x: point.x, y: point.y + lane * Math.sin(Math.PI * t) };
}

/** 供测试使用：返回主机 A → Web 服务器的链路节点 id 序列 */
export function tcpLinkRoute(): string[] {
  return buildLinkPath(TOPOLOGY_NODES, TOPOLOGY_LINKS, 'hostA', 'webServer').map(node => node.id);
}

/** 供测试使用：路径总长度（百分比单位） */
export function tcpRouteLength(): number {
  return DOWN_PATH.reduce((sum, point, index) => {
    if (index === 0) return sum;
    const prev = DOWN_PATH[index - 1];
    return sum + Math.hypot(point.x - prev.x, point.y - prev.y);
  }, 0);
}

export { nodeById };
