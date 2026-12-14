import { type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  type ClipRevealPhase,
  getClipPathPhaseSpec,
  shouldInterruptClipReveal,
} from '../utils/clipPathReveal';

interface ClipPathRevealProps {
  children: ReactNode;
  className?: string;
}

/**
 * Reveals the homepage from a razor-thin glowing horizontal center mask line
 * up to full-screen visibility, then immediately clears `clip-path` to `'none'`
 * so fixed headers, dropdowns, and modals never suffer clipping.
 */
export function ClipPathReveal({ children, className = '' }: ClipPathRevealProps) {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const [prefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  const [dims, setDims] = useState<{ vh: number; ch: number }>(() => {
    if (typeof window === 'undefined') return { vh: 900, ch: 900 };
    return { vh: Math.max(320, window.innerHeight), ch: Math.max(320, window.innerHeight) };
  });

  const [phase, setPhase] = useState<ClipRevealPhase>(() => {
    if (typeof window === 'undefined') return 'settled';
    if (shouldInterruptClipReveal(window.scrollY, prefersReducedMotion)) {
      return 'settled';
    }
    return 'line';
  });

  useLayoutEffect(() => {
    const el = shellRef.current;
    if (!el || phase === 'settled') return;
    const vh = Math.max(320, window.innerHeight);
    const ch = Math.max(vh, el.scrollHeight || vh);
    setDims({ vh, ch });
  }, [phase]);

  useEffect(() => {
    if (phase === 'settled') return;
    if (shouldInterruptClipReveal(window.scrollY, prefersReducedMotion)) {
      setPhase('settled');
      return;
    }

    let raf1 = 0;
    let raf2 = 0;
    let widenTimer = 0;
    let settleTimer = 0;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setPhase('widen');
        widenTimer = window.setTimeout(() => {
          setPhase('open');
          settleTimer = window.setTimeout(() => {
            setPhase('settled');
          }, 820);
        }, 280);
      });
    });

    const settleOnWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) > 6 || Math.abs(event.deltaX) > 6) {
        setPhase('settled');
      }
    };

    const settleOnTouch = () => {
      setPhase('settled');
    };

    const settleOnKey = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' ||
        event.key === ' ' ||
        event.key === 'ArrowDown' ||
        event.key === 'PageDown'
      ) {
        setPhase('settled');
      }
    };

    const settleOnScroll = () => {
      if (shouldInterruptClipReveal(window.scrollY, prefersReducedMotion)) {
        setPhase('settled');
      }
    };

    window.addEventListener('scroll', settleOnScroll, { passive: true });
    window.addEventListener('wheel', settleOnWheel, { passive: true });
    window.addEventListener('touchmove', settleOnTouch, { passive: true, once: true });
    window.addEventListener('keydown', settleOnKey);
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(widenTimer);
      window.clearTimeout(settleTimer);
      window.removeEventListener('scroll', settleOnScroll);
      window.removeEventListener('wheel', settleOnWheel);
      window.removeEventListener('touchmove', settleOnTouch);
      window.removeEventListener('keydown', settleOnKey);
    };
  }, [prefersReducedMotion]);

  const spec = getClipPathPhaseSpec(phase, prefersReducedMotion, dims.vh, dims.ch);
  const isAnimating = phase !== 'settled' && !prefersReducedMotion;

  return (
    <>
      <div
        ref={shellRef}
        data-testid="clip-path-reveal-shell"
        data-clip-phase={phase}
        className={className}
        style={
          isAnimating
            ? {
                clipPath: spec.clipPath,
                WebkitClipPath: spec.clipPath,
                transition: spec.transition,
                willChange: 'clip-path',
              }
            : {
                clipPath: 'none',
                WebkitClipPath: 'none',
              }
        }
      >
        {children}
      </div>

      {/* Luminous horizontal razor-line guide visible only while the mask slices open */}
      {isAnimating && spec.slitOpacity > 0 && (
        <div
          aria-hidden="true"
          data-testid="clip-path-reveal-beam"
          className="fixed left-0 right-0 top-1/2 -translate-y-1/2 z-[60] pointer-events-none flex justify-center"
          style={{
            opacity: spec.slitOpacity,
            transition: 'opacity 320ms ease-out',
          }}
        >
          <div
            className="w-full max-w-[92vw] rounded-full"
            style={{
              height: `${spec.slitHeightPx}px`,
              transform: `scaleX(${spec.slitScaleX})`,
              transition: 'transform 300ms cubic-bezier(0.16, 1, 0.3, 1)',
              background:
                'linear-gradient(90deg, transparent 0%, #38bdf8 22%, #ffffff 50%, #a558fb 78%, transparent 100%)',
              boxShadow:
                '0 0 18px rgba(165, 88, 251, 0.75), 0 0 8px rgba(255, 255, 255, 0.85)',
            }}
          />
        </div>
      )}
    </>
  );
}
