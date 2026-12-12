#!/usr/bin/env node
/**
 * 拥塞控制页面的可视化验收。
 *
 * 用法：
 *   1) npm start           # 先起 dev server
 *   2) npm run verify:ui
 *
 * 用系统里已装的 Edge / Chrome（playwright-core 只驱动浏览器，不额外下载 Chromium），
 * 检查：页面不出滚动条、画布不被撑出视口、飞行小球不越界、快重传能触发且不依赖 RTO。
 * 截图输出到 artifacts/ui/。
 *
 * 可用环境变量覆盖：VERIFY_URL、CHROME_PATH。
 */
import { chromium } from 'playwright-core';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const url = process.env.VERIFY_URL ?? 'http://localhost:3000/protocol/congestion';
const outDir = path.resolve('artifacts/ui');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const browsers = [
  process.env.CHROME_PATH,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  // GitHub Actions 的 ubuntu-latest 自带 Google Chrome
  '/usr/bin/google-chrome',
  '/usr/bin/google-chrome-stable',
  '/usr/bin/chromium-browser',
  '/usr/bin/chromium',
].filter(Boolean);
const executablePath = browsers.find(candidate => existsSync(candidate));
if (!executablePath) {
  console.error('未找到 Edge/Chrome，可用 CHROME_PATH 指定可执行文件路径');
  process.exit(2);
}

const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };
const text = page => page.evaluate(() => document.body.innerText);
const numberAfter = (source, label) => {
  const match = source.match(new RegExp(`${label}\\s*(\\d+)`));
  return match ? Number(match[1]) : 0;
};

