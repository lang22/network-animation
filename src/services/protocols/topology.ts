// DNS / DHCP / ARP / HTTP / TCP 共用的局域网 + 互联网拓扑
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
    ip: '192.168.1.10',
    mac: 'aa:bb:cc:00:00:01',
    role: '客户端主机',
  },
  {
    id: 'switch',
    label: '🔀 交换机',
    detail: '二层转发',
    x: 28,
    y: 50,
    tone: 'infra',
    role: '二层交换机（不参与 IP 通信）',
  },
  {
    id: 'dhcpServer',
    label: '🛰 DHCP 服务器',
    detail: '192.168.1.1',
    x: 28,
    y: 76,
    tone: 'server',
    ip: '192.168.1.1',
    mac: 'aa:bb:cc:00:00:fe',
    role: 'DHCP 服务器 / 默认网关',
  },
  {
    id: 'hostB',
    label: '💻 主机 B',
    detail: '192.168.1.20\naa:bb:cc:00:00:02',
    x: 46,
    y: 24,
    tone: 'server',
    ip: '192.168.1.20',
    mac: 'aa:bb:cc:00:00:02',
    role: '局域网主机（ARP 应答方）',
  },
  {
    id: 'hostC',
    label: '💻 主机 C',
    detail: '192.168.1.30\naa:bb:cc:00:00:03',
    x: 46,
    y: 76,
    tone: 'server',
    ip: '192.168.1.30',
    mac: 'aa:bb:cc:00:00:03',
    role: '局域网主机（广播域内的旁观者）',
  },
  {
    id: 'gateway',
    label: '🛡 网关路由器',
    detail: 'LAN ↔ WAN\n192.168.1.254',
    x: 57,
    y: 50,
    tone: 'infra',
    ip: '192.168.1.254',
    mac: 'aa:bb:cc:00:00:fd',
    role: '默认网关 / NAT 出口',
  },
  // ── 互联网 ──
  {
    id: 'webServer',
    label: '🌐 Web 服务器',
    detail: 'example.com\n93.184.216.34',
    x: 74,
    y: 50,
    tone: 'server',
    ip: '93.184.216.34',
    mac: '00:1a:2b:3c:4d:5e',
    role: 'HTTP / HTTPS 服务端',
  },
  {
    id: 'localDns',
    label: '📡 本地 DNS',
    detail: 'ISP 递归解析器',
    x: 74,
    y: 22,
    tone: 'infra',
    ip: '8.8.8.8',
    role: '递归 DNS 解析器（帮客户端跑完整个查询）',
  },
  {
    id: 'rootDns',
    label: '🌍 根服务器',
    detail: '13 组根',
    x: 88,
    y: 14,
    tone: 'server',
    ip: '198.41.0.4',
    role: '根域名服务器（返回顶级域 NS）',
  },
  {
    id: 'tldDns',
    label: '🏷 .com 顶级域',
    detail: 'gtld-servers.net',
    x: 88,
    y: 44,
    tone: 'server',
    ip: '192.5.6.30',
    role: '.com 顶级域服务器（返回权威 NS）',
  },
  {
    id: 'authDns',
    label: '📚 权威服务器',
    detail: 'ns1.example.com',
    x: 88,
    y: 74,
    tone: 'server',
    ip: '93.184.216.35',
    role: 'example.com 的权威服务器（持有最终记录）',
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
