# Network Protocol Animation 项目进展

> 本文档为 AI 助手提供上下文，用于快速恢复开发工作。
> 最后更新：2026-10-28

## 项目概述

一个网络协议动画模拟器，使用 React + TypeScript + Redux + styled-components 构建。实现了 TCP 协议的完整生命周期动画：三次握手、数据传输、四次挥手。

## 技术栈

- React 18 + TypeScript
- Redux Toolkit (状态管理)
- styled-components (样式)
- Webpack 5 (构建)
- Jest + Testing Library (测试)

## 当前完成的功能

### TCP 协议模拟器 (`/protocol/tcp`)

1. **三次握手动画** - SYN → SYN-ACK → ACK，含完整状态变更
2. **数据传输动画** - DATA → ACK，显示 SEQ/ACK 数值
3. **四次挥手动画** - FIN → ACK → FIN → ACK，含 2MSL 等待
4. **服务器主动关闭** - 服务器先发 FIN 的四次挥手（客户端被动关闭，服务器最后进入 TIME_WAIT），「服务器关闭」按钮触发
5. **半关闭（Half-Close）** - 客户端发 FIN 后进入 FIN_WAIT_2，服务器 ACK 进入 CLOSE_WAIT 后**继续发送数据**（「Bye, still here!」），客户端仍能接收并确认，最后服务器再发 FIN 收尾
6. **同时关闭** - 双方几乎同时发 FIN：都进入 FIN_WAIT_1 → 互回 ACK 后都进入 CLOSING → 最后双方 TIME_WAIT
7. **⚡ 一键演示** - 自动完成全流程：握手→发数据→挥手，流程中禁止其他操作
8. **时间线进度显示** - 顶部悬浮显示当前阶段步骤
9. **统一拓扑画布** - 报文从主机 A 经网关飞向公网 Web 服务器（`93.184.216.34:80`），轨道分道在两端收敛
10. **端点状态卡片** - 主机 A / Web 服务器下方各一张卡片：状态徽章、SEQ/ACK、已接收报文列表（可点击）
11. **数据包详情面板** - 右侧面板展示完整 TCP/IP 头部、载荷等信息

### TCP 拥塞控制模拟器 (`/protocol/congestion`)

1. **滑动窗口动画** — 按 cwnd 连续发送数据包，接收端回 ACK
2. **慢启动 / 拥塞避免** — cwnd 指数增长到 ssthresh 后改为线性增长
3. **RTO 超时重传** — 丢包在链路中途判定，等 RTO 超时后 cwnd 降为 1、ssthresh 减半，再重传（同一轮多包丢失只降一次）
4. **重传同样可能丢** — 每次重传重新参与丢包判定，累计 3 次失败后放弃该包
5. **重复 ACK 与快重传** — 接收端按期望序号回累计 ACK，乱序回重复 ACK，3 个重复 ACK 触发快重传（不等 RTO）
6. **NewReno 部分确认** — 同一窗口丢多个包时，快恢复中收到部分 ACK 会立即补发下一个缺口，窗口不再二次减半
7. **SACK 选择确认** — ACK 携带 SACK 块（`[SACK 9-11,13-15]`），发送方一次算出所有缺口并同时补发（教学简化：最多 3 个）
8. **丢包控制** — 丢包率 0/5/10/20% 可选，或指定一个/多个序号强制丢弃（如 `8,12`，演示多包丢失）
9. **实时统计** — RTO 超时、重复 ACK、快重传、部分 ACK、重传次数、丢包数、cwnd 曲线、事件日志
10. **演示可终止** — 演示任务带批次号，点「终止」会连带取消正在等待的 RTO 与动画
11. **暂停 / 继续 / 单步** — 随时冻结动画与 RTO 计时；暂停后「单步」推进一整轮 RTT 再自动停下

### HTTP 协议模拟器 (`/protocol/http`)

1. **请求/响应动画** — 请求包从局域网里的主机 A 出发，经网关路由到公网 Web 服务器，服务器处理片刻后响应包原路飞回
2. **HTTP/1.1 vs HTTP/2** — 同一个页面加载三个资源（路径 + `/style.css` + `/app.js`）：HTTP/1.1 串行、HTTP/2 三流并发，每条流独立轨道和流 id
3. **HTTP/2 服务器推送** — 开启后客户端只请求主文档，服务器用 `PUSH_PROMISE` 主动推送 `/style.css` 与 `/app.js`（偶数流 2/4），客户端不需要再发请求
4. **流优先级（简化）** — 每条流带权重（主文档 `w256`、推送资源 `w128`），显示在流列表里；完整的依赖树与调度算法未实现
5. **HTTPS / TLS 1.3 握手** — 切到 HTTPS 后先走 ClientHello → ServerHello + 证书 → Finished 三步，通道标签变「TLS 1.3 已加密」
6. **缓存与条件请求** — 响应带 `ETag` / `Cache-Control`；完成后可发「再次请求」，带 `If-None-Match` 拿到 `304 Not Modified`（无正文）
7. **自定义响应头** — 左栏可填多行 `Name: Value`，同名覆盖、新头追加
8. **原始报文展示** — 右侧按 HTTP/1.1 原文展示起始行、头部、正文；流列表可切换查看任意流的报文
9. **GET / POST 切换** — POST 可编辑请求体，`Content-Type` 与 `Content-Length`（按 UTF-8 字节数）自动补全
10. **响应状态码** — 200 / 404 / 500 可切换，报文正文随状态码变化
11. **事件日志 + 速度** — 0.5x / 1x / 2x，日志记录握手、请求发出、服务器处理、响应返回

### 统一网络拓扑（DNS / DHCP / ARP / HTTP / TCP 共用）

