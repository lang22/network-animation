import React from 'react';
import styled, { keyframes } from 'styled-components';
import { darkTheme } from '@/styles/theme';
import FlowCanvas from '@/components/Flow/FlowCanvas';
import { TOPOLOGY_LINKS, TOPOLOGY_NODES, TOPOLOGY_ZONES } from '@/services/protocols/topology';
import { TcpConnection, TcpConnectionState, NetworkPacket } from '@/types/networkTypes';

/** 端点状态卡片：贴在主机 A / Web 服务器下方 */
const StateCard = styled.div<{ $side: 'client' | 'server'; $active: boolean }>`
    position: absolute; width: min(150px, 17cqw); box-sizing: border-box;
    transform: translateX(-50%);
    padding: 8px 9px; border-radius: 10px; z-index: 14;
    background: rgba(10, 16, 30, 0.92);
    border: 1px solid ${({ $active, $side }) =>
        $active
            ? ($side === 'client' ? 'rgba(34, 197, 94, 0.55)' : 'rgba(59, 130, 246, 0.55)')
            : darkTheme.colors.border};
    box-shadow: ${({ $active }) => $active ? '0 0 14px rgba(0,212,255,0.25)' : '0 4px 14px rgba(0,0,0,0.35)'};
    color: ${darkTheme.colors.text};
    transition: border-color 0.3s ease, box-shadow 0.3s ease;
`;

const CardTitle = styled.div` font-size: 11px; font-weight: 700; display: flex; align-items: center; gap: 5px; `;
const CardIp = styled.div`
    font-size: 9px; color: ${darkTheme.colors.textMuted};
    font-family: 'JetBrains Mono', monospace; margin-top: 2px;
`;
const badgePulse = keyframes`
    0%, 100% { opacity: 1; }
    50% { opacity: 0.7; }
`;
const StateBadge = styled.div<{ $tone: string; $active: boolean }>`
    margin-top: 6px; padding: 3px 6px; border-radius: 4px;
    font-size: 10px; font-weight: 700; text-align: center;
    font-family: 'JetBrains Mono', monospace;
    background: ${({ $tone }) => `${$tone}22`};
    color: ${({ $tone }) => $tone};
    animation: ${({ $active }) => $active ? badgePulse : 'none'} 1.6s ease-in-out infinite;
`;
const SeqRow = styled.div`
    display: flex; justify-content: space-between; margin-top: 5px;
    font-size: 8px; font-family: 'JetBrains Mono', monospace;
    color: ${darkTheme.colors.textMuted};
    span:last-child { color: ${darkTheme.colors.textLight}; }
`;
const ReceivedList = styled.div`
    margin-top: 5px; max-height: 52px; overflow-y: auto;
    display: flex; flex-direction: column; gap: 2px;
    scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.1) transparent;
`;
const ReceivedRow = styled.button<{ $color: string; $selected: boolean }>`
    display: flex; align-items: center; gap: 4px;
    padding: 2px 4px; border-radius: 3px; cursor: pointer;
    border: none; text-align: left; font-size: 8px; font-weight: 600;
    font-family: 'JetBrains Mono', monospace;
    background: ${({ $selected, $color }) => $selected ? `${$color}33` : 'rgba(255,255,255,0.04)'};
    color: ${({ $selected }) => $selected ? '#fff' : 'rgba(255,255,255,0.75)'};
    &:hover { background: rgba(255,255,255,0.12); }
`;

const Dot = styled.span<{ $color: string }>`
    width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;
    background: ${({ $color }) => $color};
`;

const STATE_COLORS: Record<string, string> = {
    LISTEN: '#93c5fd',
    SYN_SENT: '#fcd34d',
    SYN_RCVD: '#fcd34d',
    ESTABLISHED: '#4ade80',
    FIN_WAIT_1: '#f87171',
    FIN_WAIT_2: '#f87171',
    CLOSE_WAIT: '#f87171',
    LAST_ACK: '#f87171',
    CLOSING: '#f87171',
    TIME_WAIT: '#a78bfa',
};

const stateColor = (state: string): string => STATE_COLORS[state] ?? 'rgba(255,255,255,0.5)';

