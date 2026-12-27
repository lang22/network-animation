import React, { useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Icon } from './Icon';

const Guide = () => {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="guide-button" aria-label="使用指南" onClick={() => dialog.current?.showModal()}>
        <Icon name="book" size={19} /><span>使用指南</span>
      </button>
      <dialog className="guide" ref={dialog} aria-labelledby="guide-title"
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
        <div>
          <button className="close-guide" aria-label="关闭指南" onClick={() => dialog.current?.close()}>
            <Icon name="close" size={22} />
          </button>
          <h2 id="guide-title">使用指南</h2>
          <h3>访问网站全过程</h3>
          <p>在首页进入综合实验，输入域名后点击「访问」。切换场景或选项会重置进度。点击阶段、拖动时间线或选择报文可暂停回看。用 http:// 和 https:// 对比 TLS 握手。</p>
          <h3>选择实验</h3>
          <p>按协议层筛选，或在首页按 / 搜索协议。点击星标即可将实验收藏到当前浏览器。</p>
          <h3>观察数据包</h3>
          <p>初次使用可以从 TCP 连接管理开始。选择 0.5x 并点击「开始握手」，观察 SYN、SYN-ACK 和 ACK 的传输方向。</p>
          <h3>检查设备与结果</h3>
          <p>点击拓扑图中的设备，查看地址和角色。结合详情面板查看报文、解析结果或事件日志。重置后可调整参数，重新演示。</p>
          <h3>尝试丢包</h3>
          <p>在 TCP 拥塞控制中开启丢包模拟，输入要丢弃的包序号 8,12，运行完整演示，比较开启和关闭 SACK 时窗口曲线的变化。</p>
        </div>
      </dialog>
    </>
  );
};

const Header = ({ title, saved }: { title?: string; saved?: boolean }) => {
  const { state } = useLocation();
  const returnTo = state?.fromFavorites ? '/?view=saved' : '/';
  return (
    <header className={title ? 'site-header in-lab' : 'site-header'}>
      <div className="header-row wrapper">
        <Link className="brand" to="/" aria-label="NetLab 首页">
          <svg width="34" height="36" viewBox="0 0 34 36" fill="none" aria-hidden="true">
            <path d="M17 2 31 10 17 18 3 10Z" fill="#4bf8d3"/>
            <path d="M3 14 15 21v13L3 27Z" fill="#1fcebc"/>
            <path d="M31 14 19 21v13l12-7Z" fill="#38f2cb"/>
          </svg>
          NetLab
        </Link>
        {title ? (
          <div className="lab-heading">
            <Link to={returnTo} aria-label="返回实验列表"><Icon name="back" /></Link>
            <h1>{title}</h1>
          </div>
        ) : (
          <nav aria-label="实验导航">
            <Link to="/" aria-current={!saved ? 'page' : undefined}><Icon name="grid" />实验总览</Link>
            <Link to="/?view=saved" aria-current={saved ? 'page' : undefined}><Icon name="star" />我的收藏</Link>
          </nav>
        )}
        <div className="header-tools">
          <Guide />
          <a href="https://github.com/lang22/network-animation" target="_blank" rel="noreferrer" aria-label="GitHub 项目源码">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="currentColor">
              <path d="M12 .5a11.7 11.7 0 0 0-3.7 22.8c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.6-.3-5.4-1.3-5.4-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.2-3.1 0 0 1-.4 3.2 1.2a11.3 11.3 0 0 1 5.8 0C17 4.6 18 5 18 5c.7 1.6.3 2.8.2 3.1.8.8 1.2 1.9 1.2 3.2 0 4.5-2.8 5.5-5.4 5.8.5.4.8 1.1.8 2.2v3.4c0 .3.2.7.8.6A11.7 11.7 0 0 0 12 .5Z"/>
            </svg>
          </a>
        </div>
      </div>
    </header>
  );
};

export default Header;
