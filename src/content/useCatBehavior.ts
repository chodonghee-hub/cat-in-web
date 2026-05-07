import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { CatAction, Direction, Position, CatSettings, CatMode } from '../types';
import { BASE_SPEED, WALL_MARGIN, FLEE_TRIGGER_DIST, FLEE_STOP_DIST, FLEE_SPEED, FLEE_DIR_LERP, FOLLOW_TRIGGER_DIST, FOLLOW_SPEED, CAT_SIZE, STATE_TIMEOUTS, AT_CURSOR_EXIT_DIST } from '../types';

interface BehaviorState {
  action: CatAction;
  position: Position;
  direction: Direction;
  target: Position | null;
  showZzz: boolean;
  showHeart: boolean;
}

function getViewport() {
  return {
    w: document.documentElement.clientWidth,
    h: document.documentElement.clientHeight,
  };
}

function makeClampPos(catW: number, catH: number) {
  return function clampPos(x: number, y: number): Position {
    const { w, h } = getViewport();
    return {
      x: Math.max(WALL_MARGIN, Math.min(w - WALL_MARGIN - catW, x)),
      y: Math.max(WALL_MARGIN, Math.min(h - WALL_MARGIN - catH, y)),
    };
  };
}

function makeRandomTarget(catW: number, catH: number, clampPos: (x: number, y: number) => Position): Position {
  const { w, h } = getViewport();
  return clampPos(
    WALL_MARGIN + Math.random() * (w - WALL_MARGIN * 2 - catW),
    WALL_MARGIN + Math.random() * (h - WALL_MARGIN * 2 - catH),
  );
}

