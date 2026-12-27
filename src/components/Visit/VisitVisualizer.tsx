import React, { useEffect, useMemo, useRef, useState } from 'react';
import Header from '@/components/Layout/Header';
import { Icon } from '@/components/Layout/Icon';
import { useTimeline } from '@/hooks/useTimeline';
import { buildVisit, devices, initialVisit, parseAddress, VisitConfig, VisitEvent, VisitMode } from '@/services/protocols/visitService';
import { VisitMap } from './VisitMap';

const modes: [VisitMode, string][] = [
  ['first', '首次访问'], ['repeat', '再次访问'], ['loss', '丢包重传'], ['timeout', '连接超时'],
];
const pad = (n: number) => String(n).padStart(2, '0');

function Inspector({ event, secure }: { event: VisitEvent; secure: boolean }) {
  const [preferred, setPreferred] = useState<string | null>();
  const open = preferred === null ? null :
    event.layers.find(layer => layer.name === preferred)?.name ?? event.layers[0]?.name;
  return (
    <aside className="visit-panel inspect">
      <h2><Icon name="layers" />协议分层</h2>
      {!event.layers.length && <p>这是浏览器或主机内部的处理步骤，没有发送网络报文。</p>}
      {event.layers.map(layer =>
        <section key={layer.name}>
          <button aria-expanded={open === layer.name}
            onClick={() => setPreferred(open === layer.name ? null : layer.name)}>
            <span>{layer.name}</span><strong>{layer.protocol}</strong><span aria-hidden="true">{open === layer.name ? '−' : '+'}</span>
          </button>
          {open === layer.name && (
            <dl>{layer.fields.map(([name, value]) =>
              <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
            )}</dl>
          )}
        </section>
      )}
      {event.raw && <details>
        <summary>{secure ? '查看解密后的 HTTP 报文' : '查看 HTTP 原始报文'}</summary>
        <pre>{event.raw}</pre>
      </details>}
      <p className="visit-note">教学模拟 · 只展示关键报文，地址和时长为示例。跨网段时展示客户端一侧的以太网帧。</p>
    </aside>
  );
}

