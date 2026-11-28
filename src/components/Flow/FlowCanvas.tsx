import React from 'react';
import styled, { keyframes } from 'styled-components';
import { darkTheme } from '@/styles/theme';
import { FlowNode, FlowPacket, FlowZone } from '@/types/flowTypes';

const CanvasPanel = styled.div`
  position: relative; overflow: hidden;
  background: ${darkTheme.colors.surface}; border-radius: 12px;
  border: 1px solid ${darkTheme.colors.border};
  background-image:
    radial-gradient(circle at 20% 30%, rgba(0,212,255,0.06), transparent 40%),
    radial-gradient(circle at 80% 70%, rgba(124,58,237,0.06), transparent 40%);
`;

const Zone = styled.div`
  position: absolute; border: 1px dashed rgba(255,255,255,0.14);
  border-radius: 14px; background: rgba(255,255,255,0.02);
  pointer-events: none; z-index: 1;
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
  padding: 7px 12px; border-radius: 16px; z-index: 20;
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
}

const FlowCanvas: React.FC<FlowCanvasProps> = ({ nodes, packet, zones = [] }) => {
  const from = packet ? nodes.find(node => node.id === packet.step.from) : undefined;
  const targetIds = packet
    ? (Array.isArray(packet.step.to) ? packet.step.to : [packet.step.to])
    : [];
  const targets = targetIds
    .map(id => nodes.find(node => node.id === id))
    .filter((node): node is FlowNode => Boolean(node));

  const activeIds = new Set<string>();
  if (from) activeIds.add(from.id);
  targets.forEach(target => activeIds.add(target.id));

  const progress = packet?.progress ?? 0;

  return (
    <CanvasPanel data-testid="flow-canvas">
      {zones.map(zone => (
        <Zone
          key={zone.id}
          style={{
            left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.w}%`, height: `${zone.h}%`,
          }}
        >
          <ZoneLabel>{zone.label}</ZoneLabel>
        </Zone>
      ))}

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

      <Legend>
        <span className="client">客户端 / 主机</span>
        <span className="server">服务器</span>
        <span className="infra">基础设施</span>
      </Legend>
    </CanvasPanel>
  );
};

export default FlowCanvas;

