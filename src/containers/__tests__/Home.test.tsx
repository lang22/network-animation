import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Home from '../Home';
import Header from '@/components/Layout/Header';

const renderCatalog = (path = '/') => render(
  <MemoryRouter initialEntries={[path]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/protocol/dns" element={<Header title="DNS 协议" />} />
    </Routes>
  </MemoryRouter>,
);

beforeEach(() => localStorage.clear());

it('首页突出综合实验，收藏页仅展示用户收藏的实验', () => {
  renderCatalog();
  const entry = { name: /访问网站全过程.*开始综合实验/ };
  expect(screen.getByRole('heading', { level: 1, name: /访问网站.*全过程/ })).toBeVisible();
  expect(screen.getByRole('link', entry)).toHaveAttribute('href', '/protocol/visit');
  fireEvent.click(screen.getByRole('link', { name: '我的收藏' }));
  expect(screen.queryByRole('link', entry)).toBeNull();
});

it('联合筛选协议层与关键词，支持快捷键和重置', () => {
  renderCatalog();
  expect(screen.getAllByRole('article')).toHaveLength(6);
  fireEvent.click(screen.getByRole('button', { name: '应用层' }));
  expect(screen.getAllByRole('article')).toHaveLength(3);
  const search = screen.getByRole('textbox', { name: '搜索协议' });
  fireEvent.keyDown(document, { key: '/' });
  expect(search).toHaveFocus();
  fireEvent.change(search, { target: { value: 'dns' } });
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(screen.getByRole('link', { name: 'DNS 域名解析' })).toHaveAttribute('href', '/protocol/dns');
  fireEvent.change(search, { target: { value: 'tcp' } });
  expect(screen.getByRole('status')).toHaveTextContent('没有匹配');
  fireEvent.click(screen.getByRole('button', { name: '清除筛选' }));
  expect(screen.getAllByRole('article')).toHaveLength(6);
});

it('收藏可在重新进入后使用，实验返回原收藏列表', () => {
  const { unmount } = renderCatalog();
  fireEvent.click(screen.getByRole('button', { name: '收藏DNS 域名解析' }));
  unmount();
  renderCatalog('/?view=saved');
  expect(screen.getAllByRole('article')).toHaveLength(1);
  fireEvent.click(screen.getByRole('link', { name: 'DNS 域名解析' }));
  fireEvent.click(screen.getByRole('link', { name: '返回实验列表' }));
  expect(screen.getAllByRole('article')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: '取消收藏DNS 域名解析' }));
  expect(screen.getByRole('status')).toHaveTextContent('还没有收藏');
  fireEvent.click(screen.getByRole('link', { name: '浏览全部实验' }));
  expect(screen.getAllByRole('article')).toHaveLength(6);
});
