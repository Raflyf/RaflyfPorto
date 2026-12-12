import React, { useCallback, useEffect, useRef, useState } from 'react';

interface HoldConfirmButtonProps {
  onConfirm: () => void;
  durationMs?: number;
  className?: string;
  title?: string;
  ariaLabel?: string;
  holdHint?: string;
  fillClassName?: string;
  children: React.ReactNode;
}

/**
 * Press-and-hold confirmation button preventing accidental destructive clicks.
 * Supports mouse/touch pointer hold as well as keyboard Space/Enter hold.
 */
export default function HoldConfirmButton({
  onConfirm,
  durationMs = 650,
  className = '',
  title,
  ariaLabel,
  holdHint,
  fillClassName = 'bg-rose-500/30',
  children,
}: HoldConfirmButtonProps) {
  const [holding, setHolding] = useState(false);
  const [nudge, setNudge] = useState(false);
  const timerRef = useRef<number>(0);
  const nudgeTimerRef = useRef<number>(0);
  const confirmedRef = useRef(false);
  const holdStartedAtRef = useRef(0);

  const cancelHold = useCallback((showNudge: boolean) => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    }
    const elapsed = performance.now() - holdStartedAtRef.current;
    const wasQuickTap = showNudge && !confirmedRef.current && holdStartedAtRef.current > 0 && elapsed < durationMs;
    holdStartedAtRef.current = 0;
    setHolding(false);

    if (wasQuickTap) {
      setNudge(true);
      if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
      nudgeTimerRef.current = window.setTimeout(() => {
        setNudge(false);
        nudgeTimerRef.current = 0;
      }, 950);
    }
  }, [durationMs]);

  const startHold = useCallback(() => {
    if (timerRef.current) return;
    confirmedRef.current = false;
    holdStartedAtRef.current = performance.now();
    setNudge(false);
    setHolding(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = 0;
      confirmedRef.current = true;
      holdStartedAtRef.current = 0;
      setHolding(false);
      onConfirm();
    }, durationMs);
  }, [durationMs, onConfirm]);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (nudgeTimerRef.current) window.clearTimeout(nudgeTimerRef.current);
    },
    [],
  );

  return (
    <button
      type="button"
      title={title}
      aria-label={ariaLabel || title}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        startHold();
      }}
      onPointerUp={() => cancelHold(true)}
      onPointerLeave={() => cancelHold(false)}
      onPointerCancel={() => cancelHold(false)}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          startHold();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          cancelHold(true);
        }
      }}
      className={`relative overflow-hidden select-none ${nudge ? 't-hold-nudge' : ''} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 origin-left ${fillClassName}`}
        style={{
          transform: holding ? 'scaleX(1)' : 'scaleX(0)',
          transition: holding ? `transform ${durationMs}ms linear` : 'transform 140ms ease-out',
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-1.5">
        {nudge && holdHint ? <span>{holdHint}</span> : children}
      </span>
    </button>
  );
}
