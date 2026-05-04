import React, { useCallback } from 'react';
import { useCatBehavior } from './useCatBehavior';
import { useDrag } from './useDrag';
import type { CatSettings, CatVariant } from '../types';
import './cat.css';

const CAT_ASSETS: Record<CatVariant, string> = {
  CALICO: chrome.runtime.getURL('assets/cats/calico_cat.png'),
  BLACK: chrome.runtime.getURL('assets/cats/black_cat.png'),
  GRAY: chrome.runtime.getURL('assets/cats/gray_cat.png'),
};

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

  const { handleMouseDown } = useDrag({ onDragEnd, isDraggingRef });

  const imgSrc = CAT_ASSETS[settings.variant];

  return (
    <div
      className="wrc-wrapper"
      style={{ left: position.x, top: position.y }}
      onMouseDown={(e) => handleMouseDown(e, position)}
      onClick={handleCatClick}
    >
      <div className={`wrc-flip${direction === 'LEFT' ? ' facing-left' : ''}`}>
        <img
          className={`wrc-image action-${action.toLowerCase()}`}
          src={imgSrc}
          alt="cat"
          draggable={false}
        />
      </div>
      {showHeart && <span className="wrc-heart">❤️</span>}
      {showZzz && <span className="wrc-zzz">Z z z</span>}
    </div>
  );
};
