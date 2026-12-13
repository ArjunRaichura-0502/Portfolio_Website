import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

/**
 * Large architectural luminous circle centered behind the main website page over
 * the uploaded MP4 starfield background. Moves smoothly with scroll parallax while
 * staying strictly behind all content (z-[1], pointer-events-none) so no text is
 * obscured or overlapped.
 */
export function BackgroundCircle() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();

  const orbY = useTransform(scrollYProgress, [0, 1], ['-3%', '6%']);
  const orbScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.96, 1.04, 0.98]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [0, 28]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none overflow-hidden flex items-center justify-center"
    >
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                y: orbY,
                scale: orbScale,
              }
        }
        className="relative flex items-center justify-center w-[min(94vw,920px)] h-[min(94vw,920px)]"
      >
        {/* Outer soft luminous violet/indigo planetary halo */}
        <div
          className="absolute inset-0 rounded-full opacity-55 dark:opacity-85"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(5, 8, 20, 0.14) 38%, rgba(73, 34, 229, 0.14) 64%, rgba(165, 88, 251, 0.24) 84%, rgba(56, 189, 248, 0.12) 94%, transparent 100%)',
          }}
        />

        {/* Crisp metallic liquid-chrome outer orbital ring */}
        <motion.div
          style={prefersReducedMotion ? undefined : { rotate: ringRotate }}
          className="absolute inset-[5%] rounded-full p-[2px] opacity-70 dark:opacity-90"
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
        </motion.div>

        {/* Subtle inner concentric hairline circle framing the video stars */}
        <div
          className="absolute inset-[17%] rounded-full border border-indigo-400/20 dark:border-white/15 shadow-[inset_0_0_80px_rgba(73,34,229,0.16)]"
        />

        {/* Soft top rim specular highlight echoing GlowHorizon */}
        <div
          className="absolute inset-[5%] rounded-full opacity-50 dark:opacity-75"
          style={{
            boxShadow:
              'inset 0 2px 24px rgba(255, 255, 255, 0.28), 0 0 65px rgba(73, 34, 229, 0.22)',
          }}
        />
      </motion.div>
    </div>
  );
}
