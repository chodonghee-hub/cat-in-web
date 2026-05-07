import { useState, useEffect } from 'react';
import type { CatAction } from '../types';

const FPS_BY_ACTION: Record<CatAction, number> = {
  IDLE: 0,
  WALK: 8,
  SLEEP: 0,
  CHASE: 12,
  RUN: 12,
  AT_CURSOR: 0,
};

export function useSpriteAnimation(
  action: CatAction,
  cols = 4,
  rows = 2,
  totalFrames = cols,
) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    const fps = FPS_BY_ACTION[action] ?? 8;
    if (fps === 0) {
      setFrame(0);
      return;
    }
    const id = setInterval(() => {
      setFrame((f) => (f + 1) % totalFrames);
    }, 1000 / fps);
    return () => clearInterval(id);
  }, [action, cols, totalFrames]);

  const col = frame % cols;
  const row = Math.floor(frame / cols);
  const posX = cols > 1 ? (col / (cols - 1)) * 100 : 0;
  const posY = rows > 1 ? (row / (rows - 1)) * 100 : 0;

  return { posX, posY };
}