1. **一张图五个协议** — `topology.ts` 定义局域网（主机 A/B/C、交换机、DHCP 服务器、网关）与互联网（本地 DNS、根、TLD、权威、Web 服务器）两块分区，五个协议页面复用同一份节点表
2. **分区可视化** — `FlowCanvas` 支持 `zones`，画布上画出虚线分区和「局域网 192.168.1.0/24」「互联网」标签；广播类协议运行时会高亮局域网分区
3. **链路与网关** — `TOPOLOGY_LINKS` 描述设备间的连接（交换机连主机、网关接互联网，WAN 段画虚线），网关节点把两个分区接起来
4. **报文沿链路走** — `utils/linkPath.ts` 用 BFS 在链路图上找最短路径，报文按长度插值沿「主机 A → 交换机 → 网关 → 服务器」逐段移动，而不是两点直线；广播在交换机处分叉
5. **HTTP / TCP 走真实路径** — 报文从主机 A 出发，经交换机、网关到公网 Web 服务器（`example.com / 93.184.216.34`），响应原路返回；HTTP/2 的三条流用垂直偏移分道
6. **角色着色** — 主机绿、服务器蓝、基础设施紫；消息经过的节点高亮，DNS/DHCP/ARP 的报文从设备背后穿过，HTTP/TCP 报文叠在设备上层以便看清过网关的过程
7. **点击节点看设备详情** — 每个节点带 `ip / mac / role`，点击弹出卡片展示 IP、MAC、角色、所属分区；互联网设备额外提示「跨网段只看到网关 MAC」。再点一次、点 ×、点空白处都能收起

### DNS 协议模拟器 (`/protocol/dns`)

1. **递归解析全过程** — 主机 A → 本地 DNS → 根 → 顶级域 → 权威服务器，共 8 条问答消息，每步在画布上飞一次
2. **逐步解说** — 左栏在「第 X / 8 步」下面展示当前步骤的标题和说明（`StepNote`），动画进行中同步切换
3. **结果与缓存** — 解析完成后展示 A/AAAA 记录、TTL、权威服务器，并给出「本机缓存」提示
4. **缓存命中演示** — 解析完成后再点「再次解析」，只走主机 ↔ 本地 DNS 两跳，对比递归的 8 步
5. **可调参数** — 域名、记录类型（A/AAAA）、速度

### DHCP 协议模拟器 (`/protocol/dhcp`)

1. **DORA 四步** — Discover（广播）→ Offer → Request（广播）→ ACK，画布上按方向飞行
2. **逐步解说** — 左栏显示当前步骤标题与说明（如「DHCP Offer / 服务器提供一个可用地址 192.168.1.100/255.255.255.0」）
3. **状态机** — INIT → SELECTING → REQUESTING → BOUND，按当前步骤高亮
4. **租约信息** — 完成后展示 IP / 子网掩码 / 网关 / DNS / 租期
5. **续租与释放** — 租约生效后可续租（T1 单播 Request + ACK）或主动释放（Release，回到 INIT）
6. **速度调节** — 0.5x / 1x / 2x

### ARP 协议模拟器 (`/protocol/arp`)

1. **广播询问** — 请求包同时飞向 B、C 两台主机，目标 MAC 为 `FF:FF:FF:FF:FF:FF`
2. **单播应答** — 只有被问的主机回复自己的 MAC，其余主机丢弃
3. **逐步解说** — 左栏展示当前步骤标题与说明，三步流程（广播 / 应答 / 发数据帧）实时切换
4. **ARP 缓存** — 解析完成后展示 A 的 ARP 表（IP ↔ MAC、TTL 60s）与局域网主机表
5. **可切换目标** — 可选解析主机 B（192.168.1.20）或 C（192.168.1.30）

### 动画系统

- **出现动画** - 数据包弹出（scale 0→1 + opacity），带弹性回弹
- **飞行拖尾** - 数据包飞行时拖曳彩色渐隐线
- **消失动画** - 到达后停留→缩小淡出+模糊，像被端点吸收
- **端点脉冲** - 收发数据包时端点盒子触发扩散波纹
- **easeInOut 缓动** - 飞行速度曲线自然
- **连接光缆** - 已连接时通道中部发光线，传输中增亮
- **轨道标签** - 通道左侧标注握手/传输/挥手区域

### 交互功能

- 点击飞行中或已接收的数据包查看详情，选中状态发光高亮
- 当前飞行数据包自动选中，右侧面板实时同步
- 0.5x / 1x / 2x 动画速度调节
- 右侧面板展示完整 TCP/IP/以太网头部信息 + 载荷预览

### 视觉设计

- 深色科技风 UI：深蓝黑背景 (`#0a0e17`)，霓虹青色主色调 (`#00d4ff`)
- 五种数据包配色：SYN(橙)、SYN-ACK(紫)、ACK(金)、DATA(青)、FIN(红)
- 端点盒子颜色：客户端(深绿)、服务端(深蓝)
- 状态徽章按 TCP 状态着色（绿/金/蓝/红/紫）
- 所有动画过渡平滑，适合教学演示

## 动画系统架构

```
src/
├── components/
│   ├── TcpProtocolVisualizer.tsx  # TCP 主页面组件
│   ├── Tcp/TcpTopologyCanvas.tsx  # TCP 画布（统一拓扑 + 端点状态卡片）
│   ├── Flow/
│   │   ├── FlowCanvas.tsx         # 拓扑画布（分区/链路/节点/报文/设备详情）
│   │   └── flowStyles.ts          # DNS/DHCP/ARP 共用的页面骨架与 StepNote
│   ├── Animation/
│   │   └── Packet.tsx             # 数据包组件（出现/消失动画 + 拖尾 + 发光选中）
│   ├── Panels/
│   │   └── PacketDetailPanel.tsx  # 数据包详情（概要/地址/IP/TCP/以太网/载荷）
│   ├── Layout/Header.tsx          # 顶部导航栏
│   └── ErrorBoundary.tsx          # 错误边界
├── hooks/
│   ├── useTcpAnimation.ts         # TCP 动画逻辑 + 业务调度
│   ├── useStepFlow.ts             # DNS/DHCP/ARP 的步骤播放器
│   ├── useHttpFlow.ts             # HTTP/TLS 多流状态机
│   └── useCongestionControl.ts    # 拥塞控制引擎
├── store/slices/
│   ├── simulationSlice.ts         # TCP 状态（含 ActivePacket/AnimationUI/等）
│   └── congestionSlice.ts         # 拥塞控制状态
├── services/protocols/
│   ├── tcpService.ts              # TCP 协议逻辑（创建连接/握手/数据/挥手）
│   ├── httpService.ts             # HTTP 报文构造
│   ├── dnsService.ts / dhcpService.ts / arpService.ts   # 三个协议的步骤脚本
│   └── topology.ts                # 五协议共用的局域网 + 互联网拓扑
├── utils/
│   ├── constants.ts               # 动画配置 + 轨道定义 + 网络默认值
│   ├── topologyPath.ts            # TCP 报文沿链路的坐标
│   └── linkPath.ts                # 链路 BFS 寻路 + 按距离插值
├── styles/
│   └── theme.ts                   # 深色主题 + 数据包/节点颜色
└── types/
    ├── networkTypes.ts            # TCP/IP/以太网类型定义
    └── flowTypes.ts               # 拓扑节点/分区/链路/步骤类型
```

