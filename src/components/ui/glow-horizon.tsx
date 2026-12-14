'use client';

export type GlowHorizonVariant = 'top' | 'bottom' | 'left' | 'right';

export interface GlowHorizonProps {
  className?: string;
  variant?: GlowHorizonVariant;
}

const POSITION_BY_VARIANT: Record<GlowHorizonVariant, string> = {
  top: '50% -18%',
  bottom: '50% 118%',
  left: '-14% 50%',
  right: '114% 50%',
};

export default function GlowHorizonFM({
  className,
  variant = 'top',
}: GlowHorizonProps) {
  const origin = POSITION_BY_VARIANT[variant];

  return (
    <div
      aria-hidden="true"
      className={
        'pointer-events-none select-none absolute inset-0 w-full h-full ' +
        (className ?? '')
      }
      style={{
        background: [
          `radial-gradient(ellipse 68% 42% at ${origin}, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.16) 24%, transparent 56%)`,
          `radial-gradient(ellipse 84% 56% at ${origin}, rgba(165, 88, 251, 0.56) 0%, rgba(165, 88, 251, 0.18) 38%, transparent 70%)`,
          `radial-gradient(ellipse 98% 68% at ${origin}, rgba(73, 34, 229, 0.45) 0%, rgba(73, 34, 229, 0.14) 48%, transparent 78%)`,
        ].join(', '),
      }}
    />
  );
}
