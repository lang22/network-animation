import React from 'react';
import styled, { keyframes } from 'styled-components';
import { darkTheme } from '@/styles/theme';
import { FlowLink, FlowNode, FlowPacket, FlowZone } from '@/types/flowTypes';

const CanvasPanel = styled.div`
  position: relative; overflow: hidden;
  width: 100%; height: 100%; box-sizing: border-box;
  background: ${darkTheme.colors.surface}; border-radius: 12px;
  border: 1px solid ${darkTheme.colors.border};
  background-image:
    radial-gradient(circle at 20% 30%, rgba(0,212,255,0.06), transparent 40%),
    radial-gradient(circle at 80% 70%, rgba(124,58,237,0.06), transparent 40%);
`;

/** 链路层：用 0-100 的百分比坐标系，线宽不随缩放变化 */
const LinkLayer = styled.svg`
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; z-index: 2;
`;

const Zone = styled.div<{ $active: boolean }>`
  position: absolute; border-radius: 14px; pointer-events: none; z-index: 1;
  border: 1px dashed ${({ $active }) => $active ? 'rgba(0,212,255,0.45)' : 'rgba(255,255,255,0.14)'};
  background: ${({ $active }) => $active ? 'rgba(0,212,255,0.05)' : 'rgba(255,255,255,0.02)'};
  box-shadow: ${({ $active }) => $active ? 'inset 0 0 24px rgba(0,212,255,0.10)' : 'none'};
  transition: border-color 0.3s ease, background 0.3s ease;
`;
const ZoneLabel = styled.div`
  position: absolute; top: 8px; left: 14px;
  font-size: 10px; letter-spacing: 1px; text-transform: uppercase;
  color: ${darkTheme.colors.textMuted};
  font-family: 'JetBrains Mono', monospace;
`;

const NodeBox = styled.div<{ $tone: FlowNode['tone']; $active: boolean }>`
  position: absolute; transform: translate(-50%, -50%);
  width: 120px; padding: 12px 8px; border-radius: 12px;
  text-align: center; color: #fff; z-index: 10;
  border: 1px solid ${({ $active }) => $active ? darkTheme.colors.primary : 'rgba(255,255,255,0.14)'};
  box-shadow: ${({ $active }) => $active ? `0 0 18px ${darkTheme.colors.glow}` : '0 4px 14px rgba(0,0,0,0.35)'};
  transition: box-shadow 0.25s ease, border-color 0.25s ease;
  background: linear-gradient(180deg,
    ${({ $tone }) => $tone === 'client' ? '#166534' : $tone === 'infra' ? '#4c1d95' : '#1e3a8a'} 0%,
    ${({ $tone }) => $tone === 'client' ? '#14532d' : $tone === 'infra' ? '#2e1065' : '#172554'} 100%);
`;

const NodeLabel = styled.div` font-size: 13px; font-weight: 700; line-height: 1.3; `;
const NodeDetail = styled.div`
  margin-top: 6px; font-size: 10px; opacity: 0.6; line-height: 1.5;
  font-family: 'JetBrains Mono', monospace; white-space: pre-line;
`;

const pulse = keyframes`
  0%, 100% { transform: translate(-50%, -50%) scale(1); }
  50% { transform: translate(-50%, -50%) scale(1.06); }
`;
const PacketPill = styled.div<{ $x: number; $y: number }>`
  position: absolute; left: ${({ $x }) => $x}%; top: ${({ $y }) => $y}%;
  transform: translate(-50%, -50%);
  padding: 7px 12px; border-radius: 16px;
  /* 放在节点下层：包经过交换机/服务器时被设备挡住，而不是盖住标签 */
  z-index: 5;
  font-family: 'JetBrains Mono', monospace; font-size: 10px; font-weight: 700;
  color: #fff; white-space: nowrap;
  background: linear-gradient(135deg, #38bdf8, #0284c7);
  box-shadow: 0 0 16px rgba(56,189,248,0.45);
  animation: ${pulse} 1.2s ease-in-out infinite;
`;

const Legend = styled.div`
  position: absolute; left: 16px; bottom: 12px; display: flex; gap: 14px;
  font-size: 10px; color: ${darkTheme.colors.textMuted};
  span::before {
    content: ''; display: inline-block; width: 8px; height: 8px;
    border-radius: 50%; margin-right: 5px; vertical-align: middle;
    background: currentColor;
  }
  .client { color: #4ade80; }
  .server { color: #60a5fa; }
  .infra { color: #c4b5fd; }
`;

interface FlowCanvasProps {
  nodes: FlowNode[];
  packet: FlowPacket | null;
  /** 可选的逻辑分区（局域网 / 互联网） */
  zones?: FlowZone[];
  /** 设备之间的链路 */
  links?: FlowLink[];
  /** 覆盖在画布上的自定义内容（如 HTTP 的多流报文） */
  children?: React.ReactNode;
  /** 容器上的 data-testid，默认 flow-canvas */
  testId?: string;
}

const FlowCanvas: React.FC<FlowCanvasProps> = ({
  nodes, packet, zones = [], links = [], children, testId = 'flow-canvas',
}) => {
  const nodeById = new Map(nodes.map(node => [node.id, node]));
  const from = packet ? nodeById.get(packet.step.from) : undefined;
  const targetIds = packet
    ? (Array.isArray(packet.step.to) ? packet.step.to : [packet.step.to])
    : [];
  const targets = targetIds
    .map(id => nodeById.get(id))
    .filter((node): node is FlowNode => Boolean(node));

  const activeIds = new Set<string>();
  if (from) activeIds.add(from.id);
  targets.forEach(target => activeIds.add(target.id));

  const progress = packet?.progress ?? 0;

  return (
    <CanvasPanel data-testid={testId}>
      {zones.map(zone => (
        <Zone
          key={zone.id}
          $active={Boolean(zone.active)}
          style={{
            left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.w}%`, height: `${zone.h}%`,
          }}
        >
          <ZoneLabel>{zone.label}</ZoneLabel>
        </Zone>
      ))}

      <LinkLayer viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {links.map(link => {
          const start = nodeById.get(link.from);
          const end = nodeById.get(link.to);
          if (!start || !end) return null;
          return (
            <line
              key={link.id}
              x1={start.x}
              y1={start.y}
              x2={end.x}
              y2={end.y}
              stroke={link.kind === 'wan' ? 'rgba(0,212,255,0.28)' : 'rgba(255,255,255,0.10)'}
              strokeWidth={1}
              strokeDasharray={link.kind === 'wan' ? '4 3' : undefined}
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </LinkLayer>

      {nodes.map(node => (
        <NodeBox
          key={node.id}
          $tone={node.tone}
          $active={activeIds.has(node.id)}
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
        >
          <NodeLabel>{node.label}</NodeLabel>
          {node.detail && <NodeDetail>{node.detail}</NodeDetail>}
        </NodeBox>
      ))}

      {from && packet && targets.map(target => (
        <PacketPill
          key={target.id}
          $x={from.x + (target.x - from.x) * progress}
          $y={from.y + (target.y - from.y) * progress}
        >
          {packet.step.label}
        </PacketPill>
      ))}

      {children}

      <Legend>
        <span className="client">客户端 / 主机</span>
        <span className="server">服务器</span>
        <span className="infra">基础设施</span>
      </Legend>
    </CanvasPanel>
  );
};

export default FlowCanvas;