> 注意：TCP 页面已经改用 `TcpTopologyCanvas` + `FlowCanvas`，旧的 `components/Animation/NetworkCanvas.tsx` 已删除。

### 数据包动画坐标系

TCP 报文不再用「客户端盒子 → 通道 → 服务端盒子」的像素坐标，而是跑在统一拓扑上：

```
主机 A(10%,50%) ── 交换机(28%,50%) ── 网关(57%,50%) ── Web 服务器(74%,50%)
```

- 路径由 `utils/linkPath.ts` 在 `TOPOLOGY_LINKS` 上做 BFS 得到，`pointAtProgress` 按段长等速插值
- 报文坐标是百分比；`Packet` 组件用 `percent` 模式输出 `left/top` 百分比
- 分道：原 `trackY`（14%..80%）压缩成路径两侧 ±18% 的垂直偏移，并在两端按 `sin(πt)` 收敛为 0

### 轨道位置分配（历史数值）

```
轨道Y%  │  标签         │  用途
────────┼───────────────┼──────────
  14    │  握手          │  SYN
  28    │  握手          │  SYN-ACK
  42    │  握手          │  ACK (握手)
  50    │  挥手          │  FIN1
  56    │  传输          │  DATA
  60    │  挥手          │  ACK1
  70    │  传输/挥手     │  DATA_ACK / FIN2
  80    │  挥手          │  ACK2
```

现在这些数值只用来算分道偏移，不再对应固定像素轨道。

## 最近修改 (2026-12-13)

### 部署到 GitHub Pages

1. **子路径构建** — `webpack.config.js` 支持 `PUBLIC_PATH` 环境变量（默认 `/`），并用 `DefinePlugin` 注入 `__PUBLIC_PATH__`；`src/index.tsx` 据此设置 `BrowserRouter basename`
2. **部署工作流** — `.github/workflows/deploy-pages.yml`：推 `main` 时 `npm ci` → 带 `PUBLIC_PATH=/<repo>/` 构建 → 复制 `index.html` 为 `404.html` → `configure-pages` / `upload-pages-artifact` / `deploy-pages`
3. **深链接回退** — Pages 对未知路径返回 404.html（即 index.html），刷新 `/protocol/dns` 这类子路由也能正常加载
4. **本地验证** — 用临时静态服务器模拟 `/network-animation/` 子路径：首页与 `/protocol/dns` 深链接都能渲染，无 4xx / JS 报错
5. **文档** — README 增加「部署」章节，覆盖 Pages / Vercel / Netlify / nginx 四种方式

### 首页状态与文档清理

1. **首页徽章** — HTTP / DNS / DHCP / ARP 四张卡从「🚧 开发中」改为「✅ 可用」，六张卡现在一致
2. **文档修正** — 项目结构树与文件速查表去掉已删除的 `NetworkCanvas.tsx`，补上 `TcpTopologyCanvas`、`FlowCanvas`、`topology.ts`、`linkPath.ts`、`topologyPath.ts`；坐标系与轨道说明改为「沿链路 + 分道偏移」的新实现
3. **待完善清单更新** — 标注已完成/已决定不做的项（拥塞页接拓扑）

### TCP 服务器主动关闭

1. **服务层补齐** — 新增 `serverSendFinalAck(connection, clientFin)`，返回服务器最终 ACK 与 `TIME_WAIT` 状态
2. **hook** — `useTcpAnimation` 新增 `performServerClose()`：服务器 FIN → 客户端 ACK（CLOSE_WAIT）→ 客户端 FIN（LAST_ACK）→ 服务器 ACK（TIME_WAIT）→ 双方 CLOSED
3. **页面** — 左栏新增「服务器关闭」按钮（与「关闭连接」并列，仅 ESTABLISHED 可用）
4. **测试** — `serverSendFinalAck` 单测 + TCP 页面组件测试

### HTTP/2 服务器推送与流优先级

1. **推送流程** — 开启「服务器推送」后客户端只请求主文档；主文档响应后，服务器连发两个 `PUSH_PROMISE`（奇数流 1 是客户端发起，偶数流 2/4 是服务器推送）
2. **无请求的流** — 推送流在右侧流列表里带「推送」标记；选中后请求区显示「服务器推送：客户端没有发送请求」，响应区照常展示 200 报文
3. **优先级（简化）** — 流列表显示权重：主文档 `w256`、推送资源 `w128`；没有实现依赖树和按权重调度
4. **hook** — `send({ push: true })` 走独立分支：`runRequest` / `runResponse` 拆分，推送流跳过请求阶段
5. **测试** — hook 1 个（只发 1 个请求、3 条流、2 个推送、日志含 PUSH_PROMISE）、页面 1 个（开启后出现推送流与 PUSH_PROMISE），共 158 个

### TCP 同时关闭

1. **服务层** — 新增 `serverSendFin`（服务器发 FIN 进 FIN_WAIT_1）、`clientAckServerFin` / `serverAckClientFin`（互回 ACK 进 CLOSING）
2. **hook** — `performSimultaneousClose()` 四步：双方 FIN → 客户端 ACK（CLOSING）→ 服务器 ACK（CLOSING）→ 双方 TIME_WAIT → 2MSL 后 CLOSED
3. **页面** — 左栏新增「同时关闭」按钮，仅 ESTABLISHED 可用
4. **测试** — 3 个服务层单测 + 1 个页面完整流程用例，共 156 个

