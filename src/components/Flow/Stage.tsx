import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';

const Viewport = styled.div`
  min-width: 0;
  min-height: 0;
  position: relative;
  border-radius: 12px;
  background: #0d1723;
  @media (max-width: 1199px) {
    grid-column: 1 / -1;
    grid-row: 1;
  }
`;

const ScrollArea = styled.div`
  position: absolute;
  inset: 0;
  overflow: auto;
  > div, > div > div {
    width: 100%;
    height: 100%;
  }
  > div {
    min-width: 720px;
    min-height: 540px;
  }
`;

const Zoom = styled.button`
  position: absolute;
  z-index: 40;
  bottom: 8px;
  right: 8px;
  padding: 6px 10px;
  background: #192e40;
  border: 1px solid #365269;
  border-radius: 6px;
  font-size: 12px;
  color: #c5faf3;
`;

// 缩放整个画布，让设备和移动中的数据包始终共用一个坐标系。
export const Stage = ({ children }: { children: React.ReactNode }) => {
  const viewport = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!viewport.current) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setScale(Math.min(1, width / 720, height / 540));
    });
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);

  const canZoom = scale < 0.92;
  return (
    <Viewport ref={viewport}>
      <ScrollArea>
        <div style={{ zoom: canZoom && expanded ? 1 : scale }}>{children}</div>
      </ScrollArea>
      {canZoom && (
        <Zoom onClick={() => setExpanded(!expanded)} aria-pressed={expanded}>
          {expanded ? '适应画布' : '放大画布'}
        </Zoom>
      )}
    </Viewport>
  );
};
