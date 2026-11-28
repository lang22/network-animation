// DNS / DHCP / ARP 三个协议共用的局域网拓扑
import { FlowNode, FlowZone } from '@/types/flowTypes';

/** 局域网分区：192.168.1.0/24 */
export const LAN_ZONE: FlowZone = {
  id: 'lan',
  label: '局域网 192.168.1.0/24',
  x: 2,
  y: 6,
  w: 60,
  h: 88,
};

/** 互联网分区：递归 DNS 与权威服务器 */
export const INTERNET_ZONE: FlowZone = {
  id: 'internet',
  label: '互联网',
  x: 64,
  y: 6,
  w: 33,
  h: 88,
};

export const TOPOLOGY_ZONES: FlowZone[] = [LAN_ZONE, INTERNET_ZONE];

const NODES: FlowNode[] = [
  // ── 局域网 ──
  {
    id: 'hostA',
    label: '💻 主机 A',
    detail: '192.168.1.10\naa:bb:cc:00:00:01',
    x: 10,
    y: 50,
    tone: 'client',
  },
  {
    id: 'switch',
    label: '🔀 交换机',
    detail: '二层转发',
    x: 27,
    y: 50,
    tone: 'infra',
  },
  {
    id: 'dhcpServer',
    label: '🛰 DHCP 服务器',
    detail: '192.168.1.1',
    x: 44,
    y: 50,
    tone: 'server',
  },
  {
    id: 'hostB',
    label: '💻 主机 B',
    detail: '192.168.1.20\naa:bb:cc:00:00:02',
    x: 44,
    y: 20,
    tone: 'server',
  },
  {
    id: 'hostC',
    label: '💻 主机 C',
    detail: '192.168.1.30\naa:bb:cc:00:00:03',
    x: 44,
    y: 80,
    tone: 'server',
  },
  // ── 互联网 ──
  {
    id: 'localDns',
    label: '📡 本地 DNS',
    detail: 'ISP 递归解析器',
    x: 72,
    y: 32,
    tone: 'infra',
  },
  {
    id: 'rootDns',
    label: '🌍 根服务器',
    detail: '13 组根',
    x: 88,
    y: 20,
    tone: 'server',
  },
  {
    id: 'tldDns',
    label: '🏷 .com 顶级域',
    detail: 'gtld-servers.net',
    x: 88,
    y: 50,
    tone: 'server',
  },
  {
    id: 'authDns',
    label: '📚 权威服务器',
    detail: 'ns1.example.com',
    x: 88,
    y: 80,
    tone: 'server',
  },
];

/** 返回一份新的节点数组，避免调用方改动共享数据 */
export function topologyNodes(): FlowNode[] {
  return NODES.map(node => ({ ...node }));
}


