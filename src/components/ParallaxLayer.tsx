import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { type ReactNode, useRef } from 'react';

interface ParallaxLayerProps {
  children: ReactNode;
  /** Positive values drift upward slightly as user scrolls down (foreground); negative values drift downward (deeper background). */
  speed?: number;
  /** Maximum vertical travel in pixels per half-traverse. */
  rangePx?: number;
  /** Optional subtle scale progression on scroll for depth media. */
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
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const delta = Math.max(-rangePx, Math.min(rangePx, speed * 52));
  const y = useTransform(scrollYProgress, [0, 1], [delta, -delta]);
  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    scaleRange ? [scaleRange[0], scaleRange[1], scaleRange[0]] : [1, 1, 1]
  );

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const posClass = /\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative';

  return (
    <div ref={containerRef} className={`${posClass} ${className}`.trim()}>
      <motion.div
        style={{
          y,
          ...(scaleRange ? { scale } : {}),
          willChange: 'transform',
        }}
      >
        {children}
      </motion.div>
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
  speed = -0.65,
  className = '',
}: ParallaxHorizonProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: hostRef,
    offset: ['start end', 'end start'],
  });

  const delta = Math.max(-52, Math.min(52, speed * 60));
  const y = useTransform(scrollYProgress, [0, 1], [delta, -delta]);
  const posClass = /\bfixed\b/.test(className) ? '' : 'absolute';

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${posClass} inset-0 overflow-hidden ${className}`.trim()}
    >
      <motion.div
        style={prefersReduced ? undefined : { y, willChange: 'transform' }}
        className="w-full h-full relative"
      >
        {children}
      </motion.div>
    </div>
  );
}
