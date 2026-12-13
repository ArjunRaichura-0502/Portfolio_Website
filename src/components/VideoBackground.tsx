import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

export const UPLOADED_BG_VIDEO_SRC =
  '/assets/aistudio/motionsites-background-9c9750ac_751b87b1.mp4';

export function VideoBackground() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], ['2.5%', '-2.5%']);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#04060B]"
    >
      <motion.div
        style={prefersReduced ? undefined : { y, scale: 1.07, willChange: 'transform' }}
        className="w-full h-full"
      >
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          className="w-full h-full object-cover"
        >
          <source src={UPLOADED_BG_VIDEO_SRC} type="video/mp4" />
        </video>
      </motion.div>
    </div>
  );
}
