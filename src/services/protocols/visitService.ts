import { buildDhcpExchange, DHCP_LEASE } from './dhcpService';
import { BROADCAST_MAC } from './arpService';
import { buildDnsLookup } from './dnsService';
import { buildRequest, buildResponse, ETAG_VALUE, formatMessage, TLS_STEPS, utf8Length } from './httpService';
import { TOPOLOGY_NODES, TOPOLOGY_LINKS } from './topology';
import { buildLinkPath } from '@/utils/linkPath';

export type VisitMode = 'first' | 'repeat' | 'loss' | 'timeout';
export interface VisitConfig {
  address: string;
  mode: VisitMode;
  dhcp: boolean;
  close: boolean;
}

export const initialVisit: VisitConfig = {
  address: 'https://example.com/', mode: 'first', dhcp: true, close: true,
};

export type Phase = 'DHCP' | 'ARP' | 'DNS' | 'TCP' | 'TLS' | 'HTTP' | '渲染' | '关闭';
export interface Layer {
  name: '应用层' | '传输层' | '网络层' | '链路层';
  protocol: string;
  fields: [string, string][];
}
export interface VisitEvent {
  phase: Phase;
  label: string;
  detail: string;
  route: string[];
  layers: Layer[];
  raw?: string;
  lost?: boolean;
}

export const devices: Record<string, string> = {
  hostA: '浏览器', switch: '交换机', gateway: '网关', dhcpServer: 'DHCP 服务器',
  localDns: '递归 DNS', rootDns: '根服务器', tldDns: '顶级域', authDns: '权威 DNS', webServer: 'Web 服务器',
};

export function parseAddress(input: string) {
  const value = input.trim();
  if (!value || /\s/.test(value)) return null;
  try {
    const url = new URL(value.includes('://') ? value : 'https://' + value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password ||
      !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]*$/i.test(url.hostname) ||
      url.hostname.length > 253 || url.port === '0') return null;
    return url;
  } catch {
    return null;
  }
}

const device = (id: string) => TOPOLOGY_NODES.find(n => n.id === id)!;
const client = device('hostA');
const gateway = device('gateway');
const web = device('webServer');
const app = (protocol: string, ...fields: [string, string][]): Layer => ({ name: '应用层', protocol, fields });
const ethernet = (src: string, dst: string, type = 'IPv4'): Layer => ({
  name: '链路层', protocol: 'Ethernet II',
  fields: [['源 MAC', src], ['目的 MAC', dst], ['类型', type]],
});

// 显示主机所在网段的帧。递归解析器的上游链路只标明逐跳封装，不虚构远端硬件地址。
function ipLayers(from: string, to: string, clientIp: string, transport: Layer, broadcast = false): Layer[] {
  const ip = (id: string) => id === client.id ? clientIp : device(id).ip!;
  const frame = from === client.id || to === client.id
    ? ethernet(from === client.id ? client.mac! : from === 'dhcpServer' ? device(from).mac! : gateway.mac!,
      broadcast ? BROADCAST_MAC : to === client.id ? client.mac! : gateway.mac!)
    : ethernet('上游发送接口', '下一跳接口');
  return [transport, {
    name: '网络层', protocol: 'IPv4',
    fields: [['源 IP', ip(from)], ['目的 IP', broadcast ? '255.255.255.255' : ip(to)], ['协议', transport.protocol]],
  }, frame];
}

const udp = (src: number, dst: number): Layer => ({
  name: '传输层', protocol: 'UDP', fields: [['源端口', String(src)], ['目的端口', String(dst)]],
});