/** 点开/点关某个开关行：label 文本所在 div 的最后一个子元素就是 Toggle */
const toggleByLabel = (page, label) => page.evaluate(name => {
  const row = [...document.querySelectorAll('div')].find(d => d.textContent?.trim() === name);
  row?.lastElementChild?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
}, label);

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath, headless: true });

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: 'load' });
  await sleep(1200);
  await page.screenshot({ path: path.join(outDir, 'idle.png') });

  check(await page.evaluate(() => document.documentElement.scrollHeight <= window.innerHeight + 1),
    '页面出现了纵向滚动条');

  const canvasBox = await page.getByTestId('congestion-canvas').boundingBox();
  check(canvasBox && canvasBox.y + canvasBox.height <= 900 + 1, '画布超出视口高度');

  // ── 场景 1：无丢包，检查多包飞行时小球是否都在画布内 ──
  await page.getByRole('button', { name: '0%', exact: true }).click();
  await page.getByRole('button', { name: '2x' }).click();
  await page.getByRole('button', { name: '⚡ 完整演示' }).click();

  let ballsShot = false;
  for (let i = 0; i < 400 && !ballsShot; i += 1) {
    await sleep(100);
    const snapshot = await page.evaluate(() => {
      const labels = [...document.querySelectorAll('span')].filter(s => /^#\d+$/.test(s.textContent.trim()));
      const box = document.querySelector('[data-testid="congestion-canvas"]').getBoundingClientRect();
      return {
        count: labels.length,
        canvas: { top: box.top, bottom: box.bottom },
        balls: labels.map(s => s.parentElement.getBoundingClientRect())
          .map(r => ({ top: r.top, bottom: r.bottom })),
      };
    });
    if (snapshot.count >= 10) {
      const outside = snapshot.balls.filter(ball => ball.top < snapshot.canvas.top - 1 || ball.bottom > snapshot.canvas.bottom + 1);
      check(outside.length === 0, `${outside.length} 个飞行小球越出画布（批次 ${snapshot.count} 个包）`);
      await page.screenshot({ path: path.join(outDir, 'inflight.png') });
      ballsShot = true;
    }
  }
  check(ballsShot, '演示中没捕捉到 10 个以上的并行小球');

  // ── 场景 2：指定丢两个包，验证 NewReno 逐个补发 ──
  await page.reload({ waitUntil: 'load' });
  await sleep(800);
  await toggleByLabel(page, '丢包模拟');
  await page.getByRole('button', { name: '0%', exact: true }).click();
  // 同一窗口丢两个包：先快重传 #8，收到部分 ACK 12 后再补发 #12（NewReno）
  await page.locator('input[placeholder="8,12"]').fill('8,12');
  await page.getByRole('button', { name: '2x' }).click();
  await page.getByRole('button', { name: '⚡ 完整演示' }).click();

  let partialAcks = 0;
  for (let i = 0; i < 400 && partialAcks === 0; i += 1) {
    await sleep(100);
    partialAcks = numberAfter(await text(page), '部分 ACK');
  }
  const stats = await text(page);
  check(numberAfter(stats, '快重传') >= 1, '指定丢包后没有触发快重传');
  check(partialAcks >= 1, '同一窗口两个丢包没有触发部分确认补发（NewReno）');
  check(numberAfter(stats, '重复 ACK') >= 3, '重复 ACK 计数不足 3');
  check(numberAfter(stats, 'RTO 超时') === 0, '快重传路径上仍然走了 RTO');
  await page.screenshot({ path: path.join(outDir, 'fast-retransmit.png') });

  // ── 场景 3：开启 SACK，同样的两个缺口应该一次补齐 ──
  await page.reload({ waitUntil: 'load' });
  await sleep(800);
  await toggleByLabel(page, '丢包模拟');
  await toggleByLabel(page, '选择确认 SACK');
  await page.getByRole('button', { name: '0%', exact: true }).click();
  await page.locator('input[placeholder="8,12"]').fill('8,12');
  await page.getByRole('button', { name: '2x' }).click();
  await page.getByRole('button', { name: '⚡ 完整演示' }).click();

  let sackDone = false;
  for (let i = 0; i < 400 && !sackDone; i += 1) {
    await sleep(100);
    sackDone = (await text(page)).includes('一次补齐');
  }
  const sackStats = await text(page);
  check(sackDone, 'SACK 模式下没有出现「一次补齐」日志');
  check(numberAfter(sackStats, '快重传') >= 1, 'SACK 模式没有触发快重传');
  check(numberAfter(sackStats, 'RTO 超时') === 0, 'SACK 路径上仍然走了 RTO');
  await page.screenshot({ path: path.join(outDir, 'sack.png') });

  // ── 场景 4：暂停应冻结轮次，继续后恢复推进 ──
  await page.reload({ waitUntil: 'load' });
  await sleep(800);
  await page.getByRole('button', { name: '2x' }).click();
  await page.getByRole('button', { name: '⚡ 完整演示' }).click();
  await sleep(2500);

  const rttBefore = numberAfter(await text(page), 'RTT 轮次');
  await page.getByRole('button', { name: '⏸ 暂停' }).click();
  await sleep(1500);
  const rttPaused = numberAfter(await text(page), 'RTT 轮次');
  await page.screenshot({ path: path.join(outDir, 'paused.png') });

  // 单步：推进一轮后应再次自动暂停
  const ackedBefore = numberAfter(await text(page), '已确认');
  await page.getByRole('button', { name: '⏭ 单步' }).click();
  await sleep(3000);
  const stepStats = await text(page);
  check(await page.getByRole('button', { name: '▶ 继续' }).isEnabled(), '单步后没有自动暂停');
  check(numberAfter(stepStats, '已确认') > ackedBefore, '单步没有推进任何数据');
  await page.screenshot({ path: path.join(outDir, 'step.png') });

  await page.getByRole('button', { name: '▶ 继续' }).click();
  await sleep(2500);
  const rttAfter = numberAfter(await text(page), 'RTT 轮次');

  check(rttBefore > 0, '暂停场景：演示没有开始');
  check(rttPaused === rttBefore, `暂停期间轮次仍在推进（${rttBefore} → ${rttPaused}）`);
  check(rttAfter > rttBefore, '继续后演示没有恢复推进');

  // ── 场景 5：HTTP 页面能发送请求并渲染报文 ──
  await page.goto(new URL('/protocol/http', url).href, { waitUntil: 'load' });
  await sleep(800);
  // 用 HTTP/2 + 2x：三个流并发，几秒内就能跑完
  await page.getByRole('button', { name: 'HTTP/2' }).click();
  await page.getByRole('button', { name: '2x' }).click();
  await page.getByRole('button', { name: '📨 发送请求' }).click();
  await sleep(700);
  check((await text(page)).includes('GET /index.html HTTP/1.1'), 'HTTP 页面没有显示请求报文');

  await sleep(2600);
  const httpDone = await text(page);
  check(httpDone.includes('HTTP/1.1 200 OK'), 'HTTP 页面没有显示响应报文');
  check(httpDone.includes('✅ 完成'), 'HTTP 请求没有走到完成状态');
  await page.screenshot({ path: path.join(outDir, 'http.png') });

  // ── 场景 6：DNS 递归解析 + 缓存命中 ──
  await page.goto(new URL('/protocol/dns', url).href, { waitUntil: 'load' });
  await sleep(800);
  await page.getByRole('button', { name: '2x' }).click();
  await page.getByRole('button', { name: '🔍 开始解析' }).click();
  await sleep(1800);
  check((await text(page)).includes('解析中'), 'DNS 页面没有进入解析状态');
  await sleep(3200);
  const dnsDone = await text(page);
  check(dnsDone.includes('93.184.216.34'), 'DNS 解析没有给出答案');
  check(dnsDone.includes('本机缓存'), 'DNS 页面没有展示缓存');
  await page.screenshot({ path: path.join(outDir, 'dns.png') });

  await page.getByRole('button', { name: /再次解析/ }).click();
  await sleep(1800);
  check((await text(page)).includes('缓存命中（两跳返回）'), 'DNS 缓存命中流程没有跑通');

  // ── 场景 7：DHCP DORA + 续租 + 释放 ──
  await page.goto(new URL('/protocol/dhcp', url).href, { waitUntil: 'load' });
  await sleep(800);
  await page.getByRole('button', { name: '2x' }).click();
  await page.getByRole('button', { name: '📡 开始获取地址' }).click();
  await sleep(1400);
  check((await text(page)).includes('进行中'), 'DHCP 页面没有进入 DORA 流程');
  await sleep(2600);
  const dhcpDone = await text(page);
  check(dhcpDone.includes('192.168.1.100'), 'DHCP 没有分配地址');
  check(dhcpDone.includes('BOUND'), 'DHCP 状态机没有走到 BOUND');
  await page.screenshot({ path: path.join(outDir, 'dhcp.png') });

  await page.getByRole('button', { name: /续租/ }).click();
  await sleep(1800);
  check((await text(page)).includes('续租成功（BOUND）'), 'DHCP 续租没有完成');

  await page.getByRole('button', { name: /释放/ }).click();
  await sleep(1400);
  check((await text(page)).includes('已释放，回到 INIT'), 'DHCP 释放没有完成');

  // ── 场景 8：ARP 广播解析 ──
  await page.goto(new URL('/protocol/arp', url).href, { waitUntil: 'load' });
  await sleep(800);
  await page.getByRole('button', { name: '2x' }).click();
  await page.getByRole('button', { name: '📣 发送 ARP 请求' }).click();
  await sleep(260);
  const broadcastPills = await page.evaluate(() => [...document.querySelectorAll('div')]
    .filter(node => node.textContent?.trim() === 'ARP Request（广播）').length);
  check(broadcastPills === 2, `ARP 广播没有同时发给两台主机（${broadcastPills}）`);
  await sleep(2400);
  const arpDone = await text(page);
  check(arpDone.includes('地址已解析'), 'ARP 没有完成解析');
  check(arpDone.includes('aa:bb:cc:00:00:02'), 'ARP 缓存没有写入 MAC');
  await page.screenshot({ path: path.join(outDir, 'arp.png') });

  // ── 场景 9：TCP 握手跑在统一拓扑上 ──
  await page.goto(new URL('/protocol/tcp', url).href, { waitUntil: 'load' });
  await sleep(900);
  await page.getByRole('button', { name: '2x' }).click();
  await page.getByRole('button', { name: '开始握手', exact: true }).click();
  await sleep(1600);
  const tcpMid = await text(page);
  check(tcpMid.includes('网关路由器'), 'TCP 页面没有使用统一拓扑');
  check(tcpMid.includes('SYN'), 'TCP 握手没有发出 SYN');
  await sleep(5200);
  const tcpDone = await text(page);
  check(tcpDone.includes('ESTABLISHED'), 'TCP 握手没有走到 ESTABLISHED');
  check(tcpDone.includes('93.184.216.34'), 'TCP 没有连到 Web 服务器地址');
  await page.screenshot({ path: path.join(outDir, 'tcp.png') });
} finally {
  await browser.close();
}

if (failures.length > 0) {
  console.error(`可视化验收失败（${failures.length}）：`);
  failures.forEach(item => console.error(` - ${item}`));
  console.error(`截图见 ${outDir}`);
  process.exit(1);
}
console.log(`可视化验收通过，截图见 ${outDir}`);
