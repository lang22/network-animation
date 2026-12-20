import React from 'react';
import styled, { css, keyframes } from 'styled-components';
import { darkTheme } from '@/styles/theme';
import { FlowLink, FlowNode, FlowPacket, FlowZone } from '@/types/flowTypes';
import { buildLinkPath, pointAtProgress, toPoints } from '@/utils/linkPath';

const CanvasPanel = styled.div`
  position: relative; overflow: hidden;
  width: 100%; height: 100%; box-sizing: border-box;
  background: ${darkTheme.colors.surface}; border-radius: 12px;
  border: 1px solid ${darkTheme.colors.border};
  container-type: inline-size;
  background-color: #0d1723;
  background-image: radial-gradient(#233346 0.85px, transparent 1px);
  background-size: 18px 18px;
`;

/** 链路层：用 0-100 的百分比坐标系，线宽不随缩放变化 */
const LinkLayer = styled.svg`
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; z-index: 2;
`;

const Zone = styled.div<{ $active: boolean }>`
  position: absolute; border-radius: 14px; pointer-events: none; z-index: 1;
  border: 1px dashed ${({ $active }) => $active ? 'rgba(64,228,197,0.45)' : 'rgba(255,255,255,0.14)'};
  background: ${({ $active }) => $active ? 'rgba(64,228,197,0.05)' : 'rgba(255,255,255,0.02)'};
  box-shadow: ${({ $active }) => $active ? 'inset 0 0 24px rgba(64,228,197,0.10)' : 'none'};
  transition: border-color 0.3s ease, background 0.3s ease;
`;
const ZoneLabel = styled.div`
  position: absolute; top: 8px; left: 14px;
  font-size: 10px; letter-spacing: 1px; text-transform: uppercase;
  color: ${darkTheme.colors.textMuted};
  font-family: 'JetBrains Mono', monospace;
`;

const NodeBox = styled.button<{
  $tone: FlowNode['tone'];
  $active: boolean;
  $selected?: boolean;
  $clickable?: boolean;
}>`
  position: absolute; transform: translate(-50%, -50%);
  width: min(128px, 13.3cqw); padding: 12px 3px; border-radius: 12px;
  text-align: center; color: #fff; z-index: 10;
  border: 1px solid ${({ $active, $tone }) => $active ? darkTheme.colors.primary : $tone === 'client' ? '#238978' : $tone === 'infra' ? '#6657a3' : '#325d94'};
  box-shadow: ${({ $active }) => $active ? `0 0 18px ${darkTheme.colors.glow}` : '0 4px 14px rgba(0,0,0,0.35)'};
  transition: box-shadow 0.25s ease, border-color 0.25s ease, transform 0.15s ease;
  cursor: ${({ $clickable }) => $clickable ? 'pointer' : 'default'};
  background: linear-gradient(180deg,
    ${({ $tone }) => $tone === 'client' ? '#14443f' : $tone === 'infra' ? '#312950' : '#183658'} 0%,
    ${({ $tone }) => $tone === 'client' ? '#0f2d31' : $tone === 'infra' ? '#221f3f' : '#13263e'} 100%);

  ${({ $clickable }) => $clickable && css`
    &:hover { transform: translate(-50%, -50%) scale(1.04); }
  `}

  ${({ $selected }) => $selected && css`
    border-color: #fff;
    box-shadow: 0 0 0 2px rgba(255,255,255,0.35), 0 0 22px rgba(64,228,197,0.45);
  `}
`;

