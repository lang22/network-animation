import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '@/components/Layout/Header';
import { Icon } from '@/components/Layout/Icon';
import NetworkScene from '@/components/Layout/NetworkScene';
import { ProtocolId, ProtocolSketch } from '@/components/Layout/ProtocolSketch';

const layers = ['全部协议', '应用层', '传输层', '链路层'];
const protocols: { id: ProtocolId; title: string; description: string; layer: string; color: string }[] = [
  { id: 'tcp', title: 'TCP 连接管理', description: '三次握手、数据传输与四次挥手', layer: '传输层', color: '#42e5cd' },
  { id: 'congestion', title: 'TCP 拥塞控制', description: '慢启动、拥塞避免与快速恢复', layer: '传输层', color: '#b09aff' },
  { id: 'http', title: 'HTTP 协议', description: '请求与响应、TLS 握手与多路复用', layer: '应用层', color: '#60adff' },
  { id: 'dns', title: 'DNS 域名解析', description: '从域名到 IP 地址的递归查询与缓存', layer: '应用层', color: '#fbb86a' },
  { id: 'dhcp', title: 'DHCP 地址分配', description: 'IP 地址的自动分配、续租与释放', layer: '应用层', color: '#fa92bb' },
  { id: 'arp', title: 'ARP 地址解析', description: '通过广播查询 IP 地址对应的 MAC 地址', layer: '链路层', color: '#57d6fe' },
];

const storageKey = 'netlab-favorites';
function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return protocols.filter(p => Array.isArray(saved) && saved.includes(p.id)).map(p => p.id);
  } catch {
    return [];
  }
}

const Home = () => {
  const [params] = useSearchParams();
  const saved = params.get('view') === 'saved';
  const [favorites, setFavorites] = useState(loadFavorites);
  const [storageFailed, setStorageFailed] = useState(false);
  const [layer, setLayer] = useState(layers[0]);
  const [query, setQuery] = useState('');
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey &&
        event.target !== search.current && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener('keydown', focusSearch);
    return () => window.removeEventListener('keydown', focusSearch);
  }, []);

  useEffect(() => {
    setLayer(layers[0]);
    setQuery('');
  }, [saved]);

  const toggleFavorite = (id: ProtocolId) => {
    const next = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  };

  const catalog = protocols.filter(p => !saved || favorites.includes(p.id));
  const matches = catalog.filter(p => (layer === layers[0] || layer === p.layer) &&
    [p.title, p.description, p.layer, p.id].join(' ').toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="home">
      <Header saved={saved} />
      <main className="wrapper">
        <section className={saved ? 'intro' : 'intro featured-visit'}>
          <div className="intro-copy">
            {saved ? (
              <>
                <div className="eyebrow">MY FAVORITES</div>
                <h1>我的<span>收藏</span></h1>
                <p>快速访问你在此浏览器中收藏的协议实验。</p>
              </>
            ) : (
              <>
                <div className="eyebrow">网络协议模拟器 · V2.0</div>
                <h1 id="visit-title" aria-label="访问网站全过程">访问网站<span>全过程</span></h1>
                <p id="visit-summary">从输入网址到页面渲染，跟着数据包看懂每一步。</p>
                <Link to="/protocol/visit" className="visit-entry" aria-labelledby="visit-title visit-action"
                  aria-describedby="visit-summary">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M5 4a1.5 1.5 0 0 1 2.3-1.27l13 8a1.5 1.5 0 0 1 0 2.54l-13 8A1.5 1.5 0 0 1 5 20Z" />
                  </svg>
                  <span id="visit-action">开始综合实验</span>
                </Link>
              </>
            )}
          </div>
          <NetworkScene />
        </section>
        <div className="toolbar">
          <div className="filters" role="group" aria-label="协议层筛选">
            {layers.map((item, index) =>
              <button key={item} aria-pressed={layer === item} onClick={() => setLayer(item)}>
                {item}{index === 0 && <span>{catalog.length}</span>}
              </button>
            )}
          </div>
          <div className="search">
            <Icon name="search" size={19} />
            <input ref={search} aria-label="搜索协议" placeholder="搜索协议..." value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => { if (e.key === 'Escape') setQuery(''); }} />
            {query ? <button aria-label="清空搜索" onClick={() => { setQuery(''); search.current?.focus(); }}>
              <Icon name="close" />
            </button> : <kbd>/</kbd>}
          </div>
        </div>
        {storageFailed && <p role="alert">浏览器存储不可用，离开首页后收藏更改将丢失。</p>}
        <section className="protocols" aria-label="协议实验">
          {matches.map(p => {
            const favorite = favorites.includes(p.id);
            return (
              <article key={p.id} className="protocol" style={{ '--tint': p.color } as React.CSSProperties}>
                <h2>
                  <span className="tile"><Icon name={p.id} size={23} /></span>
                  <Link to={`/protocol/${p.id}`} state={{ fromFavorites: saved }}>{p.title}</Link>
                </h2>
                <button className="favorite" aria-label={`${favorite ? '取消收藏' : '收藏'}${p.title}`}
                  aria-pressed={favorite} onClick={() => toggleFavorite(p.id)}>
                  <Icon name="star" filled={favorite} size={20} />
                </button>
                <p>{p.description}</p>
                <div className="preview"><ProtocolSketch id={p.id} /></div>
                <footer>
                  <span><Icon name="layers" size={16} />{p.layer}</span>
                  <span className="enter">开始模拟 <Icon name="arrow" size={17} /></span>
                </footer>
              </article>
            );
          })}
        </section>
        {!matches.length && (
          <div className="empty" role="status">
            {catalog.length === 0 ? <>
              <p>还没有收藏的实验，点击协议卡片上的星标即可收藏。</p>
              <Link to="/">浏览全部实验</Link>
            </> : <>
              <p>没有匹配的协议实验</p>
              <button onClick={() => { setLayer(layers[0]); setQuery(''); }}>清除筛选</button>
            </>}
          </div>
        )}
      </main>
    </div>
  );
};

export default Home;
