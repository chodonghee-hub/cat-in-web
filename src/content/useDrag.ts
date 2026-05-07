import { useRef, useCallback, useState } from 'react';
import type { Position } from '../types';

interface UseDragOptions {
  onDragEnd: (position: Position) => void;
  onDragMove: (position: Position) => void;
  isDraggingRef: React.MutableRefObject<boolean>;
}

export function useDrag({ onDragEnd, onDragMove, isDraggingRef }: UseDragOptions) {
  const offsetRef = useRef<Position>({ x: 0, y: 0 });
  const currentPosRef = useRef<Position>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, currentPosition: Position) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();

      isDraggingRef.current = true;
      setIsDragging(true);
      offsetRef.current = { x: e.clientX - currentPosition.x, y: e.clientY - currentPosition.y };
      currentPosRef.current = currentPosition;

      const onMouseMove = (ev: MouseEvent) => {
        const newPos = {
          x: ev.clientX - offsetRef.current.x,
          y: ev.clientY - offsetRef.current.y,
        };
        currentPosRef.current = newPos;
        onDragMove(newPos);
      };

      const onMouseUp = () => {
        isDraggingRef.current = false;
        setIsDragging(false);
        onDragEnd(currentPosRef.current);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('mouseup', onMouseUp);
      };

      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', onMouseUp);
    },
    [isDraggingRef, onDragEnd, onDragMove],
  );

  return { handleMouseDown, isDragging };
}
