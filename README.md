# Network Protocol Simulator 🌐

![CI](https://github.com/lang22/network-animation/actions/workflows/ci.yml/badge.svg)

NetLab 是一个交互式的网络协议动画模拟器，帮助理解 TCP/IP 协议的工作原理。

## V2.0 综合实验 · 访问网站全过程

从首页点击「访问网站全过程」或打开 `/protocol/visit`。输入带域名的 HTTP 或 HTTPS 网址，点击「访问」。省略协议时默认使用 HTTPS。地址仅用于本地教学模拟，不发起真实请求。

| 场景 | 观察重点 |
| --- | --- |
| 首次访问 | 可选 DHCP、网关 ARP、DNS 递归解析、TCP 三次握手、HTTPS 的 TLS 1.3 握手、HTTP 报文、渲染和可选的四次挥手 |
| 再次访问 | 预设本机已有 DNS 和页面缓存、同源连接仍可复用。使用 ETag 重新验证，收到 304 后从缓存渲染 |
| 丢包重传 | 首次 SYN 丢失，超时后用相同序号重传并完成访问 |
| 连接超时 | SYN 连续丢失，模拟重试耗尽，停在建立连接阶段 |

点击阶段、拖动进度或选择事件行即可暂停回看。展开协议层可以检查地址、端口、序号和报文头。HTTPS 报文显示端点解密后的内容。切换场景或修改配置会从第一步重新开始。

实验使用固定的示例服务器地址和 HTML，简化 DNS 委派、TLS 消息与重试次数，省略 NAT 和部分确认报文。时间线以事件为单位，不代表实际网络时延。

## ✨ 功能特性

- **TCP 三次握手动画** - 可视化 SYN、SYN-ACK、ACK 握手过程（画布与其它协议共用一张拓扑）
- **TCP 四次挥手动画** - 展示 FIN、ACK 关闭连接过程，支持客户端 / 服务器主动关闭、半关闭与同时关闭
- **TCP 拥塞控制动画** - 滑动窗口、慢启动、拥塞避免，cwnd 曲线实时变化
- **丢包与超时重传** - 丢包率调节、可一次指定多个丢包序号（如 `8,12`），RTO 超时后窗口降级并重传
- **重复 ACK 与快重传** - 接收端回累计/重复 ACK，3 个重复 ACK 触发快重传并进入快速恢复
- **NewReno 部分确认** - 同一窗口丢多个包时，按部分 ACK 逐个补发缺口，不必等 RTO
- **SACK 选择确认** - ACK 携带 SACK 块，发送方一次看到所有缺口并同时补发（可开关对比）
- **HTTP 请求/响应** - 主机 A 经网关发请求到公网 Web 服务器，支持 GET/POST、200/404/500，按 HTTP/1.1 原文展示报文
- **HTTPS / TLS 1.3 握手** - 切到 HTTPS 后先演示 ClientHello → ServerHello + 证书 → Finished 三步握手
- **HTTP/2 多路复用** - 三个资源并行在三条流上加载，对比 HTTP/1.1 的串行等待
- **HTTP/2 服务器推送** - 客户端只请求主文档，服务器用 PUSH_PROMISE 主动推送其余资源（带简化权重）
- **缓存与自定义头** - ETag / Cache-Control、If-None-Match → 304，可自定义响应头
- **DNS 递归解析** - 主机 A → 本地 DNS → 根 → 顶级域 → 权威服务器，8 步问答，可再演示缓存命中（两跳）
- **DHCP 租约分配** - Discover / Offer / Request / ACK 四步（DORA）与状态机，支持续租与释放
- **ARP 地址解析** - 广播询问 → 单播应答 → 写入 ARP 缓存，局域网内 IP 转 MAC
- **统一局域网拓扑** - DNS / DHCP / ARP / HTTP / TCP 共用同一张「局域网 + 互联网」拓扑图，报文沿链路逐段移动，含网关、广播域高亮，点击节点可看 IP / MAC / 角色
- **数据传输模拟** - 演示数据包发送与确认机制
- **实验总览** - 按协议层筛选、按 `/` 搜索，在当前浏览器中收藏实验
- **响应式画布** - 小屏设备可切换完整拓扑与放大视图
- **协议栈可视化** - 展示各协议层的激活状态
- **数据包详情面板** - 查看 TCP 头部详细信息
- **时间线进度指示** - 实时显示协议流程进度
- **动画速度控制** - 支持 0.5x、1x、2x 速度调节

## 🚀 快速开始

### 环境要求

- Node.js 16+
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm start
```

访问 http://localhost:3000 查看应用。

### 构建生产版本

```bash
npm run build
```

### 运行测试

```bash
npm test
```

### 界面验收（可选）

需要先启动 `npm start`，再用本机 Edge/Chrome 截图检查布局与交互：

```bash
npm run verify:ui
```

截图输出在 `artifacts/ui/`。

## 📁 项目结构

```
src/
├── components/
│   ├── Animation/          # 动画组件
│   │   ├── NetworkCanvas.tsx
│   │   └── Packet.tsx
│   ├── Layout/             # 布局组件
│   │   └── Header.tsx
│   ├── Panels/             # 面板组件
│   │   ├── PacketDetailPanel.tsx
│   │   ├── ProtocolStackPanel.tsx
│   │   └── TimelinePanel.tsx
│   └── TcpProtocolVisualizer.tsx
├── containers/             # 页面容器
│   ├── Home.tsx
│   └── Simulation.tsx
├── hooks/                  # 自定义 Hooks
│   └── useTcpAnimation.ts
├── services/               # 服务层
│   └── protocols/
│       └── tcpService.ts
├── store/                  # Redux 状态管理
│   ├── index.ts
│   └── slices/
│       └── simulationSlice.ts
├── styles/                 # 主题样式
│   └── theme.ts
├── types/                  # TypeScript 类型定义
│   └── networkTypes.ts
└── utils/                  # 工具函数
    └── constants.ts
```

## 🛠️ 技术栈

- **React 18** - UI 框架
- **TypeScript** - 类型安全
- **Redux Toolkit** - 状态管理
- **Styled-components** - CSS-in-JS 样式方案
- **Webpack** - 模块打包
- **Jest** - 单元测试

## 📖 使用说明

页面路由：

- `/protocol/tcp` — 握手 / 数据传输 / 挥手
- `/protocol/congestion` — 拥塞控制与丢包重传
- `/protocol/http` — HTTP 请求 / 响应
- `/protocol/dns` — DNS 递归解析
- `/protocol/dhcp` — DHCP 租约分配
- `/protocol/arp` — ARP 地址解析

1. 打开应用后，点击 **"三次握手"** 按钮开始 TCP 连接建立动画
2. 握手完成后，点击 **"发送数据"** 进行数据传输演示
3. 点击 **"四次挥手"** 关闭连接
4. 点击 **"重置"** 清除状态，重新开始

### 交互功能

- 点击飞行的数据包可查看详细信息
- 使用速度控制调整动画播放速度
- 右侧面板显示协议栈状态和数据包详情

## 🎨 UI 预览

界面采用深色科技风格设计：
- 深蓝黑背景 (`#0a0e17`)
- 霓虹青色主色调 (`#00d4ff`)
- 发光效果和渐变装饰

## ✅ 质量检查

- `npm test` — 158 个单元 / 组件 / 页面测试
- `npm run test:coverage` — 跑测试并检查覆盖率门槛（`services/protocols`、`store/slices`）
- `npm run lint` — ESLint
- `npm run build` — 生产构建
- `npm run verify:ui` — 真机可视化验收（需要先 `npm start`）

CI（GitHub Actions）在每次推送到 `main` 或提 PR 时依次执行：`lint` → 覆盖率测试 → `build` → 启动 dev server → `verify:ui`，截图作为 artifact 上传。

## 🚀 部署

项目是纯静态 SPA：`npm run build` 输出到 `dist/`，任何静态托管都能部署，关键是 **SPA 回退**（未知路径返回 `index.html`，否则刷新子路由会 404）。

### GitHub Pages（已上线）

- 在线地址：**https://lang22.github.io/network-animation/**
- 工作流：`.github/workflows/deploy-pages.yml`，推送到 `main` 时自动构建并发布；
- 子路径处理：构建时设置 `PUBLIC_PATH=/<仓库名>/`，webpack 的 `publicPath` 与路由 `basename` 会自动带上；
- 深链接回退：构建后把 `index.html` 复制成 `404.html`（Pages 对未知路径返回 404 状态 + 这份 HTML，浏览器里 SPA 照常启动）；
- 首次使用需在仓库 **Settings → Pages → Source** 选择 **GitHub Actions**（工作流里的 `enablement: true` 会尝试自动开启）。

### Vercel / Netlify

根路径部署，不需要设置 `PUBLIC_PATH`：

- Build Command：`npm run build`；Output Directory：`dist`
- SPA 重写规则：
  - Netlify：`/* /index.html 200`
  - Vercel：`{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`

### 自建 / Docker

把 `dist/` 交给 nginx，并加回退：

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

Docker 示例：`docker run -v $(pwd)/dist:/usr/share/nginx/html:ro -p 8080:80 nginx`（需配合上面的 nginx 配置）。

## 📝 开发计划

- [x] HTTP / DNS / DHCP / ARP 协议模拟
- [x] 五协议共用一张局域网 + 互联网拓扑
- [x] TCP 半关闭 / 服务器主动关闭 / 同时关闭
- [x] HTTP/2 服务器推送（含简化权重）
- [ ] HTTP/2 依赖树优先级
- [ ] 快恢复窗口膨胀 / SACK pipe 节奏
- [ ] 自定义数据载荷、RTT 模拟、多连接
- [ ] 数据包捕获与回放
- [ ] 自定义网络拓扑

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！