const PACKET_COLORS: Record<string, string> = {
    SYN: '#fb923c',
    'SYN-ACK': '#a78bfa',
    ACK: '#fbbf24',
    FIN: '#f87171',
    DATA: '#38bdf8',
};

const packetLabel = (payload: string): string => (
    ['SYN', 'SYN-ACK', 'ACK', 'FIN'].includes(payload) ? payload : 'DATA'
);

const packetColor = (payload: string): string => PACKET_COLORS[packetLabel(payload)] ?? '#38bdf8';

const stateName = (state: TcpConnectionState | null): string => {
    if (!state) return '-';
    const map: Record<string, string> = {
        [TcpConnectionState.SYN_SENT]: 'SYN_SENT',
        [TcpConnectionState.SYN_RECEIVED]: 'SYN_RCVD',
    };
    return map[state] ?? String(state);
};

interface TcpTopologyCanvasProps {
    clientActive: boolean;
    serverActive: boolean;
    connectionActive: boolean;
    clientState: TcpConnectionState | null;
    serverState: TcpConnectionState | null;
    children?: React.ReactNode;
    clientIp?: string;
    serverIp?: string;
    clientReceivedPackets?: NetworkPacket[];
    serverReceivedPackets?: NetworkPacket[];
    onPacketClick?: (packet: NetworkPacket) => void;
    selectedPacketId?: string;
    connection?: TcpConnection | null;
}

/**
 * TCP 的动画画布：和 DNS / DHCP / ARP / HTTP 共用一张拓扑。
 * 报文从主机 A 经网关飞向 Web 服务器，端点状态用两张小卡片贴在下面。
 */
const TcpTopologyCanvas: React.FC<TcpTopologyCanvasProps> = ({
    clientActive,
    serverActive,
    connectionActive,
    clientState,
    serverState,
    children,
    clientIp = '192.168.1.10',
    serverIp = '93.184.216.34',
    clientReceivedPackets = [],
    serverReceivedPackets = [],
    onPacketClick,
    selectedPacketId,
    connection,
}) => {
    const renderCard = (
        side: 'client' | 'server',
        state: TcpConnectionState | null,
        ip: string,
        received: NetworkPacket[],
        active: boolean,
    ) => {
        const name = stateName(state);
        const seq = side === 'client' ? connection?.localSeqNum : connection?.remoteSeqNum;
        const ack = side === 'client' ? connection?.localAckNum : connection?.remoteAckNum;

        return (
            <StateCard
                $side={side}
                $active={active}
                style={{ left: side === 'client' ? '10%' : '71%', bottom: '7%' }}
            >
                <CardTitle>
                    {side === 'client' ? '💻 主机 A' : '🌐 Web 服务器'}
                </CardTitle>
                <CardIp>{ip}</CardIp>
                <StateBadge $tone={stateColor(name)} $active={active}>{name}</StateBadge>
                {(seq !== undefined || ack !== undefined) && (
                    <>
                        <SeqRow><span>SEQ</span><span>{seq ?? '-'}</span></SeqRow>
                        <SeqRow><span>ACK</span><span>{ack ?? '-'}</span></SeqRow>
                    </>
                )}
                {received.length > 0 && (
                    <ReceivedList>
                        {received.map((packet, index) => {
                            const color = packetColor(String(packet.payload));
                            return (
                                <ReceivedRow
                                    key={`${side}_${index}`}
                                    $color={color}
                                    $selected={packet.id === selectedPacketId}
                                    onClick={() => onPacketClick?.(packet)}
                                >
                                    <Dot $color={color} />
                                    {packetLabel(String(packet.payload))}
                                </ReceivedRow>
                            );
                        })}
                    </ReceivedList>
                )}
            </StateCard>
        );
    };

    return (
        <FlowCanvas
            testId="tcp-canvas"
            nodes={TOPOLOGY_NODES}
            packet={null}
            zones={TOPOLOGY_ZONES.map(zone => ({
                ...zone,
                active: connectionActive && zone.id === 'lan',
            }))}
            links={TOPOLOGY_LINKS}
        >
            {renderCard('client', clientState, clientIp, clientReceivedPackets, clientActive)}
            {renderCard('server', serverState, serverIp, serverReceivedPackets, serverActive)}
            {children}
        </FlowCanvas>
    );
};

export default TcpTopologyCanvas;
