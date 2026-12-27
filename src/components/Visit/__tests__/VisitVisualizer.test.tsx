import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import VisitVisualizer from '../VisitVisualizer';

const renderVisit = () => render(
  <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <VisitVisualizer />
  </MemoryRouter>,
);
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const slider = () => screen.getByRole('slider', { name: '实验进度' });

it('切换场景、回退和拖动时同步报文、协议分层和页面预览', () => {
  renderVisit();
  expect(slider()).toHaveAttribute('max', '27');
  click('HTTP');
  expect(slider()).toHaveValue('21');
  expect(screen.getByText('HTTP / TLS')).toBeVisible();
  click('传输层 TCP');
  expect(screen.getByText('52140')).toBeVisible();
  click('下一步');
  expect(screen.getByRole('button', { name: '传输层 TCP' })).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('heading', { name: 'HTTP/1.1 200 OK' })).toBeVisible();
  click('渲染');
  expect(screen.getByText('Hello, HTTP!')).toBeVisible();
  click('上一步');
  expect(screen.queryByText('Hello, HTTP!')).toBeNull();
  fireEvent.change(slider(), { target: { value: '5' } });
  expect(screen.getByText('Ethernet II · ARP')).toBeVisible();
  click('再次访问');
  expect(slider()).toHaveValue('1');
  expect(screen.queryByRole('button', { name: 'TLS' })).toBeNull();
  const row = screen.getByRole('button', { name: /304 Not Modified/ });
  fireEvent.click(row);
  expect(row).toHaveAttribute('aria-current', 'step');
  expect(within(screen.getByRole('complementary')).getByText('HTTP/1.1 304 Not Modified')).toBeVisible();
});

it('无效输入不能继续播放旧地址，修正后可使用自定义网址', () => {
  renderVisit();
  const address = screen.getByLabelText('模拟网址');
  fireEvent.change(address, { target: { value: 'file:///private' } });
  click('播放');
  expect(screen.getByRole('alert')).toBeVisible();
  expect(address).toHaveFocus();
  fireEvent.change(address, { target: { value: 'http://library.org/docs' } });
  expect(screen.queryByRole('alert')).toBeNull();
  expect(screen.queryByRole('button', { name: 'TLS' })).toBeNull();
  click('HTTP');
  expect(screen.getByRole('heading', { name: 'GET /docs HTTP/1.1' })).toBeVisible();
});

it('暂停不会跳步，调速后继续，结束后可重播和重置', () => {
  jest.useFakeTimers();
  const view = renderVisit();
  try {
    click('访问');
    act(() => { jest.advanceTimersByTime(2100); });
    expect(slider()).toHaveValue('2');
    click('暂停');
    act(() => { jest.advanceTimersByTime(3000); });
    expect(slider()).toHaveValue('2');
    fireEvent.change(screen.getByLabelText('播放速度'), { target: { value: '4' } });
    click('继续');
    act(() => { jest.advanceTimersByTime(500); });
    expect(slider()).toHaveValue('3');
    click('下一步');
    act(() => { jest.advanceTimersByTime(1000); });
    expect(slider()).toHaveValue('4');
    click('继续');
    act(() => { jest.advanceTimersByTime(12000); });
    expect(slider()).toHaveValue('27');
    click('重播');
    expect(slider()).toHaveValue('1');
    click('重置');
    expect(screen.getByRole('button', { name: '播放' })).toBeVisible();
  } finally {
    view.unmount();
    jest.useRealTimers();
  }
});
