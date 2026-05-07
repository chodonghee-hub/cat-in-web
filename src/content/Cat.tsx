import React, { useCallback, useMemo } from 'react';
import { useCatBehavior } from './useCatBehavior';
import { useDrag } from './useDrag';
import { useSpriteAnimation } from './useSpriteAnimation';
import type { CatSettings, CatVariant } from '../types';
import './cat.css';

const COLS = 4;
const ROWS = 2;
const RUN_TOTAL_FRAMES = 7;
const CAT_SIZE = 80;

// Per-frame pixel dimensions for variants whose frames aren't square.
// black_sprite.png and black_run_sprite.png are both 1536×1024 (4×2 grid → 384×512 per frame).
const FRAME_ASPECT: Partial<Record<CatVariant, { w: number; h: number }>> = {
  BLACK: { w: 384, h: 512 },
};

const VARIANT_SCALE: Partial<Record<CatVariant, number>> = {
  BLACK: 1.2,
};

const VARIANT_FILTER: Partial<Record<CatVariant, string>> = {
  BLACK: 'brightness(0.5) contrast(1.1)',
};

function getSpritePrefix(variant: CatVariant): string {
  if (variant === 'BLACK') return 'black';
  return 'calico';
}

interface CatProps {
  settings: CatSettings;
}

export const Cat: React.FC<CatProps> = ({ settings }) => {
  const prefix = getSpritePrefix(settings.variant);
  const { SPRITE_URL, RUN_SPRITE_URL, ARRIVED_URL, PICKUP_URL } = useMemo(() => {
    try {
      return {
        SPRITE_URL:     chrome.runtime.getURL(`assets/cats/${prefix}_sprite.png`),
        RUN_SPRITE_URL: chrome.runtime.getURL(`assets/cats/${prefix}_run_sprite.png`),
        ARRIVED_URL:    chrome.runtime.getURL(`assets/cats/${prefix}_arrived.png`),
        PICKUP_URL:     chrome.runtime.getURL(`assets/cats/${prefix}_pickup.png`),
      };
    } catch {
      return { SPRITE_URL: '', RUN_SPRITE_URL: '', ARRIVED_URL: '', PICKUP_URL: '' };
    }
  }, [prefix]);

  const aspect = FRAME_ASPECT[settings.variant];
  const scale = VARIANT_SCALE[settings.variant] ?? 1;
  const catW = Math.round(CAT_SIZE * scale);
  const catH = aspect ? Math.round(catW * aspect.h / aspect.w) : catW;

  const {
    action,
    position,
    direction,
    showZzz,
    showHeart,
    handleCatClick,
    isDraggingRef,
    setPosition,
    setAction,
  } = useCatBehavior(settings, catW, catH);

  const onDragEnd = useCallback(
    (pos: { x: number; y: number }) => {
      setPosition(pos);
      setAction('IDLE');
    },
    [setPosition, setAction],
  );

  const { handleMouseDown, isDragging } = useDrag({ onDragEnd, onDragMove: setPosition, isDraggingRef });

  const { catMode } = settings;
  const isRunning = catMode === 'follow' && action === 'CHASE';
  const { posX, posY } = useSpriteAnimation(action, COLS, ROWS, isRunning ? RUN_TOTAL_FRAMES : COLS);

  // arrived/pickup are square single images — display at catW×catW so they
  // align naturally with the sprite whose body occupies the lower portion.
  const singleImgSize = catW;
  const imgFilter = VARIANT_FILTER[settings.variant];

  return (
    <div
      className="wrc-wrapper"
      style={{
        left: position.x,
        top: position.y,
        width: catW,
        height: catH,
        transform: action === 'AT_CURSOR' ? undefined : (direction === 'LEFT' ? 'scaleX(-1)' : undefined),
      }}
      onMouseDown={(e) => handleMouseDown(e, position)}
      onClick={handleCatClick}
    >
      {isDragging ? (
        <img
          className="wrc-pickup"
          src={PICKUP_URL}
          style={{ width: singleImgSize, height: singleImgSize, marginTop: catH - singleImgSize, filter: imgFilter }}
          alt=""
        />
      ) : action === 'AT_CURSOR' ? (
        <img
          className="wrc-arrived"
          src={ARRIVED_URL}
          style={{ width: singleImgSize, height: singleImgSize, marginTop: catH - singleImgSize, filter: imgFilter }}
          alt=""
        />
      ) : (
        <div
          className={`wrc-sprite action-${action.toLowerCase()}`}
          style={{
            width: catW,
            height: catH,
            backgroundImage: `url(${isRunning ? RUN_SPRITE_URL : SPRITE_URL})`,
            backgroundSize: `${catW * COLS}px ${catH * ROWS}px`,
            backgroundPosition: `${posX}% ${posY}%`,
            filter: imgFilter,
          }}
        />
      )}
      {showHeart && <span className="wrc-heart">❤️</span>}
      {showZzz && <span className="wrc-zzz">Z z z</span>}
    </div>
  );
};