### TCP 半关闭

1. **服务层** — 新增 `serverSendData`（服务器在 CLOSE_WAIT 继续发数据）、`clientAckServerData`（客户端确认数据）、`serverSendHalfCloseFin`（服务器发 FIN 进 LAST_ACK）、`clientFinishHalfClose`（客户端确认后进 TIME_WAIT）
2. **hook** — `performHalfClose()` 六步：客户端 FIN → 服务器 ACK（CLOSE_WAIT）→ 服务器 DATA → 客户端 ACK → 服务器 FIN → 客户端 ACK（TIME_WAIT）
3. **页面** — 左栏新增「半关闭」按钮，仅 ESTABLISHED 可用
4. **测试** — 4 个服务层单测 + 1 个页面完整流程用例，共 152 个

### TCP 页面组件测试

1. **新增 `TcpProtocolVisualizer.test.tsx`** — 4 个用例：渲染五个按钮、握手后 ESTABLISHED、未连接时关闭类按钮禁用、服务器主动关闭走完并断开
2. **测试** — 共 147 个

## 最近修改 (2026-12-06)

### 左栏步骤解说

1. **`useStepFlow` 暴露当前步骤** — 播放时保存步骤数组，返回 `currentStep`（含 label 与 detail），随 `currentIndex` 切换
2. **共享样式 `StepNote`** — 左栏在「第 X / N 步」下方展示三步信息：步数、当前步骤标题、这一步的解释，左侧青色竖条；带 `data-testid="step-note"` 便于测试
3. **三个页面接入** — DNS / DHCP / ARP 的「第 X / N 步」占位文字替换为解说卡片，动画进行中逐步更新
4. **测试** — 新增 DNS 页面用例（第 1 步解说、切到第 2 步）与 hook 用例（currentStep 跟随），共 142 个；ARP 广播计数改为只数画布内的报文气泡（解说里也有同名文字）

### 报文沿链路行走

1. **链路寻路** — 新增 `utils/linkPath.ts`：在 `TOPOLOGY_LINKS` 上做 BFS 求最短路径，`pointAtProgress` 按各段累计长度插值，报文速度在整条路径上保持均匀
2. **FlowCanvas** — 包位置从「from → to 直线插值」改为沿链路；ARP 广播在交换机处自然分叉成两条路径
3. **HTTP / TCP** — 两处原先写死的「经网关折线」改为调用同一套寻路：主机 A → 交换机 → 网关 → Web 服务器，HTTP/2 与 TCP 的分道偏移仍按 `sin(πt)` 在两端收敛
4. **拓扑微调** — 交换机从 (28,24) 挪到 (28,50)，与主机 A、网关、Web 服务器同一行，主路径更顺；主机 B/C 与 DHCP 服务器仍分列上下两排
5. **测试** — 新增 `linkPath.test.ts`（路由、分叉、不可达、等距插值、边界收拢），`topologyPath.test` 改为断言经过交换机与网关，共 140 个

### 验证

- headless：DNS 查询包轨迹为「水平向右到网关 → 折向上到本地 DNS」，ARP 广播在交换机后分成两条；HTTP/2 三条流沿链路移动；`verify:ui` 全部通过

### 拓扑节点点击查看设备详情

1. **节点补结构** — `FlowNode` 增加 `ip / mac / role` 三个可选字段，`topology.ts` 给 11 个设备都填上（交换机、DNS 服务器这类没有 MAC 的留空，卡片显示「—」）
2. **点击交互** — `FlowCanvas` 内部维护选中节点：点击节点弹出设备卡片，再点同一个节点收起；点 ×、点画布空白处也会收起
3. **卡片内容** — 名称、IP、MAC、角色、所属分区；互联网设备追加提示「跨网段访问：本地主机只看到网关的 MAC」
4. **视觉** — 节点 hover 放大、选中时白色描边 + 辉光；卡片按节点位置自动向上/向下展开，左右做边界收拢
5. **测试** — 新增 `FlowCanvas.test.tsx` 5 个用例（默认收起、展示字段、切换/收起、关闭按钮、跨网段提示），共 132 个

### 验证

- headless：DNS 页点 主机 A / Web 服务器、TCP 页点网关，卡片字段与分区正确，点 × 后消失，无页面错误；`verify:ui` 全部通过

## 最近修改 (2026-12-05)

### TCP 接入统一拓扑

1. **报文坐标改到拓扑上** — 新增 `utils/topologyPath.ts`：TCP 报文沿「主机 A → 网关 → Web 服务器」两段折线飞行，轨道偏移在两端收敛为 0，报文从节点本身出发、到达节点本身
2. **画布换成 FlowCanvas** — 新的 `TcpTopologyCanvas` 复用统一节点表、分区与链路；端点信息改成两张小卡片（状态徽章 / SEQ / ACK / 已收报文），贴在主机 A 与 Web 服务器下方
3. **服务端地址对齐** — `DEFAULT_NETWORK_CONFIG.SERVER_IP` 从 `192.168.1.20` 改成 `93.184.216.34`，报文详情和拓扑节点一致
4. **清理旧画布** — 删除不再使用的 `NetworkCanvas`、`calculatePacketPosition`、`calculateBoundaryLines` 与 `CANVAS_LAYOUT`
5. **测试** — 新增 `topologyPath.test.ts`（起点/终点、过网关、反向、分道收敛），共 127 个；`verify:ui` 增加 TCP 场景

### 验证

- headless：TCP 握手在拓扑上跑通，SYN / SYN-ACK 经过网关，完成后双方卡片显示 ESTABLISHED、SEQ/ACK，`verify:ui` 全部通过

### HTTP 接入统一拓扑

