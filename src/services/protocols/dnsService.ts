// DNS 递归解析：复用统一的局域网拓扑 + 步骤脚本
import { FlowNode, FlowStep } from '@/types/flowTypes';
import { topologyNodes } from './topology';

export type DnsRecordType = 'A' | 'AAAA';

/** 与 DHCP / ARP 共用同一张拓扑图 */
export const DNS_NODES: FlowNode[] = topologyNodes();

export interface DnsAnswer {
  domain: string;
  type: DnsRecordType;
  value: string;
  ttl: number;
  authoritative: string;
}

const ANSWERS: Record<DnsRecordType, string> = {
  A: '93.184.216.34',
  AAAA: '2606:2800:220:1:248:1893:25c8:1946',
};

/** 构造一次递归解析的完整问答脚本 */
export function buildDnsLookup(domain: string, type: DnsRecordType = 'A'): {
  steps: FlowStep[];
  answer: DnsAnswer;
} {
  const value = ANSWERS[type];
  const suffix = '.' + domain.split('.').pop();
  const answer: DnsAnswer = {
    domain,
    type,
    value,
    ttl: 3600,
    authoritative: 'ns1.' + domain,
  };

  const steps: FlowStep[] = [
    {
      id: 'query',
      from: 'hostA',
      to: 'localDns',
      label: `查询 ${domain} ${type}`,
      detail: `浏览器把递归查询交给本地 DNS（8.8.8.8）`,
    },
    {
      id: 'ask-root',
      from: 'localDns',
      to: 'rootDns',
      label: `问根：${suffix} 的 NS`,
      detail: '本地缓存未命中，从根服务器开始自上而下找',
    },
    {
      id: 'root-answer',
      from: 'rootDns',
      to: 'localDns',
      label: `返回 ${suffix} NS`,
      detail: '根服务器向递归解析器返回对应顶级域的名称服务器。',
    },
    {
      id: 'ask-tld',
      from: 'localDns',
      to: 'tldDns',
      label: `问 ${suffix}：${domain} 的 NS`,
      detail: '顶级域服务器知道谁管理这个域名',
    },
    {
      id: 'tld-answer',
      from: 'tldDns',
      to: 'localDns',
      label: `返回 ${answer.authoritative}`,
      detail: '拿到域名的权威服务器地址',
    },
    {
      id: 'ask-auth',
      from: 'localDns',
      to: 'authDns',
      label: `问权威：${domain} ${type}`,
      detail: '权威服务器持有这条记录的最终答案',
    },
    {
      id: 'auth-answer',
      from: 'authDns',
      to: 'localDns',
      label: `返回 ${value}`,
      detail: `A/AAAA 记录 + TTL ${answer.ttl} 秒`,
    },
    {
      id: 'to-client',
      from: 'localDns',
      to: 'hostA',
      label: `返回 ${value}`,
      detail: '本地 DNS 按 TTL 缓存结果，下次查询直接命中',
    },
  ];

  return { steps, answer };
}

/** 缓存命中：只走「客户端 ↔ 本地 DNS」两跳，不再递归 */
export function buildCachedLookup(answer: DnsAnswer): FlowStep[] {
  return [
    {
      id: 'cache-query',
      from: 'hostA',
      to: 'localDns',
      label: `查询 ${answer.domain} ${answer.type}`,
      detail: `本地 DNS 缓存命中（TTL ${answer.ttl}s），不需要再问根 / TLD / 权威`,
    },
    {
      id: 'cache-answer',
      from: 'localDns',
      to: 'hostA',
      label: `返回 ${answer.value}`,
      detail: '缓存未过期，两跳就拿到答案，省掉整个递归过程',
    },
  ];
}

