// 网络拓扑位置常量
// 数据包在中间通道区域移动
export const NETWORK_POSITIONS = {
    // 不同数据包的轨道Y位置（百分比）
    TRACKS: {
        // 握手轨道 — 通道上部
        SYN: 14,
        SYN_ACK: 28,
        HANDSHAKE_ACK: 42,
        // 数据传输轨道 — 通道中部
        DATA: 56,
        DATA_ACK: 70,
        // 四次挥手轨道 — 通道中下部（避开握手轨道）
        FIN1: 50,
        FIN1_ACK: 60,
        FIN2: 70,
        FIN2_ACK: 80,
    }
} as const;

// 从 theme.ts 重新导出 PacketType，统一类型来源
export type { PacketType } from '@/styles/theme';

// 动画持续时间（毫秒）
export const ANIMATION_DURATION = {
    PACKET_MOVE: 3000,      // 基准动画时间，1x速度下3秒
    STATE_TRANSITION: 300,
    CLEANUP_DELAY: 1000,
    PACKET_DISPLAY: 600,    // 数据包到达后停留+消失动画时间
} as const;

// 默认网络配置
export const DEFAULT_NETWORK_CONFIG = {
    CLIENT_IP: '192.168.1.10',
    // 与统一拓扑里的「Web 服务器」保持一致
    SERVER_IP: '93.184.216.34',
    CLIENT_PORT: 54321,
    SERVER_PORT: 80,
    WINDOW_SIZE: 65535,
} as const;

// 数据包尺寸
export const PACKET_SIZE = {
    WIDTH: 80,
    HEIGHT: 40,
} as const;

// 报文位置由统一拓扑计算，见 utils/topologyPath.ts
