import { buildVisit, devices, initialVisit, parseAddress, VisitEvent } from '../visitService';
import { TOPOLOGY_LINKS } from '../topology';
import { utf8Length } from '../httpService';

const field = (event: VisitEvent, name: string) =>
  event.layers.flatMap(l => l.fields).find(([key]) => key === name)?.[1];

describe('访问网站全过程', () => {
  it('串联首次访问的 8 个阶段，使用相邻设备逐跳传输', () => {
    const { events, ip } = buildVisit(initialVisit);
    expect(events).toHaveLength(27);
    expect([...new Set(events.map(e => e.phase))]).toEqual(['DHCP', 'ARP', 'DNS', 'TCP', 'TLS', 'HTTP', '渲染', '关闭']);
    for (const event of events) {
      expect(event.route.length).toBeGreaterThan(0);
      event.route.forEach((id, i) => {
        expect(devices[id]).toBeTruthy();
        if (!i) return;
        const previous = event.route[i - 1];
        expect(TOPOLOGY_LINKS.some(link =>
          link.from === previous && link.to === id || link.from === id && link.to === previous)).toBe(true);
      });
    }
    expect(field(events[0], '源 IP')).toBe('0.0.0.0');
    expect(field(events[3], '默认网关')).toBe(field(events[4], '目标 IP'));
    expect(events[4].layers.map(l => l.name)).toEqual(['链路层']);
    expect(field(events[5], '源 MAC')).toBe(field(events[6], '目的 MAC'));
    expect(field(events[6], '源 IP')).toBe(ip);
    expect(field(events[6], '目的端口')).toBe('53');
    expect(field(events[13], '目的端口')).toBe(field(events[6], '源端口'));
    expect(events[20].layers.map(l => l.protocol)).toEqual(['HTTP / TLS', 'TCP', 'IPv4', 'Ethernet II']);
    expect(events[20].route).toEqual(['hostA', 'switch', 'gateway', 'webServer']);
    expect(field(events[20], '目的端口')).toBe('443');
    expect(events.slice(-4).map(e => field(e, '标志'))).toEqual(['FIN, ACK', 'ACK', 'FIN, ACK', 'ACK']);
  });

  it('HTTP 跳过 TLS，保留端口和查询参数，去掉片段，按实际载荷推进序号', () => {
    const address = 'http://test.org:8080/abc?q=1#part';
    const { events } = buildVisit({ ...initialVisit, address, dhcp: false, close: false });
    expect(events.some(e => ['DHCP', 'TLS', '关闭'].includes(e.phase))).toBe(false);
    expect(events.some(e => e.label.includes('.org 的 NS'))).toBe(true);
    const [request, response, ack] = events.filter(e => e.phase === 'HTTP');
    expect(request.raw).toContain('GET /abc?q=1 HTTP/1.1\r\nHost: test.org:8080');
    expect(request.raw).not.toContain('#part');
    expect(field(request, '目的端口')).toBe('8080');
    expect(Number(field(response, 'Ack'))).toBe(1 + utf8Length(request.raw!));
    expect(Number(field(ack, 'Ack'))).toBe(1 + utf8Length(response.raw!));
    expect(field(request, 'Connection')).toBe('keep-alive');
  });

  it('再次访问复用连接并使用 ETag 重新验证缓存', () => {
    const { events } = buildVisit({ ...initialVisit, mode: 'repeat' });
    expect(events.slice(0, 2).every(e => !e.layers.length && e.route.length === 1)).toBe(true);
    expect(events[2].raw).toContain('If-None-Match');
    expect(events[3].raw).toContain('304 Not Modified');
    expect(events[3].raw).not.toContain('<html>');
    expect(events[4].phase).toBe('渲染');
  });

  it('重传使用同一个初始序号，连接超时后没有 HTTP 请求', () => {
    const { events } = buildVisit({ ...initialVisit, mode: 'loss' });
    const tcp = events.filter(e => e.phase === 'TCP');
    expect(tcp[0].lost).toBe(true);
    expect(field(tcp[2], 'Seq')).toBe(field(tcp[0], 'Seq'));
    expect(field(tcp[3], 'Ack')).toBe('1');
    expect(events.some(e => e.phase === '渲染')).toBe(true);
    const timeout = buildVisit({ ...initialVisit, mode: 'timeout' }).events;
    expect(timeout[timeout.length - 1].label).toBe('连接超时');
    expect(timeout.some(e => e.phase === 'HTTP')).toBe(false);
  });

  it('限制为 HTTP(S) 域名输入', () => {
    for (const value of ['', 'not a url', 'file:///tmp', 'ftp://test.org', 'https://user:pass@test.org', '127.0.0.1']) {
      expect(parseAddress(value)).toBeNull();
    }
    expect(parseAddress('example.com')?.protocol).toBe('https:');
  });
});
