import React from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import FlowCanvas from '@/components/Flow/FlowCanvas';
import { TOPOLOGY_LINKS, TOPOLOGY_NODES, TOPOLOGY_ZONES } from '@/services/protocols/topology';

const renderCanvas = () => render(
  <div style={{ width: 900, height: 640 }}>
    <FlowCanvas
      nodes={TOPOLOGY_NODES}
      packet={null}
      zones={TOPOLOGY_ZONES}
      links={TOPOLOGY_LINKS}
    />
  </div>,
);

describe('FlowCanvas 设备详情', () => {
  it('默认不展示详情卡片', () => {
    renderCanvas();

    expect(screen.queryByTestId('device-card')).not.toBeInTheDocument();
  });

  it('点击节点展示 IP / MAC / 角色 / 区域', () => {
    renderCanvas();

    fireEvent.click(screen.getByTestId('node-hostA'));
    const card = screen.getByTestId('device-card');

    expect(within(card).getByText('💻 主机 A')).toBeInTheDocument();
    expect(within(card).getByText('192.168.1.10')).toBeInTheDocument();
    expect(within(card).getByText('aa:bb:cc:00:00:01')).toBeInTheDocument();
    expect(within(card).getByText('客户端主机')).toBeInTheDocument();
  });

  it('再次点击同一个节点会收起，点另一个节点会切换', () => {
    renderCanvas();

    fireEvent.click(screen.getByTestId('node-hostA'));
    expect(screen.getByTestId('device-card')).toBeInTheDocument();

    fireEvent.click(screen.getByTestId('node-hostA'));
    expect(screen.queryByTestId('device-card')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('node-switch'));
    expect(within(screen.getByTestId('device-card')).getByText(/二层交换机/)).toBeInTheDocument();
  });

  it('点击关闭按钮或画布空白处收起详情', () => {
    renderCanvas();

    fireEvent.click(screen.getByTestId('node-hostB'));
    fireEvent.click(screen.getByLabelText('关闭设备详情'));
    expect(screen.queryByTestId('device-card')).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('node-hostB'));
    fireEvent.click(screen.getByTestId('flow-canvas'));
    expect(screen.queryByTestId('device-card')).not.toBeInTheDocument();
  });

  it('互联网设备会提示跨网段', () => {
    renderCanvas();

    fireEvent.click(screen.getByTestId('node-webServer'));
    const card = screen.getByTestId('device-card');

    expect(within(card).getByText('93.184.216.34')).toBeInTheDocument();
    expect(within(card).getByText(/跨网段访问/)).toBeInTheDocument();
    expect(within(card).getByText('互联网')).toBeInTheDocument();
  });
});

