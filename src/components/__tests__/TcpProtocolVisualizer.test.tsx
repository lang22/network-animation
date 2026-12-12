import React from 'react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { store } from '@/store';
import { reset } from '@/store/slices/simulationSlice';
import TcpProtocolVisualizer from '@/components/TcpProtocolVisualizer';
import { TcpConnectionState } from '@/types/networkTypes';

beforeEach(() => {
  store.dispatch(reset());
  jest.useFakeTimers();
  jest.spyOn(window, 'requestAnimationFrame').mockImplementation(callback =>
    window.setTimeout(() => callback(performance.now()), 16),
  );
  jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => undefined);
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const renderPage = () => render(
  <Provider store={store}>
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <TcpProtocolVisualizer />
    </MemoryRouter>
  </Provider>,
);

const advance = async (ms: number, step = 50) => {
  for (let elapsed = 0; elapsed < ms; elapsed += step) {
    await act(async () => { jest.advanceTimersByTime(step); });
  }
};

const runUntil = async (predicate: () => boolean, limit = 240) => {
  for (let i = 0; i < limit && !predicate(); i += 1) {
    await act(async () => { jest.advanceTimersByTime(50); });
  }
};

const handshake = async () => {
  fireEvent.click(screen.getByRole('button', { name: '2x' }));
  fireEvent.click(screen.getByRole('button', { name: '开始握手' }));
  // 等到 store 里的连接真正进入 ESTABLISHED（按钮状态依赖它）
  await runUntil(() => store.getState().simulation.connection?.state === TcpConnectionState.ESTABLISHED);
  // 等收尾定时器把 isPlaying 复位，按钮才会解禁
  await advance(1600);
};

describe('TcpProtocolVisualizer', () => {
  it('渲染控制面板与八个操作按钮', () => {
    renderPage();

    expect(screen.getByText('TCP 协议模拟器')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /一键演示/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '开始握手' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '发送数据' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '关闭连接' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '服务器关闭' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '半关闭' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '同时关闭' })).toBeInTheDocument();
  });

  it('握手完成后双方进入 ESTABLISHED', async () => {
    renderPage();
    await handshake();

    expect(screen.getAllByText('ESTABLISHED').length).toBeGreaterThan(0);
    expect(screen.getAllByText('已连接').length).toBeGreaterThan(0);
  });

  it('未建立连接时关闭类按钮不可用', () => {
    renderPage();

    expect(screen.getByRole('button', { name: '关闭连接' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '服务器关闭' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '半关闭' })).toBeDisabled();
    expect(screen.getByRole('button', { name: '同时关闭' })).toBeDisabled();
  });

  it('服务器主动关闭会走完四次挥手并断开连接', async () => {
    renderPage();
    await handshake();

    const serverClose = screen.getByRole('button', { name: '服务器关闭' });
    expect(serverClose).not.toBeDisabled();
    fireEvent.click(serverClose);

    await runUntil(() => screen.queryAllByText(/服务器主动关闭完成/).length > 0);

    expect(screen.getAllByText(/服务器主动关闭完成/).length).toBeGreaterThan(0);
    expect(screen.getByText('未连接')).toBeInTheDocument();
  });

  it('半关闭演示会走完并断开连接', async () => {
    renderPage();
    await handshake();

    const halfClose = screen.getByRole('button', { name: '半关闭' });
    expect(halfClose).not.toBeDisabled();
    fireEvent.click(halfClose);

    await runUntil(() => screen.queryAllByText(/半关闭演示完成/).length > 0);

    expect(screen.getAllByText(/半关闭演示完成/).length).toBeGreaterThan(0);
    expect(screen.getByText('未连接')).toBeInTheDocument();
  });

  it('同时关闭演示会走完并断开连接', async () => {
    renderPage();
    await handshake();

    const simultaneous = screen.getByRole('button', { name: '同时关闭' });
    expect(simultaneous).not.toBeDisabled();
    fireEvent.click(simultaneous);

    await runUntil(() => screen.queryAllByText(/同时关闭完成/).length > 0);

    expect(screen.getAllByText(/同时关闭完成/).length).toBeGreaterThan(0);
    expect(screen.getByText('未连接')).toBeInTheDocument();
  });
});







