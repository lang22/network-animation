// DNS / DHCP / ARP / HTTP 共用的局域网 + 互联网拓扑
import { FlowLink, FlowNode, FlowZone } from '@/types/flowTypes';

/** 局域网分区：192.168.1.0/24 */
export const LAN_ZONE: FlowZone = {
  id: 'lan',
  label: '局域网 192.168.1.0/24',
  x: 2,
  y: 6,
  w: 62,
  h: 88,
};

/** 互联网分区：递归 DNS、权威服务器与 Web 服务器 */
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
    x: 28,
    y: 24,
    tone: 'infra',
  },
  {
    id: 'dhcpServer',
    label: '🛰 DHCP 服务器',
    detail: '192.168.1.1',
    x: 28,
    y: 76,
    tone: 'server',
  },
  {
    id: 'hostB',
    label: '💻 主机 B',
    detail: '192.168.1.20\naa:bb:cc:00:00:02',
    x: 46,
    y: 24,
    tone: 'server',
  },
  {
    id: 'hostC',
    label: '💻 主机 C',
    detail: '192.168.1.30\naa:bb:cc:00:00:03',
    x: 46,
    y: 76,
    tone: 'server',
  },
  {
    id: 'gateway',
    label: '🛡 网关路由器',
    detail: 'LAN ↔ WAN\n192.168.1.254',
    x: 57,
    y: 50,
    tone: 'infra',
  },
  // ── 互联网 ──
  {
    id: 'webServer',
    label: '🌐 Web 服务器',
    detail: 'example.com\n93.184.216.34',
    x: 74,
    y: 50,
    tone: 'server',
  },
  {
    id: 'localDns',
    label: '📡 本地 DNS',
    detail: 'ISP 递归解析器',
    x: 74,
    y: 22,
    tone: 'infra',
  },
  {
    id: 'rootDns',
    label: '🌍 根服务器',
    detail: '13 组根',
    x: 88,
    y: 14,
    tone: 'server',
  },
  {
    id: 'tldDns',
    label: '🏷 .com 顶级域',
    detail: 'gtld-servers.net',
    x: 88,
    y: 44,
    tone: 'server',
  },
  {
    id: 'authDns',
    label: '📚 权威服务器',
    detail: 'ns1.example.com',
    x: 88,
    y: 74,
    tone: 'server',
  },
];

/** 设备之间的链路：交换机连各主机，网关接互联网 */
const LINKS: FlowLink[] = [
  { id: 'a-switch', from: 'hostA', to: 'switch' },
  { id: 'switch-b', from: 'switch', to: 'hostB' },
  { id: 'switch-c', from: 'switch', to: 'hostC' },
  { id: 'switch-dhcp', from: 'switch', to: 'dhcpServer' },
  { id: 'switch-gw', from: 'switch', to: 'gateway' },
  { id: 'gw-web', from: 'gateway', to: 'webServer', kind: 'wan' },
  { id: 'gw-dns', from: 'gateway', to: 'localDns', kind: 'wan' },
  { id: 'dns-root', from: 'localDns', to: 'rootDns' },
  { id: 'dns-tld', from: 'localDns', to: 'tldDns' },
  { id: 'dns-auth', from: 'localDns', to: 'authDns' },
];

/** 只读节点表：页面直接渲染用；需要改动时用 topologyNodes() 拿副本 */
export const TOPOLOGY_NODES: FlowNode[] = NODES;

/** 返回一份新的节点数组，避免调用方改动共享数据 */
export function topologyNodes(): FlowNode[] {
  return NODES.map(node => ({ ...node }));
}

/** 链路是只读的，直接导出给页面用 */
export const TOPOLOGY_LINKS: FlowLink[] = LINKS;