/** 时间线按配置一次生成。前进、回看或跳转都读取同一组事件。 */
export function buildVisit(config: VisitConfig) {
  const url = parseAddress(config.address);
  if (!url) throw new Error('请输入有效的 HTTP 或 HTTPS 域名地址');
  const secure = url.protocol === 'https:';
  const port = url.port || (secure ? '443' : '80');
  const domain = url.hostname;
  const path = url.pathname + url.search;
  const repeat = config.mode === 'repeat';
  const lease = config.dhcp && !repeat;
  const ip = lease ? DHCP_LEASE.ip : client.ip!;
  const events: VisitEvent[] = [];
  const local = (phase: Phase, label: string, detail: string) =>
    events.push({ phase, label, detail, route: [client.id], layers: [] });
  function send(phase: Phase, label: string, detail: string, from: string, to: string,
    layers: Layer[], extra: Pick<VisitEvent, 'raw' | 'lost'> = {}) {
    const route = buildLinkPath(TOPOLOGY_NODES, TOPOLOGY_LINKS, from, to).map(n => n.id);
    events.push({ phase, label, detail, route, layers, ...extra });
  }

  if (lease) {
    for (const step of buildDhcpExchange({ ...DHCP_LEASE, gateway: gateway.ip! })) {
      const outgoing = step.from === client.id;
      const fields: Layer['fields'] = [['消息', step.label]];
      if (step.id !== 'discover') fields.push(['租约地址', ip]);
      if (step.id === 'ack') fields.push(['默认网关', gateway.ip!], ['DNS', DHCP_LEASE.dns]);
      send('DHCP', step.label, step.detail, step.from, String(step.to),
        [app('DHCP', ...fields), ...ipLayers(step.from, String(step.to), '0.0.0.0',
          outgoing ? udp(68, 67) : udp(67, 68), true)]);
    }
  }
  if (!repeat) {
    send('ARP', 'ARP Request', 'DNS 服务器位于外网。主机在局域网广播询问默认网关的 MAC 地址，图中只展示通往网关的分支。',
      client.id, gateway.id, [ethernet(client.mac!, BROADCAST_MAC, 'ARP')]);
    send('ARP', 'ARP Reply', '网关单播回复，主机缓存地址映射。外网报文的第一跳使用网关的 MAC 地址。',
      gateway.id, client.id, [ethernet(gateway.mac!, client.mac!, 'ARP')]);
    for (const event of events.filter(e => e.phase === 'ARP')) {
      const request = event.route[0] === client.id;
      event.layers[0].protocol = 'Ethernet II · ARP';
      event.layers[0].fields.push(['操作', request ? 'Request' : 'Reply'],
        ['发送方 IP', request ? ip : gateway.ip!], ['目标 IP', request ? gateway.ip! : ip]);
    }

    const lookup = buildDnsLookup(domain);
    lookup.steps.forEach(step => {
      const to = String(step.to);
      const response = to === client.id || (to === 'localDns' && step.from !== client.id);
      const srcPort = step.from === client.id || to === client.id ? 53000 : 53001;
      send('DNS', step.label, step.detail, step.from, to,
        [app('DNS', ['类型', response ? 'Response' : 'Query'], ['内容', step.label]),
          ...ipLayers(step.from, to, ip, response ? udp(53, srcPort) : udp(srcPort, 53))]);
    });
  } else {
    local('DNS', 'DNS 缓存命中', '假定已取得租约且浏览器缓存仍有效，直接读取 ' + domain + ' → ' + web.ip + '，无需发送 DNS 报文。');
  }

  // 示例连接使用相对序号。TLS 记录长度为教学示例，明文 HTTP 按实际字节计。
  const seq = [0, 0];
  function tcp(phase: Phase, label: string, detail: string, sender: 0 | 1, flags: string,
    payload?: Layer, bytes = 0, raw?: string, lost = false) {
    const [from, to] = sender === 0 ? [client.id, web.id] : [web.id, client.id];
    const fields: Layer['fields'] = [
      ['源端口', sender ? port : '52140'], ['目的端口', sender ? '52140' : port],
      ['标志', flags], ['Seq', String(seq[sender])],
    ];
    if (flags.includes('ACK')) fields.push(['Ack', String(seq[1 - sender])]);
    if (bytes) fields.push(['载荷', bytes + ' B' + (secure ? '（示例）' : '')]);
    const layers = ipLayers(from, to, ip, { name: '传输层', protocol: 'TCP', fields });
    if (payload) layers.unshift(payload);
    send(phase, label, detail, from, to, layers, { raw, lost });
    if (!lost) seq[sender] += bytes + (flags.includes('SYN') || flags.includes('FIN') ? 1 : 0);
  }

  const result = () => ({ events, domain, ip, secure, lease, port });
  if (repeat) {
    local('TCP', '复用已有连接', '假设同源长连接仍然可用，跳过三次握手' + (secure ? '及 TLS 握手。' : '。'));
    seq[0] = 1200;
    seq[1] = 4800;
  } else {
    const retry = config.mode === 'loss' || config.mode === 'timeout';
    if (retry) {
      tcp('TCP', 'SYN 丢失', '连接请求在途中丢失，服务器没有收到 SYN。', 0, 'SYN', undefined, 0, undefined, true);
      local('TCP', '等待重传超时', '重传计时器到期，客户端将使用相同的初始序号再次发送 SYN。');
    }
    if (config.mode === 'timeout') {
      tcp('TCP', '重传 SYN 丢失', '重传仍未到达，演示中省略后续重试。', 0, 'SYN', undefined, 0, undefined, true);
      local('TCP', '连接超时', '重试次数耗尽，浏览器未建立连接。切换到「首次访问」可对比正常流程。');
      return result();
    }
    tcp('TCP', retry ? '重传 SYN' : 'SYN', '客户端向服务器的 ' + port + ' 端口发起连接，同步初始序号。', 0, 'SYN');
    tcp('TCP', 'SYN + ACK', '服务器确认客户端序号，同时发送自己的初始序号。', 1, 'SYN, ACK');
    tcp('TCP', 'ACK', '客户端确认服务器序号，三次握手完成。', 0, 'ACK');
    if (secure) TLS_STEPS.forEach((step, i) => {
      const detail = step.detail.replace('example.com', domain);
      tcp('TLS', step.label, detail, step.direction === 'to-server' ? 0 : 1, 'PSH, ACK',
        app('TLS 1.3', ['握手消息', step.label], ['说明', detail]), [230, 1320, 58][i]);
    });
  }

  const request = buildRequest('GET', path, '', repeat ? [['If-None-Match', ETAG_VALUE]] : []);
  request.headers[0] = ['Host', url.host];
  const response = buildResponse(repeat ? 304 : 200);
  if (config.close) {
    for (const msg of [request, response]) {
      msg.headers = msg.headers.map(([name, value]) => [name, name === 'Connection' ? 'close' : value]);
    }
  }
  for (const msg of [request, response]) {
    const outgoing = msg === request;
    const head = formatMessage({ ...msg, body: '' }).trimEnd().replace(/\n/g, '\r\n');
    const raw = head + '\r\n\r\n' + msg.body;
    const detail = outgoing
      ? (repeat ? '浏览器强制重新验证缓存，在请求中携带上次保存的 ETag。' : '浏览器请求 ' + url.host + ' 的页面资源，片段标识不会发送给服务器。')
      : (repeat ? 'ETag 匹配。服务器返回 304，不重复传输 HTML 正文。' : '服务器返回 200 和 HTML 文档，浏览器开始处理响应。');
    tcp('HTTP', msg.startLine, detail, outgoing ? 0 : 1, 'PSH, ACK',
      app(secure ? 'HTTP / TLS' : 'HTTP', ['起始行', msg.startLine], ...msg.headers),
      utf8Length(raw) + (secure ? 22 : 0), raw);
  }
  if (!config.close) {
    tcp('HTTP', 'ACK · 保持连接', '客户端确认响应，保留连接，以便后续同源请求复用。', 0, 'ACK');
  }
  local('渲染', repeat ? '从缓存渲染页面' : '浏览器渲染页面',
    '浏览器解析' + (repeat ? '本地缓存的' : '收到的') + ' HTML，构建 DOM、计算样式、布局并绘制页面。');
  if (config.close) {
    tcp('关闭', 'FIN + ACK', '服务器发送完响应后主动关闭发送方向。此处仅演示 TCP 层的关闭。', 1, 'FIN, ACK');
    tcp('关闭', 'ACK', '客户端确认 FIN，仍可发送剩余数据。', 0, 'ACK');
    tcp('关闭', 'FIN + ACK', '客户端也完成发送，通知服务器关闭另一方向。', 0, 'FIN, ACK');
    tcp('关闭', 'ACK', '服务器确认最后的 FIN，进入 TIME_WAIT。等待 2MSL 后释放连接。', 1, 'ACK');
  }
  return result();
}

export type Visit = ReturnType<typeof buildVisit>;