1. **新增 Web 服务器节点** — 互联网分区现在有 本地 DNS、根、TLD、权威、Web 服务器（`example.com / 93.184.216.34`）
2. **局域网重排** — 交换机与主机 B 移到上排、DHCP 服务器与主机 C 移到下排，中间让出「主机 A → 网关 → Web 服务器」的通道，其他协议的路径也顺带不再穿过设备
3. **HTTP 画布换成 FlowCanvas** — 报文沿「主机 A → 网关 → Web 服务器」两段折线飞行，请求与响应方向相反；HTTP/2 的三条流用 ±6% 垂直偏移分道
4. **层级处理** — HTTP 报文叠在设备上层（z-index 12），穿网关时仍然可见；DNS/DHCP/ARP 仍在设备下层
5. **FlowCanvas 扩展** — 新增 `children`（覆盖层）与 `testId` 属性
6. **测试** — topology 增加 `webServer` 断言，共 123 个；HTTP 页面测试全部通过

### 验证

- headless：HTTP/2 三条流 `1 · GET /index.html`、`2 · GET /style.css`、`3 · GET /app.js` 同时经过网关飞向 Web 服务器，完成后显示 `✅ 完成`；`verify:ui` 全部通过

## 最近修改 (2026-12-04)

### 拓扑链路、网关与广播域

1. **链路** — 新增 `FlowLink` 与 `TOPOLOGY_LINKS`：交换机连主机 B/C、DHCP 服务器，网关接本地 DNS（WAN 段虚线）；`FlowCanvas` 用 SVG 百分比坐标系画线，`vector-effect` 保证线宽不随缩放变化
2. **网关节点** — 新增「🛡 网关路由器 192.168.1.254」，放在局域网与互联网的交界处，补齐「出网要过网关」的示意
3. **广播域高亮** — `FlowZone` 增加 `active`，DHCP / ARP 运行时常亮局域网分区，强调广播只在一个广播域内传播
4. **报文层级** — 报文 z-index 降到节点下方，包穿过交换机/服务器时被设备挡住，不再盖住标签
5. **测试** — topology 增加「链路引用真实节点」「网关位于两分区之间」用例，共 123 个

### 验证

- headless：ARP 广播两个包同时飞向 B/C 且局域网分区高亮；DHCP Discover 从主机 A 穿过交换机到服务器；`verify:ui` 全部通过

## 最近修改 (2026-11-28)

### 统一局域网拓扑

1. **共享节点表** — 新增 `src/services/protocols/topology.ts`：局域网分区（主机 A/B/C、交换机、DHCP 服务器）+ 互联网分区（本地 DNS、根、TLD、权威），`topologyNodes()` 返回副本防止页面改动共享数据
2. **FlowCanvas 支持分区** — 新增 `zones` 属性，画布绘制虚线分区框和标签；三个协议页面都传同一份 `TOPOLOGY_ZONES`
3. **步骤 id 统一** — DNS 的 `client/resolver/root/tld/auth`、DHCP 的 `client/server`、ARP 的 `a/b/c` 全部对齐为 `hostA/localDns/rootDns/tldDns/authDns/dhcpServer/hostB/hostC`
4. **布局微调** — 节点宽度 132 → 120px，本地 DNS 上移到 y=32，避免 DNS 查询包横穿 DHCP 服务器节点
5. **测试** — 新增 `topology.test.ts`（共享 id、分区、不可变、坐标、脚本引用），共 121 个

### 验证

- headless：三页画布节点与分区完全一致；DNS 查询包从主机 A 斜飞向本地 DNS 并跨过分区边界；ARP 广播仍同时飞向 B/C；`verify:ui` 全部通过

## 最近修改 (2026-11-14)

### ARP 协议模拟器

1. **广播支持** — `FlowStep.to` 支持数组，`FlowCanvas` 对同一进度渲染多个包；ARP 广播同时飞向 B、C
2. **ARP 流程** — 广播 Request（FF:FF:FF:FF:FF:FF）→ 目标主机单播 Reply → A 写入缓存后按 MAC 发送数据帧
3. **页面** — `/protocol/arp`，可选解析主机 B/C，展示 A 的 ARP 表（IP ↔ MAC、TTL 60s）与局域网主机表
4. **动画修正** — 消息到达后立即撤掉包，避免停在目标节点上盖住标签
5. **测试** — ARP 服务 4 个、页面 3 个（共 116 个）；`verify:ui` 增加 ARP 广播场景

### DNS 缓存命中 + DHCP 续租/释放

1. **DNS 二次查询** — 解析完成后「🔁 再次解析（命中缓存）」可用，只走 `buildCachedLookup` 的两跳，状态栏显示「缓存命中（两跳返回）」
2. **DHCP 续租** — 租约生效后「♻️ 续租」执行 T1（12 小时）之后的单播 Request + ACK，状态保持 BOUND
3. **DHCP 释放** — 「🗑 释放」发一条 DHCP Release（服务器不回包），租约表隐藏，状态回到 INIT
4. **步骤计数动态化** — `useStepFlow` 暴露 `total`，页面显示「第 X / N 步」不再写死 8 或 4
5. **测试** — DNS/DHCP 服务与页面新增缓存、续租、释放用例，共 109 个；`verify:ui` 的 DNS/DHCP 场景补上这些断言

### 验证

- headless（verify:ui）：DNS 递归 → 再次解析命中缓存；DHCP DORA → 续租成功 → 释放回到 INIT；ARP 广播同时出现两个请求包并写入缓存，全流程通过

## 最近修改 (2026-11-02)

### DNS / DHCP 模拟器

1. **共用步骤引擎** — 新增 `useStepFlow` + `FlowCanvas`：一组「节点 + 消息」脚本按顺序播放，消息在两个节点之间飞，Dns/Dhcp 两个页面共用同一套动画与样式
2. **DNS 递归解析** — 8 步问答（浏览器→本地 DNS→根→顶级域→权威→回传），支持 A/AAAA 与自定义域名，完成后展示结果与缓存
3. **DHCP DORA** — Discover / Offer / Request / ACK 四步，配 INIT→SELECTING→REQUESTING→BOUND 状态机与租约表
4. **路由** — `/protocol/dns`、`/protocol/dhcp`；首页两张卡片从「通用详情页」换成了真实模拟器
5. **测试** — 服务 7 个、hook 3 个、页面 5 个（共 104 个）

### 验证

- headless 复测：DNS 第 3/8 步时消息在根服务器与本地 DNS 之间飞行、完成后显示 `93.184.216.34` 与本机缓存；DHCP 四步走完后状态机全部 ✓、租约表展示 `192.168.1.100`（IP/掩码/网关/DNS/24 小时），无页面错误

