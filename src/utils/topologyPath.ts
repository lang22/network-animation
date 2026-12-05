// TCP 报文在统一拓扑上的坐标（百分比）
import { TOPOLOGY_NODES } from '@/services/protocols/topology';

export interface TopologyPoint {
  x: number;
  y: number;
}

const nodeById = new Map(TOPOLOGY_NODES.map(node => [node.id, node]));

const HOST_A = nodeById.get('hostA')!;
const GATEWAY = nodeById.get('gateway')!;
const WEB_SERVER = nodeById.get('webServer')!;

/** 轨道 14%..80% 压缩到路径基线上下约 ±18%，避免压到主机 B / 主机 C */
const LANE_SCALE = 0.55;
const LANE_ORIGIN = 47;

/**
 * 主机 A ↔ Web 服务器，经网关的两段折线。
 * trackY 沿用原来的轨道百分比，用来给不同消息分道；
 * 分道偏移在两端收敛为 0，让报文从节点本身出发、到达节点本身。
 */
export function topologyPacketPosition(
  fromClient: boolean,
  trackY: number,
  progress: number,
): TopologyPoint {
  const start = fromClient ? HOST_A : WEB_SERVER;
  const end = fromClient ? WEB_SERVER : HOST_A;
  const lane = (trackY - LANE_ORIGIN) * LANE_SCALE;
  const t = Math.min(Math.max(progress, 0), 1);

  let x: number;
  let y: number;
  if (t <= 0.5) {
    const k = t * 2;
    x = start.x + (GATEWAY.x - start.x) * k;
    y = start.y + (GATEWAY.y - start.y) * k;
  } else {
    const k = (t - 0.5) * 2;
    x = GATEWAY.x + (end.x - GATEWAY.x) * k;
    y = GATEWAY.y + (end.y - GATEWAY.y) * k;
  }

  return { x, y: y + lane * Math.sin(Math.PI * t) };
}
