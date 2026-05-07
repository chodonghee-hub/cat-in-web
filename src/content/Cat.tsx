import React, { useCallback } from 'react';
import { useCatBehavior } from './useCatBehavior';
import { useDrag } from './useDrag';
import { useSpriteAnimation } from './useSpriteAnimation';
import type { CatSettings } from '../types';
import './cat.css';

const SPRITE_URL = chrome.runtime.getURL('assets/cats/calico_sprite.png');
const RUN_SPRITE_URL = chrome.runtime.getURL('assets/cats/calico_run_sprite.png');
const ARRIVED_URL = chrome.runtime.getURL('assets/cats/calico_arrived.png');
const PICKUP_URL = chrome.runtime.getURL('assets/cats/calico_pickup.png');
const COLS = 4;
const ROWS = 2;
const RUN_TOTAL_FRAMES = 7;

interface CatProps {
  settings: CatSettings;
}

export const Cat: React.FC<CatProps> = ({ settings }) => {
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
  } = useCatBehavior(settings);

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

  return (
    <div
      className="wrc-wrapper"
      style={{
        left: position.x,
        top: position.y,
        transform: action === 'AT_CURSOR' ? undefined : (direction === 'LEFT' ? 'scaleX(-1)' : undefined),
      }}
      onMouseDown={(e) => handleMouseDown(e, position)}
      onClick={handleCatClick}
    >
      {isDragging ? (
        <img className="wrc-pickup" src={PICKUP_URL} alt="" />
      ) : action === 'AT_CURSOR' ? (
        <img className="wrc-arrived" src={ARRIVED_URL} alt="" />
      ) : (
        <div
          className={`wrc-sprite action-${action.toLowerCase()}`}
          style={{
            backgroundImage: `url(${isRunning ? RUN_SPRITE_URL : SPRITE_URL})`,
            backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
            backgroundPosition: `${posX}% ${posY}%`,
          }}
        />
      )}
      {showHeart && <span className="wrc-heart">❤️</span>}
      {showZzz && <span className="wrc-zzz">Z z z</span>}
    </div>
  );
};