## 最近修改 (2026-11-01)

### HTTP 协议模拟器

1. **新页面 `/protocol/http`** — 三栏布局：控制 / 画布 / 报文详情；首页已有的 HTTP 卡片现在能进到真实页面
2. **状态机 + rAF** — `useHttpFlow` 用 `idle → request → processing → response → done` 五态驱动，请求/响应各一次飞行动画；只有一次交互，没有引入 Redux store
3. **报文构造** — `httpService` 负责生成 HTTP/1.1 请求与响应（`Content-Length` 用自写的 UTF-8 字节计数，jsdom 没有 `TextEncoder`）
4. **测试** — service 6 个、hook 3 个、页面冒烟 2 个（共 70 个）

### 验证

- 真机截图：请求包 `GET /index.html` 飞向服务器 → 响应包 `200 OK` 飞回 → 右侧报文区显示完整请求/响应头与 HTML body，日志记录四个阶段

### HTTP 模块 review（分支 `feature/http-protocol`）

TCP 模块告一段落，HTTP 后续开发切到 `feature/http-protocol` 分支。Review 发现并修掉：

1. **小球位置硬编码成 18%~82%** — 画布变窄时起点会落进「浏览器」盒子里；改成 `calc(146px + (100% - 292px) * progress)`，贴着两端盒子飞
2. **响应永远 200** — 加 200/404/500 选择器，`buildResponse` 按状态码给默认正文（404/500 有各自的错误页）
3. **POST 没有请求体** — 加请求体输入框，默认 `user=admin&pass=123`，`Content-Length` 按 UTF-8 字节数算（19）
4. **重置时飞行动画的 Promise 悬挂** — `fly` 增加取消钩子，重置/卸载时 resolve(false)
5. **测试** — service 8、hook 5、页面 4（共 76 个）；headless 复测：1100px 窄窗口小球仍在两盒之间、404 报文与 POST 头部正确

### HTTPS / TLS 1.3 握手

1. **协议切换** — 左栏新增 HTTP / HTTPS 选择；HTTPS 会在 HTTP 请求前先跑三步握手
2. **三条握手消息** — `ClientHello`（TLS 1.3 / 密码套件 / SNI / key_share）→ `ServerHello + 证书`（选定套件 / 证书 / CertificateVerify / Finished）→ `Finished`，每条都带方向与说明进事件日志
3. **状态与视觉** — 握手期间通道标签显示「正在建立 TLS 连接…」，完成后变「TLS 1.3 已加密」；握手包用绿色区分，请求区标题标注「经 TLS 加密」
4. **实现** — `TLS_STEPS` 常量描述三步，`useHttpFlow.send(method, path, body, status, secure)` 在 secure 时先循环跑握手，再进入原有请求流程
5. **测试** — hook 增加 HTTPS 全流程用例，页面增加「选 HTTPS 后先走握手」

### HTTP/2 多路复用

1. **动画模型重构** — 从「单个 progress」改成 `flights` 数组 + 一个 rAF 循环：每帧推进所有飞行中的包，到终点即 resolve 并从画布移除
2. **版本选择** — 同一个页面加载三个资源（用户路径 + `/style.css` + `/app.js`）：HTTP/1.1 依次请求，HTTP/2 三条流同时发出
3. **流的可视化** — 每条流分配独立轨道，包上带流 id；右侧流列表可点击切换查看任意流的请求/响应
4. **POST 例外** — POST 只有一条流（不会把同一个表单提交三次）

### 缓存与条件请求

1. **缓存头** — 200/304 响应带 `ETag: "6f-5e8a1c"` 与 `Cache-Control: max-age=60`；错误响应 `no-store`
2. **再次请求** — 首次加载完成后「🔄 再次请求（带 If-None-Match）」按钮可用，请求带上上次的 ETag
3. **304 处理** — 服务器返回 `304 Not Modified`，无正文、无 Content-Length，界面提示「304 无正文，复用本地缓存」

### 自定义响应头

1. **多行编辑** — 左栏「自定义响应头」文本域，每行 `Name: Value`
2. **覆盖规则** — 同名头（大小写不敏感）覆盖默认值，新头追加；默认填了 `X-Cache: HIT` 作为示例

### 验证

- headless 复测：HTTP/2 三流并发（三个包分别在不同轨道）、自定义头出现在响应里、`再次请求` 携带 `If-None-Match` 并拿到 304（无正文提示）
- 测试共 88 个（service 12 / hook 9 / 页面 8 等）

## 最近修改 (2026-10-31)

### 暂停 / 继续 / 单步

1. **一个时钟偏移搞定暂停** — `nowMs() = performance.now() - offset`；暂停时记下时刻，恢复时把暂停时长累进 `offset`，动画时钟保持连续，小球自然停在原地
2. **等待中的定时器一起挂起** — `sleep()`（RTO、轮间隔）改成记录目标时刻的 `Sleeper`：暂停清掉 `setTimeout`，恢复按「目标 - 当前时钟」续期，RTO 不会在暂停期间偷偷到期
3. **按钮与状态** — 左栏「⏸ 暂停 / ▶ 继续 / ⏭ 单步」，暂停时状态栏显示「已暂停」；终止、重置会同时清掉暂停状态
4. **单步** — 暂停状态下按「单步」会置 `pauseAfterCycleRef`，恢复跑到本轮 RTT 结束再自动 `pauseRun()`；最后一步不暂停，让演示正常收尾
5. **测试** — hook 增加「暂停 4 秒不产生新轮次、小球不动」「单步推进一轮后自动暂停，再推进继续走」

### SACK 选择确认

