// 按设备之间的链路寻路，让报文沿链路走而不是两点直线
import { FlowLink, FlowNode } from '@/types/flowTypes';

export interface LinkPoint {
  x: number;
  y: number;
}

/** BFS 找经过链路的节点序列；找不到时返回空数组 */
export function buildLinkPath(
  nodes: FlowNode[],
  links: FlowLink[],
  fromId: string,
  toId: string,
): FlowNode[] {
  const byId = new Map(nodes.map(node => [node.id, node]));
  if (!byId.has(fromId) || !byId.has(toId)) return [];
  if (fromId === toId) return [byId.get(fromId)!];

  const adjacency = new Map<string, string[]>();
  const connect = (a: string, b: string) => {
    adjacency.set(a, [...(adjacency.get(a) ?? []), b]);
  };
  links.forEach(link => {
    connect(link.from, link.to);
    connect(link.to, link.from);
  });

  const previous = new Map<string, string>();
  const seen = new Set<string>([fromId]);
  const queue: string[] = [fromId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (current === toId) break;
    for (const next of adjacency.get(current) ?? []) {
      if (seen.has(next)) continue;
      seen.add(next);
      previous.set(next, current);
      queue.push(next);
    }
  }

  if (!seen.has(toId)) return [];

  const ids: string[] = [toId];
  let cursor = toId;
  while (cursor !== fromId) {
    const parent = previous.get(cursor);
    if (!parent) return [];
    ids.push(parent);
    cursor = parent;
  }

  return ids.reverse().map(id => byId.get(id)!);
}

export function toPoints(path: FlowNode[]): LinkPoint[] {
  return path.map(node => ({ x: node.x, y: node.y }));
}

/** 按累计长度取路径上 progress 处的点，速度均匀 */
export function pointAtProgress(points: LinkPoint[], progress: number): LinkPoint {
  if (points.length === 0) return { x: 0, y: 0 };
  if (points.length === 1) return points[0];

  const segmentLengths: number[] = [];
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const length = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    segmentLengths.push(length);
    total += length;
  }
  if (total === 0) return points[0];

  const target = Math.min(Math.max(progress, 0), 1) * total;
  let travelled = 0;
  for (let i = 0; i < segmentLengths.length; i += 1) {
    const length = segmentLengths[i];
    if (travelled + length >= target || i === segmentLengths.length - 1) {
      const ratio = length === 0 ? 0 : (target - travelled) / length;
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * ratio,
        y: points[i].y + (points[i + 1].y - points[i].y) * ratio,
      };
    }
    travelled += length;
  }

  return points[points.length - 1];
}
