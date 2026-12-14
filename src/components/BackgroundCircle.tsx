import { useEffect, useRef } from 'react';

/**
 * Large architectural luminous circle centered behind the main website page over
 * the uploaded MP4 starfield background. Uses a single passive scroll RAF + direct
 * CSS transform mutations so scrolling never triggers React re-renders.
 */
export function BackgroundCircle() {
  const orbRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );

    const refreshMax = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const syncCircle = () => {
      rafId = 0;
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const yPct = -3 + ratio * 9;
      const scale = 0.96 + (1 - Math.abs(ratio - 0.5) * 2) * 0.08;
      const rotateDeg = ratio * 28;

      if (orbRef.current) {
        orbRef.current.style.transform = `translate3d(0px, ${yPct.toFixed(2)}%, 0px) scale(${scale.toFixed(4)})`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `rotate(${rotateDeg.toFixed(2)}deg)`;
      }
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(syncCircle);
    };

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(refreshMax)
        : null;
    observer?.observe(document.documentElement);

    syncCircle();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', refreshMax, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', refreshMax);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none overflow-hidden flex items-center justify-center"
    >
      <div
        ref={orbRef}
        className="relative flex items-center justify-center w-[min(94vw,920px)] h-[min(94vw,920px)] will-change-transform"
      >
        <div
          className="absolute inset-0 rounded-full opacity-55 dark:opacity-85"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(5, 8, 20, 0.14) 38%, rgba(73, 34, 229, 0.14) 64%, rgba(165, 88, 251, 0.24) 84%, rgba(56, 189, 248, 0.12) 94%, transparent 100%)',
          }}
        />

        <div
          ref={ringRef}
          className="absolute inset-[5%] rounded-full p-[2px] opacity-70 dark:opacity-90 will-change-transform"
        >
          <div
            className="w-full h-full rounded-full"
            style={{
              background:
                'conic-gradient(from 45deg, rgba(255,255,255,0.85) 0deg, rgba(165,88,251,0.55) 75deg, rgba(56,189,248,0.45) 160deg, rgba(255,255,255,0.85) 225deg, rgba(73,34,229,0.5) 305deg, rgba(255,255,255,0.85) 360deg)',
              WebkitMask:
                'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))',
              mask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1.5px))',
              boxShadow: '0 0 38px rgba(165, 88, 251, 0.28)',
            }}
          />
        </div>

        <div className="absolute inset-[17%] rounded-full border border-indigo-400/20 dark:border-white/15 shadow-[inset_0_0_80px_rgba(73,34,229,0.16)]" />

        <div
          className="absolute inset-[5%] rounded-full opacity-50 dark:opacity-75"
          style={{
            boxShadow:
              'inset 0 2px 24px rgba(255, 255, 255, 0.28), 0 0 65px rgba(73, 34, 229, 0.22)',
          }}
        />
      </div>
    </div>
  );
}