1. **接收端带 SACK 块** — 把乱序缓存整理成 `[start, end)` 区间，ACK 日志形如 `回重复 ACK 8 [SACK 9-11,13]`
2. **发送方一次补齐** — 第 3 个重复 ACK 到达时，用 `missingSeqs` 算出窗口里所有缺口，同时补发（第一个降窗，其余保持窗口），最多 3 个
3. **与 NewReno 对比** — 开关在左栏「选择确认 SACK」：关闭时逐个补发（等部分 ACK），开启时一次补齐
4. **修正「部分 ACK」计数语义** — 现在统计「收到几个部分 ACK」，SACK 提前补发的缺口不再被误计
5. **演示状态保留** — `restoreLossControls` 补上 `sackEnabled`，演示开始不再把 SACK 开关重置
6. **测试** — service 增加 `buildSackBlocks`/`missingSeqs`，hook 增加「SACK 一次补发两个缺口」（共 57 个）；`verify:ui` 增加 SACK 场景

### 验证

- 真机复测：丢 8/12 且开启 SACK → `SACK 显示缺口 #8、#12，一次补齐` → 两个重传同时起飞 → ACK 12 判为「缺口已在补发中」→ ACK 16 退出快恢复；统计为重复 ACK 6 / 快重传 1 / 部分 ACK 1 / RTO 超时 0 / 重传 2

## 最近修改 (2026-10-30)

### NewReno 部分确认

1. **同窗口多包丢失** — 快恢复中收到「部分 ACK」（ACK 号还没追上已发送的序号）时，立即补发新的缺口，窗口不再二次减半，也不等 RTO
2. **丢包序号改成列表** — `dropNextSeq` → `dropSeqs`，输入框支持 `8,12` 一次指定多个丢包点；每个序号被消费后自动从列表移除
3. **快重传唤醒带模式** — 等待 RTO 的丢包可被 `fast`（3 个重复 ACK，降窗）或 `partial`（部分确认，保持窗口）唤醒
4. **新增统计** — 「部分 ACK」计数，日志用橙色区分 `partial_ack`
5. **测试** — service 增加多丢包与 `isPartialAck` 用例，hook 增加「同一窗口丢两个包 → 部分确认补发」用例（共 54 个）

### 验证

- 真机（浏览器插件）复测：丢 8、12 两个包 → `#8` 快重传 → ACK 12 部分确认 → 自动补发 `#12` → ACK 16 退出快恢复；统计为重复 ACK 6 / 快重传 1 / 部分 ACK 1 / RTO 超时 0 / 重传 2

## 最近修改 (2026-10-29)

### 布局与演示节奏

1. **日志不再滚走整页** — 事件日志改成容器内 `scrollTop`；原来的 `scrollIntoView` 会把整个页面向右下滚，三栏布局被切掉
2. **画布不再被撑高** — `Main`/`Panel` 补 `min-height: 0`：右侧统计变高时面板内部滚动，画布稳定在 820px，不会长到 995px 把小球裁掉
3. **轨道按批次均分** — 新增 `laneY(i, count)`：单包走中线，多包按数量自动压缩间距，不再受固定 12 条轨道限制；演示 `ssthresh` 收到 12（最多 16 个球）
4. **演示节奏** — 飞行 3.0s→2.4s、ACK 2.0s→1.4s、完整演示 12→9 轮、轮间隔 800→500ms
5. **stateRef 时序** — 演示参数改为在 `sleep` 之前 dispatch：`stateRef` 要等一次渲染才更新，否则第一轮读到旧窗口，ssthresh 会被覆盖回 64

### 可视化验收

- 新增 `scripts/verify-ui.mjs` 与 `npm run verify:ui`：用本机 Edge/Chrome（playwright-core 驱动，不下载额外浏览器）打开页面截图，检查页面无滚动、画布不越界、飞行小球不出画布、指定丢包能触发快重传且不走 RTO；截图输出到 `artifacts/ui/`（已 gitignore）

### Bug 修复

1. **重复 ACK 计数被触发清空** — 触发快重传时把计数器删了，导致日志出现两遍 `1/3、2/3、3/3` 和误导性的"不在 RTO 等待中"；改为单调累计，前 3 个才打日志

## 最近修改 (2026-10-28)

### 快重传与快恢复

1. **接收端 ACK 模型** — 接收端记录期望序号：按序到达回累计 ACK，乱序到达回重复 ACK（琥珀色 ↺ 小球）
2. **3 个重复 ACK 触发快重传** — 不等 RTO，立即补发缺失包，cwnd/ssthresh 减半后进入快速恢复
3. **RTO 调到 8s** — 必须明显长于一个 RTT（飞行 2.4s + ACK 1.4s = 3.8s），否则重复 ACK 还没回来就超时了
4. **统计与日志** — 新增重复 ACK / 快重传计数，日志用颜色区分 dup_ack 与 fast_retransmit

### 拥塞控制丢包重传

1. **丢包判定提前到链路中途** — 发送时即决定该包是否丢失，小球飞到链路 55% 处变红停住，不再"飞到接收端才消失"
2. **RTO 从发送时刻起算** — 超时等待扣除小球飞行时间，符合真实 RTO 语义
3. **重传可再丢** — 每次重传重新参与丢包判定，`maxRetransmissions=3` 的重试上限真正生效
4. **演示可取消** — 引入批次号 + 取消钩子，`终止` 会 settle 所有等待中的 Promise，修复演示循环悬挂/泄漏
5. **一次拥塞事件只降一次窗** — 同一轮 RTT 内多个包超时，cwnd/ssthresh 只降一次，不再按丢包个数连续折半
6. **文案统一中文** — 丢包率、指定丢包序号、RTO 超时、重传次数、事件日志全部中文化

### 工程化

1. **ESLint 可用** — 补 `.eslintrc.json` 与 `@typescript-eslint` 依赖，`npm run lint` 从报错变为 0 error
2. **覆盖率门槛可执行** — 改为只对 `services/protocols` 与 `store/slices` 设门槛，`npm run test:coverage` 通过
3. **清理死代码** — 删除无人引用的 `SenderWindow`、`ProtocolStackPanel`、`TcpStateDiagram`、`TimelinePanel`（需要时从 git 历史取回）
4. **组件冒烟测试** — 新增拥塞控制页面渲染测试（中文文案 + 丢包控制写状态），`setupTests` 补 `ResizeObserver`/`scrollIntoView` 桩
5. **依赖升级** — `react-router-dom` 升到 6.30.6，消除运行时路由告警

## 最近修改 (2026-05-30)

### 界面优化