/** 点击节点后弹出的设备详情卡片 */
const DeviceCard = styled.div`
  position: absolute; z-index: 30; width: 212px; box-sizing: border-box;
  padding: 10px 12px; border-radius: 10px;
  background: rgba(8, 14, 26, 0.97);
  border: 1px solid rgba(0, 212, 255, 0.45);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55), 0 0 16px rgba(0, 212, 255, 0.12);
  color: ${darkTheme.colors.text};
`;
const CardHead = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  font-size: 12px; font-weight: 700;
`;
const CardClose = styled.button`
  border: none; background: transparent; color: ${darkTheme.colors.textMuted};
  font-size: 14px; line-height: 1; cursor: pointer; padding: 0 2px;
  &:hover { color: #fff; }
`;
const CardRow = styled.div`
  display: flex; gap: 8px; margin-top: 6px; font-size: 10px; line-height: 1.5;
  span:first-child {
    width: 30px; flex-shrink: 0; color: ${darkTheme.colors.textMuted};
  }
  span:last-child {
    font-family: 'JetBrains Mono', monospace; color: ${darkTheme.colors.textLight};
    word-break: break-all;
  }
`;
const CardNote = styled.div`
  margin-top: 8px; padding-top: 6px; font-size: 9px; line-height: 1.5;
  color: ${darkTheme.colors.textMuted}; border-top: 1px solid rgba(255,255,255,0.08);
`;

const NodeLabel = styled.div` font-size: clamp(11px, 1.5cqw, 13px); font-weight: 600; line-height: 1.4; `;
const NodeDetail = styled.div`
  margin-top: 6px; font-size: clamp(9px, 1.22cqw, 11px); color: #b7cbda; line-height: 1.5;
  font-family: Consolas, monospace; white-space: pre-line; overflow-wrap: anywhere;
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
  .client { color: #40e4c5; }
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
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const nodeById = new Map(nodes.map(node => [node.id, node]));
  const from = packet ? nodeById.get(packet.step.from) : undefined;
  const targetIds = packet
    ? (Array.isArray(packet.step.to) ? packet.step.to : [packet.step.to])
    : [];
  const targets = targetIds
    .map(id => nodeById.get(id))
    .filter((node): node is FlowNode => Boolean(node));

  const selected = selectedId ? nodeById.get(selectedId) : undefined;
  const selectedZone = selected
    ? zones.find(zone =>
      selected.x >= zone.x && selected.x <= zone.x + zone.w
      && selected.y >= zone.y && selected.y <= zone.y + zone.h)
    : undefined;
  const cardAbove = selected ? selected.y > 60 : false;
  const cardLeft = selected ? Math.min(Math.max(selected.x, 16), 84) : 50;

  const activeIds = new Set<string>();
  if (from) activeIds.add(from.id);
  targets.forEach(target => activeIds.add(target.id));

  const progress = packet?.progress ?? 0;

  return (
    <CanvasPanel
      data-testid={testId}
      onClick={() => setSelectedId(null)}
    >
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
              stroke={link.kind === 'wan' ? 'rgba(74,210,207,0.5)' : 'rgba(175,205,237,0.37)'}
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
          data-testid={`node-${node.id}`}
          $tone={node.tone}
          $active={activeIds.has(node.id)}
          $selected={selectedId === node.id}
          $clickable
          aria-expanded={selectedId === node.id}
          style={{ left: `${node.x}%`, top: `${node.y}%` }}
          onClick={event => {
            event.stopPropagation();
            setSelectedId(prev => (prev === node.id ? null : node.id));
          }}
        >
          <NodeLabel>{node.label}</NodeLabel>
          {node.detail && <NodeDetail>{node.detail}</NodeDetail>}
        </NodeBox>
      ))}

      {selected && (
        <DeviceCard
          data-testid="device-card"
          style={{
            left: `${cardLeft}%`,
            top: `calc(${selected.y}% ${cardAbove ? '-' : '+'} 46px)`,
            transform: cardAbove ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
          }}
          onClick={event => event.stopPropagation()}
        >
          <CardHead>
            <span>{selected.label}</span>
            <CardClose type="button" aria-label="关闭设备详情" onClick={() => setSelectedId(null)}>
              ×
            </CardClose>
          </CardHead>
          <CardRow><span>IP</span><span>{selected.ip ?? '—'}</span></CardRow>
          <CardRow><span>MAC</span><span>{selected.mac ?? '—'}</span></CardRow>
          <CardRow><span>角色</span><span>{selected.role ?? '—'}</span></CardRow>
          <CardRow><span>区域</span><span>{selectedZone?.label ?? '—'}</span></CardRow>
          {selectedZone?.id === 'internet' && (
            <CardNote>
              跨网段访问：本地主机只看到网关的 MAC，报文在公网按 IP 逐跳转发
            </CardNote>
          )}
        </DeviceCard>
      )}

      {from && packet && targets.map(target => {
        // 沿链路走：主机 A → 交换机 → 网关 → 服务器，而不是两点直线
        const path = buildLinkPath(nodes, links, from.id, target.id);
        const points = path.length >= 2
          ? toPoints(path)
          : [{ x: from.x, y: from.y }, { x: target.x, y: target.y }];
        const point = pointAtProgress(points, progress);
        return (
          <PacketPill key={target.id} $x={point.x} $y={point.y}>
            {packet.step.label}
          </PacketPill>
        );
      })}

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