function EventList({ events, index, seek }: {
  events: VisitEvent[];
  index: number;
  seek: (value: number) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    const row = box?.children[index] as HTMLElement | undefined;
    if (!box || !row) return;
    if (row.offsetTop < box.scrollTop || row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTop = row.offsetTop - box.clientHeight / 2;
    }
  }, [index, events]);

  return (
    <section className="visit-panel visit-log">
      <h2><Icon name="file" />报文与事件<span>点击任意一行回看</span></h2>
      <div ref={list}>
        {events.map((item, i) => (
          <button key={i} aria-current={index === i ? 'step' : undefined} onClick={() => seek(i)}>
            <span>{pad(i + 1)}</span>
            <strong>{item.phase}</strong>
            <span>{devices[item.route[0]]}</span>
            <span>{item.route.length > 1 ? '→ ' + devices[item.route[item.route.length - 1]] : '本地处理'}</span>
            <span className={item.lost ? 'visit-error' : ''}>{item.label}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

const VisitVisualizer = () => {
  const [config, setConfig] = useState(initialVisit);
  const [address, setAddress] = useState(initialVisit.address);
  const [invalid, setInvalid] = useState(false);
  const addressInput = useRef<HTMLInputElement>(null);
  const visit = useMemo(() => buildVisit(config), [config]);
  const { events } = visit;
  const player = useTimeline(events.length);
  const { index, playing, ended, seek } = player;
  const event = events[index];
  const stages = events.map((e, i) => ({ phase: e.phase, i }))
    .filter(({ phase, i }) => events[i - 1]?.phase !== phase);
  const rendered = events.slice(0, index + 1).some(e => e.phase === '渲染');
  const failed = config.mode === 'timeout' && index === events.length - 1;

  function update(changes: Partial<VisitConfig>, play = false) {
    setConfig(current => ({ ...current, ...changes }));
    player.restart(play);
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!parseAddress(address)) {
      setInvalid(true);
      addressInput.current?.focus();
      return;
    }
    setInvalid(false);
    update({ address }, true);
  }

  return (
    <div className="visit">
      <Header title="访问网站全过程" />
      <main>
        <form onSubmit={submit}>
          <div className="visit-address">
            <Icon name="http" size={21} />
            <input ref={addressInput} aria-label="模拟网址" aria-invalid={invalid} value={address} maxLength={512}
              autoComplete="off" spellCheck={false} placeholder="https://example.com/"
              onChange={e => {
                const value = e.target.value;
                setAddress(value);
                setInvalid(false);
                if (parseAddress(value)) update({ address: value });
                else player.restart();
              }} />
            <button type="submit">访问 <Icon name="arrow" /></button>
          </div>
          <div className="visit-modes" role="group" aria-label="访问场景">
            {modes.map(([mode, name]) =>
              <button key={mode} type="button" aria-pressed={mode === config.mode}
                onClick={() => update({ mode })}>{name}</button>
            )}
          </div>
        </form>
        {invalid && <p className="visit-error" role="alert">请填写有效的 HTTP 或 HTTPS 网址，例如 https://example.com/</p>}
        <div className="visit-options">
          <label><input type="checkbox" checked={config.dhcp && config.mode !== 'repeat'}
            disabled={config.mode === 'repeat'} onChange={e => update({ dhcp: e.target.checked })} />自动获取 IP</label>
          <label><input type="checkbox" checked={config.close && config.mode !== 'timeout'}
            disabled={config.mode === 'timeout'} onChange={e => update({ close: e.target.checked })} />访问后关闭连接</label>
          <span>{config.mode === 'repeat' ? '预设已有 DNS、页面缓存和可复用连接' : '仅本地模拟，不会访问真实网站'}</span>
        </div>
        <div className="visit-grid">
          <section className="visit-panel visit-stage" ref={player.stage}>
            <nav aria-label="访问阶段">
              {stages.map(({ phase, i }) => (
                <button key={i} onClick={() => seek(i)} aria-current={event.phase === phase ? 'step' : undefined}>
                  {phase}
                </button>
              ))}
            </nav>
            <div className="visit-graph">
              <VisitMap visit={visit} event={event} />
              <VisitMap visit={visit} event={event} compact />
            </div>
            <div className="visit-caption">
              <div>
                <span className={event.lost || failed ? 'visit-error' : ''}>{pad(index + 1)} / {pad(events.length)}</span>
                <h2>{event.label}</h2>
              </div>
              <p>{event.detail}</p>
              <div className="visit-route">{event.route.map(id => devices[id]).join(' → ')}
                {event.lost && ' · 途中丢失'}</div>
            </div>
            <div className="visit-controls">
              <button disabled={index === 0} onClick={() => seek(index - 1)} aria-label="上一步"><Icon name="back" /></button>
              <button className="visit-play" onClick={() => {
                if (address !== config.address) {
                  setInvalid(true);
                  addressInput.current?.focus();
                } else player.toggle();
              }}>
                {playing ? '暂停' : ended ? '重播' : index === 0 ? '播放' : '继续'}
              </button>
              <button disabled={index === events.length - 1} onClick={() => seek(index + 1)} aria-label="下一步"><Icon name="arrow" /></button>
              <input type="range" aria-label="实验进度" min={1} max={events.length} value={index + 1}
                onChange={e => seek(Number(e.target.value) - 1)} />
              <select aria-label="播放速度" value={player.speed} onChange={e => player.setSpeed(Number(e.target.value))}>
                {[0.5, 1, 1.5, 2, 4].map(speed => <option key={speed} value={speed}>{speed}×</option>)}
              </select>
              <button onClick={() => player.restart()}>重置</button>
            </div>
          </section>
          <Inspector key={config.mode} event={event} secure={visit.secure} />
          <EventList events={events} index={index} seek={step => {
            seek(step);
            player.stage.current?.scrollIntoView({ block: 'nearest' });
          }} />
          <section className="visit-panel visit-result">
            <h2><Icon name="http" />浏览器预览</h2>
            <div>
              <div className="visit-host">{visit.secure ? 'HTTPS' : 'HTTP'} · {visit.domain} · {visit.port}</div>
              {rendered ? <div className="visit-page">Hello, HTTP!</div> :
                <p className={failed ? 'visit-error' : ''}>{failed ? '连接超时，页面无法加载' : '等待渲染 HTML 文档'}</p>}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default VisitVisualizer;