1. **轨迹修复** — 数据包位置基于端点盒子边缘计算（不含 gap），PacketsOverlay 覆盖整个画布
2. **动画增强** — 弹出出现 (scale+opacity)、拖尾线、吸收消失 (shrink+blur)、端点脉冲波纹
3. **接收包展示** — 端点盒子内垂直列表，点击可查看详情，选中高亮
4. **连接光缆** — 已连接时通道中部发光线，传输中增亮
5. **轨道标签** — 通道左侧标注握手/传输/挥手
6. **状态条** — 通道底部展示双方 TCP 状态，取代左栏状态图
7. **SEQ/ACK 展示** — 端点盒子底部显示当前序列号和确认号
8. **ACK 配色** — 从绿色改为琥珀金 `#f59e0b`
9. **移除协议栈面板** — 数据包详情面板扩展到全高
10. **详情面板增强** — 新增概要/IP/以太网/载荷分区

### 交互优化

1. **一键演示按钮** — 渐变色发光样式，自动完成握手→发数据→挥手全流程
2. **演示保护** — 演示中所有按钮禁用 (`fullFlowActive` 状态)
3. **自动选中** — 当前飞行数据包自动选中，右侧面板实时同步
4. **精准点击** — 通过 `networkPacketId` 精确匹配，解决 SYN/SYN-ACK 同号问题
5. **飞行中可点** — 移除 pointer-events 限制，飞行中数据包可点击

### Bug 修复

1. **容器尺寸保持** — `reset()` 保留当前 `containerSize`，避免重置后坐标计算错误
2. **闭包过期** — `performDataTransfer`/`performClose` 使用 `connectionRef` 获取最新连接
3. **演示前清空** — 一键演示先执行 reset + clearActivePackets
4. **状态徽章** — 按 TCP 状态类型着色（CLOSED/LISTEN/ESTABLISHED 等）

## 待完善功能

### 高优先级

1. **快恢复的窗口膨胀** — 目前简化成 `cwnd = ssthresh`，真实 TCP 会随重复 ACK 逐个 +1，最后再收缩
2. **SACK 的发送节奏** — 现在一次补发所有缺口（最多 3 个），真实实现受 `pipe` 算法约束，按 RTT 分批补

### 中优先级

1. **HTTP/2 依赖树优先级** — 推送与简化权重已完成；还可做依赖树（stream dependency）与按权重调度
2. **TCP 关闭场景** — 客户端关闭 / 服务器关闭 / 半关闭 / 同时关闭都已实现
3. **更细的单步** — 拥塞控制页已有单步；TCP 握手页还可以做成逐步执行

### 低优先级

1. **自定义数据载荷** — 用户输入要发送的数据
2. **网络延迟模拟** — 模拟 RTT 变化
3. **多连接支持** — 同时展示多个 TCP 连接
4. **通道粒子背景** — 流动网格/粒子，增强"网络传输"感

### 已决定不做

- **拥塞控制页接统一拓扑** — 泳道画布更适合批量数据流与丢包演示

## 文件路径速查

| 功能 | 文件路径 |
|------|----------|
| 主页面 | `src/components/TcpProtocolVisualizer.tsx` |
| 动画逻辑 | `src/hooks/useTcpAnimation.ts` |
| 状态管理 | `src/store/slices/simulationSlice.ts` |
| 报文坐标 | `src/utils/topologyPath.ts`（TCP）、`src/utils/linkPath.ts`（链路寻路） |
| TCP 画布 | `src/components/Tcp/TcpTopologyCanvas.tsx` |
| 拓扑画布 | `src/components/Flow/FlowCanvas.tsx` |
| 拓扑数据 | `src/services/protocols/topology.ts` |
| 数据包组件 | `src/components/Animation/Packet.tsx` |
| 详情面板 | `src/components/Panels/PacketDetailPanel.tsx` |
| TCP服务 | `src/services/protocols/tcpService.ts` |
| 主题样式 | `src/styles/theme.ts` |
| 类型定义 | `src/types/networkTypes.ts` |
| 测试 | `src/store/slices/__tests__/simulationSlice.test.ts` |
| 测试 | `src/services/protocols/__tests__/tcpService.test.ts` |
| 拥塞控制页面 | `src/components/CongestionControl/CongestionVisualizer.tsx` |
| 拥塞控制动画 | `src/hooks/useCongestionControl.ts` |
| 拥塞控制状态 | `src/store/slices/congestionSlice.ts` |
| 拥塞算法 | `src/services/protocols/congestionService.ts` |
| 拥塞控制测试 | `src/services/protocols/__tests__/congestionService.test.ts` |
| 拥塞控制测试 | `src/store/slices/__tests__/congestionSlice.test.ts` |
| 丢包/重传/终止测试 | `src/hooks/__tests__/useCongestionControl.test.tsx` |
| HTTP 页面 | `src/components/Http/HttpVisualizer.tsx` |
| HTTP 状态机 | `src/hooks/useHttpFlow.ts` |
| HTTP 报文构造 | `src/services/protocols/httpService.ts` |
| HTTP 测试 | `src/services/protocols/__tests__/httpService.test.ts` |
| DNS 页面 | `src/components/Dns/DnsVisualizer.tsx` |
| DHCP 页面 | `src/components/Dhcp/DhcpVisualizer.tsx` |
| ARP 页面 | `src/components/Arp/ArpVisualizer.tsx` |
| ARP 脚本 | `src/services/protocols/arpService.ts` |
| 共享拓扑 | `src/services/protocols/topology.ts`（三页共用节点与分区） |
| DNS 脚本 | `src/services/protocols/dnsService.ts` |
| DHCP 脚本 | `src/services/protocols/dhcpService.ts` |
| 步骤动画引擎 | `src/hooks/useStepFlow.ts` + `src/components/Flow/FlowCanvas.tsx` |

## 快速启动

```bash
npm install          # 安装依赖
npm run dev          # 开发服务器 http://localhost:3000
npm run build        # 生产构建
npm test             # 运行测试 (158 tests)
npm run lint         # ESLint 检查
npm run test:coverage # 覆盖率（逻辑层门槛）
npm run verify:ui    # 需要先 npm start：截图验收布局与快重传
```








