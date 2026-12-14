import { type ReactNode, useEffect, useRef } from 'react';
import { computeParallaxOffset } from '../utils/portfolioLogic';

interface ParallaxTarget {
  measureEl: HTMLElement;
  transformEl: HTMLElement;
  speed: number;
  rangePx: number;
  scaleRange?: [number, number];
}

const activeTargets = new Set<ParallaxTarget>();
let listenerAttached = false;
let rafScheduled = false;
let cachedVh = 900;

function updateAllTargets() {
  rafScheduled = false;
  if (typeof window === 'undefined') return;
  const vh = cachedVh;

  for (const target of activeTargets) {
    const rect = target.measureEl.getBoundingClientRect();
    // Skip expensive matrix work if completely off-screen by a generous margin
    if (rect.bottom < -160 || rect.top > vh + 160) continue;

    const centerY = rect.top + rect.height * 0.5;
    const offsetY = computeParallaxOffset(centerY, vh, target.speed, target.rangePx);

    if (target.scaleRange) {
      const progress = Math.min(
        1,
        Math.max(0, (vh - rect.top) / Math.max(1, vh + rect.height))
      );
      const bell = 1 - Math.abs(progress - 0.5) * 2;
      const scale =
        target.scaleRange[0] + (target.scaleRange[1] - target.scaleRange[0]) * bell;
      target.transformEl.style.transform = `translate3d(0px, ${offsetY.toFixed(1)}px, 0px) scale(${scale.toFixed(4)})`;
    } else {
      target.transformEl.style.transform = `translate3d(0px, ${offsetY.toFixed(1)}px, 0px)`;
    }
  }
}

function scheduleParallaxTick() {
  if (rafScheduled || typeof window === 'undefined') return;
  rafScheduled = true;
  window.requestAnimationFrame(updateAllTargets);
}

function handleParallaxResize() {
  if (typeof window !== 'undefined') {
    cachedVh = Math.max(320, window.innerHeight);
  }
  scheduleParallaxTick();
}

function registerTarget(target: ParallaxTarget): () => void {
  if (typeof window === 'undefined') return () => {};
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return () => {};

  if (!listenerAttached) {
    cachedVh = Math.max(320, window.innerHeight);
    window.addEventListener('scroll', scheduleParallaxTick, { passive: true });
    window.addEventListener('resize', handleParallaxResize, { passive: true });
    listenerAttached = true;
  }

  activeTargets.add(target);
  scheduleParallaxTick();

  return () => {
    activeTargets.delete(target);
    target.transformEl.style.transform = '';
    if (activeTargets.size === 0 && listenerAttached) {
      window.removeEventListener('scroll', scheduleParallaxTick);
      window.removeEventListener('resize', handleParallaxResize);
      listenerAttached = false;
    }
  };
}

interface ParallaxLayerProps {
  children: ReactNode;
  speed?: number;
  rangePx?: number;
  scaleRange?: [number, number];
  className?: string;
}

export function ParallaxLayer({
  children,
  speed = 0.28,
  rangePx = 44,
  scaleRange,
  className = '',
}: ParallaxLayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const measureEl = containerRef.current;
    const transformEl = innerRef.current;
    if (!measureEl || !transformEl) return;

    return registerTarget({
      measureEl,
      transformEl,
      speed,
      rangePx,
      scaleRange,
    });
  }, [speed, rangePx, scaleRange]);

  const posClass = /\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative';

  return (
    <div ref={containerRef} className={`${posClass} ${className}`.trim()}>
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}

interface ParallaxHorizonProps {
  children: ReactNode;
  speed?: number;
  className?: string;
}

export function ParallaxHorizon({
  children,
  speed = -0.5,
  className = '',
}: ParallaxHorizonProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const measureEl = hostRef.current;
    const transformEl = innerRef.current;
    if (!measureEl || !transformEl) return;

    return registerTarget({
      measureEl,
      transformEl,
      speed,
      rangePx: 42,
    });
  }, [speed]);

  const posClass = /\bfixed\b/.test(className) ? '' : 'absolute';

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${posClass} inset-0 overflow-hidden ${className}`.trim()}
    >
      <div ref={innerRef} className="w-full h-full relative will-change-transform">
        {children}
      </div>
    </div>
  );
}