export function useCatBehavior(settings: CatSettings, catW = CAT_SIZE, catH = CAT_SIZE) {
  const clampPos = useMemo(() => makeClampPos(catW, catH), [catW, catH]);
  const clampPosRef = useRef(clampPos);
  clampPosRef.current = clampPos;
  const randomTarget = useCallback(() => makeRandomTarget(catW, catH, clampPosRef.current), [catW, catH]);
  const { w, h } = getViewport();
  const [state, setState] = useState<BehaviorState>({
    action: 'IDLE',
    position: { x: w / 2, y: h / 2 },
    direction: 'RIGHT',
    target: null,
    showZzz: false,
    showHeart: false,
  });

  const stateRef = useRef(state);
  const mouseRef = useRef<Position>({ x: -9999, y: -9999 });
  const isDraggingRef = useRef(false);
  const settingsRef = useRef(settings);
  const walkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sleepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const fleeVelRef = useRef<{ vx: number; vy: number }>({ vx: 0, vy: 0 });

  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);

  const clearIdleTimers = useCallback(() => {
    if (walkTimerRef.current) { clearTimeout(walkTimerRef.current); walkTimerRef.current = null; }
    if (sleepTimerRef.current) { clearTimeout(sleepTimerRef.current); sleepTimerRef.current = null; }
  }, []);

  const enterIdle = useCallback(() => {
    clearIdleTimers();

    walkTimerRef.current = setTimeout(() => {
      if (stateRef.current.action !== 'IDLE') return;
      const target = randomTarget();
      const direction: Direction = target.x > stateRef.current.position.x ? 'RIGHT' : 'LEFT';
      setState((prev) => ({ ...prev, action: 'WALK', target, direction }));
    }, STATE_TIMEOUTS.IDLE_TO_WALK_MIN + Math.random() * (STATE_TIMEOUTS.IDLE_TO_WALK_MAX - STATE_TIMEOUTS.IDLE_TO_WALK_MIN));

    sleepTimerRef.current = setTimeout(() => {
      if (stateRef.current.action !== 'IDLE') return;
      setState((prev) => ({ ...prev, action: 'SLEEP', showZzz: true }));
    }, STATE_TIMEOUTS.IDLE_TO_SLEEP);
  }, [clearIdleTimers, randomTarget]);

  // Boot
  useEffect(() => {
    enterIdle();
    return () => {
      clearIdleTimers();
      if (runTimerRef.current) clearTimeout(runTimerRef.current);
      if (heartTimerRef.current) clearTimeout(heartTimerRef.current);
    };
  }, [enterIdle, clearIdleTimers]);

  // Mouse interactions
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
      const { action, position } = stateRef.current;

      if (action === 'SLEEP') {
        setState((prev) => ({ ...prev, action: 'IDLE', showZzz: false }));
        enterIdle();
        return;
      }

      // catMode가 follow→flee로 바뀌는 동안 AT_CURSOR 상태가 걸려있으면 IDLE로 복귀
      if (action === 'AT_CURSOR' && settingsRef.current.catMode !== 'follow') {
        setState((prev) => ({ ...prev, action: 'IDLE' }));
        enterIdle();
        return;
      }

      const catCx = position.x + CAT_SIZE / 2;
      const catCy = position.y + CAT_SIZE / 2;
      const dist = Math.hypot(e.clientX - catCx, e.clientY - catCy);
      const catMode: CatMode = settingsRef.current.catMode;

      if (catMode === 'follow') {
        if (action === 'AT_CURSOR') {
          if (dist > AT_CURSOR_EXIT_DIST) {
            const direction: Direction = catCx < e.clientX ? 'RIGHT' : 'LEFT';
            setState((prev) => ({ ...prev, action: 'CHASE', direction }));
          }
          return;
        }
        if (dist < FOLLOW_TRIGGER_DIST && (action === 'IDLE' || action === 'WALK')) {
          clearIdleTimers();
          const direction: Direction = catCx < e.clientX ? 'RIGHT' : 'LEFT';
          setState((prev) => ({ ...prev, action: 'CHASE', direction }));
        } else if (action === 'CHASE' && dist >= FOLLOW_TRIGGER_DIST) {
          setState((prev) => ({ ...prev, action: 'IDLE', target: null }));
          enterIdle();
        }
      } else {
        if (dist < FLEE_TRIGGER_DIST && (action === 'IDLE' || action === 'WALK')) {
          clearIdleTimers();
          fleeVelRef.current = { vx: 0, vy: 0 };
          const direction: Direction = catCx < e.clientX ? 'LEFT' : 'RIGHT';
          setState((prev) => ({ ...prev, action: 'CHASE', direction }));
        } else if (action === 'CHASE' && dist >= FLEE_STOP_DIST) {
          setState((prev) => ({ ...prev, action: 'IDLE', target: null }));
          enterIdle();
        }
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [enterIdle, clearIdleTimers]);

  const handleCatClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    const { action, position } = stateRef.current;
    if (action === 'SLEEP') return;

    clearIdleTimers();
    if (runTimerRef.current) clearTimeout(runTimerRef.current);
    if (heartTimerRef.current) clearTimeout(heartTimerRef.current);

    const direction: Direction = position.x + CAT_SIZE / 2 < e.clientX ? 'LEFT' : 'RIGHT';
    setState((prev) => ({ ...prev, action: 'RUN', showHeart: true, direction, target: randomTarget() }));

    heartTimerRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, showHeart: false }));
    }, 800);

    runTimerRef.current = setTimeout(() => {
      setState((prev) => ({ ...prev, action: 'WALK', target: randomTarget() }));
    }, STATE_TIMEOUTS.RUN_TO_WALK);
  }, [clearIdleTimers, randomTarget]);

  // RAF movement loop
  useEffect(() => {
    const loop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = timestamp;

      if (!isDraggingRef.current) {
        setState((prev) => {
          const clampPos = clampPosRef.current;
          const { action, position, target } = prev;
          const speed = BASE_SPEED[action] * settingsRef.current.speedMultiplier;

          if (speed === 0) return prev;

          let effectiveTarget = target;

          if (action === 'CHASE') {
            const mouse = mouseRef.current;
            const catMode: CatMode = settingsRef.current.catMode;
            const catCx = position.x + CAT_SIZE / 2;
            const catCy = position.y + CAT_SIZE / 2;

            if (catMode === 'follow') {
              const distToMouse = Math.hypot(mouse.x - catCx, mouse.y - catCy);
              if (distToMouse < 20) return { ...prev, action: 'AT_CURSOR' };
              const chaseSpeed = FOLLOW_SPEED * settingsRef.current.speedMultiplier;
              const dx = mouse.x - catCx;
              const dy = mouse.y - catCy;
              const len = Math.hypot(dx, dy) || 1;
              effectiveTarget = clampPos(
                position.x + (dx / len) * chaseSpeed * dt,
                position.y + (dy / len) * chaseSpeed * dt,
              );
            } else {
              const fleeSpeed = FLEE_SPEED * settingsRef.current.speedMultiplier;
              const rawDx = catCx - mouse.x;
              const rawDy = catCy - mouse.y;
              const rawLen = Math.hypot(rawDx, rawDy) || 1;
              const rawVx = rawDx / rawLen;
              const rawVy = rawDy / rawLen;

              const prevVel = fleeVelRef.current;
              const smoothVx = prevVel.vx + (rawVx - prevVel.vx) * FLEE_DIR_LERP;
              const smoothVy = prevVel.vy + (rawVy - prevVel.vy) * FLEE_DIR_LERP;
              const smoothLen = Math.hypot(smoothVx, smoothVy) || 1;
              const normVx = smoothVx / smoothLen;
              const normVy = smoothVy / smoothLen;
              fleeVelRef.current = { vx: normVx, vy: normVy };

              const rawTargetX = position.x + normVx * fleeSpeed * dt;
              const rawTargetY = position.y + normVy * fleeSpeed * dt;
              const clamped = clampPos(rawTargetX, rawTargetY);
              const blockedX = Math.abs(clamped.x - rawTargetX) > 0.01;
              const blockedY = Math.abs(clamped.y - rawTargetY) > 0.01;

              if (blockedX && !blockedY) {
                fleeVelRef.current.vx = 0;
                effectiveTarget = clampPos(position.x, rawTargetY);
              } else if (blockedY && !blockedX) {
                fleeVelRef.current.vy = 0;
                effectiveTarget = clampPos(rawTargetX, position.y);
              } else {
                effectiveTarget = clamped;
              }
            }
          }

          if (!effectiveTarget) return prev;

          const dx = effectiveTarget.x - position.x;
          const dy = effectiveTarget.y - position.y;
          const dist = Math.hypot(dx, dy);

          if (action === 'CHASE') {
            const newPos = clampPos(effectiveTarget.x, effectiveTarget.y);
            const direction: Direction = settingsRef.current.catMode === 'flee'
              ? (fleeVelRef.current.vx >= 0 ? 'RIGHT' : 'LEFT')
              : (mouseRef.current.x >= (position.x + CAT_SIZE / 2) ? 'RIGHT' : 'LEFT');
            return { ...prev, position: newPos, direction };
          }

          if (dist < 2) {
            if (action === 'WALK' || action === 'RUN') {
              // Overshoot 3px past the target for a natural inertia feel
              const overshootPos = dist > 0.01
                ? clampPos(
                    position.x + (dx / dist) * (dist + 3),
                    position.y + (dy / dist) * (dist + 3),
                  )
                : position;
              return { ...prev, action: 'IDLE', target: null, position: overshootPos };
            }
            return prev;
          }

          const step = Math.min(speed * dt, dist);
          const newPos = clampPos(
            position.x + (dx / dist) * step,
            position.y + (dy / dist) * step,
          );
          const direction: Direction = dx > 0 ? 'RIGHT' : 'LEFT';
          return { ...prev, position: newPos, direction };
        });
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // When action transitions to IDLE via RAF (reached destination), start timers
  useEffect(() => {
    if (state.action === 'IDLE') {
      enterIdle();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.action]);

  const setPosition = useCallback((pos: Position) => {
    setState((prev) => ({ ...prev, position: clampPosRef.current(pos.x, pos.y) }));
  }, []);

  const setAction = useCallback((action: CatAction) => {
    setState((prev) => ({ ...prev, action }));
    if (action === 'IDLE') enterIdle();
  }, [enterIdle]);

  return {
    action: state.action,
    position: state.position,
    direction: state.direction,
    showZzz: state.showZzz,
    showHeart: state.showHeart,
    handleCatClick,
    isDraggingRef,
    setPosition,
    setAction,
  };
}
