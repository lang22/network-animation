import { useCallback, useEffect, useRef, useState } from 'react';

const STEP_MS = 1800;

// 每个事件占一个时间单位。仅在跨越事件边界时触发 React 更新。
export function useTimeline(length: number) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [ended, setEnded] = useState(false);
  const position = useRef(0);
  const stage = useRef<HTMLDivElement>(null);

  const move = useCallback((value: number) => {
    const time = Math.max(0, Math.min(value, length));
    const current = Math.min(Math.floor(time), length - 1);
    position.current = time;
    stage.current?.style.setProperty('--travel', String(time - current));
    setIndex(current);
    setEnded(time === length);
    if (time === length) setPlaying(false);
  }, [length]);

  const seek = useCallback((step: number) => {
    setPlaying(false);
    move(step);
  }, [move]);

  const restart = (play = false) => {
    move(0);
    setPlaying(play);
  };

  useEffect(() => {
    if (!playing) return;
    let frame: number;
    let last = performance.now();
    const tick = (now: number) => {
      // 后台标签页恢复时不跳过整段演示。
      const dt = Math.max(0, Math.min(now - last, 100));
      last = now;
      move(position.current + dt * speed / STEP_MS);
      if (position.current < length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [length, move, playing, speed]);

  const toggle = () => ended ? restart(true) : setPlaying(p => !p);
  return { stage, index, playing, ended, speed, setSpeed, seek, restart, toggle };
}
