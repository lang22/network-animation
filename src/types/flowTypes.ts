// DNS / DHCP / ARP 共用的「节点 + 消息步骤」模型

export interface FlowNode {
  id: string;
  label: string;
  detail?: string;
  /** 节点中心点位置（百分比） */
  x: number;
  y: number;
  tone: 'client' | 'server' | 'infra';
  /** 点击节点后展示的设备信息 */
  ip?: string;
  mac?: string;
  role?: string;
}

/** 点击节点后展示的设备详情 */
export interface FlowNodeInfo {
  ip?: string;
  mac?: string;
  role?: string;
  zone?: string;
  note?: string;
}

/** 画布上的逻辑分区（局域网 / 互联网） */
export interface FlowZone {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** 高亮：表示当前协议主要在这个分区里活动（如广播域） */
  active?: boolean;
}

/** 两个节点之间的链路，画成连接线 */
export interface FlowLink {
  id: string;
  from: string;
  to: string;
  /** wan 画成虚线，表示跨公网的链路 */
  kind?: 'lan' | 'wan';
}

export interface FlowStep {
  id: string;
  from: string;
  /** 广播消息可以同时发给多个节点 */
  to: string | string[];
  /** 画布上飞行的包标题 */
  label: string;
  /** 右侧日志里的详细说明 */
  detail: string;
}

export interface FlowLogEntry {
  id: number;
  text: string;
}

export type FlowStatus = 'idle' | 'playing' | 'done';

/** 正在飞行的消息 */
export interface FlowPacket {
  step: FlowStep;
  progress: number;
}
