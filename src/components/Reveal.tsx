import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  getScrollDirection,
  resolveRevealPose,
  type RevealPose,
  type ScrollDirection,
} from '../utils/portfolioLogic';

export type RevealVariant = 'up' | 'left' | 'right' | 'scale' | 'blur' | 'tilt';
export type ReverseRevealVariant =
  | 'drop'
  | 'left-top'
  | 'right-top'
  | 'zoom'
  | 'blur-drop'
  | 'flip-top'
  | 'skew';

const ScrollDirectionContext = createContext<ScrollDirection>('down');

export function ScrollDirectionProvider({ children }: { children: ReactNode }) {
  const [direction, setDirection] = useState<ScrollDirection>('down');
  const lastYRef = useRef(0);

  useEffect(() => {
    lastYRef.current = window.scrollY;
    let rafId = 0;

    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const currentY = window.scrollY;
        setDirection((prev) => getScrollDirection(lastYRef.current, currentY, prev));
        lastYRef.current = currentY;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <ScrollDirectionContext.Provider value={direction}>
      {children}
    </ScrollDirectionContext.Provider>
  );
}

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  reverseVariant?: ReverseRevealVariant;
  delayMs?: number;
  className?: string;
}

const DOWN_VARIANT_CLASSES: Record<RevealVariant, string> = {
  up: 'reveal-hidden-up',
  left: 'reveal-hidden-left',
  right: 'reveal-hidden-right',
  scale: 'reveal-hidden-scale',
  blur: 'reveal-hidden-blur',
  tilt: 'reveal-hidden-tilt',
};

const UP_REVERSE_VARIANT_CLASSES: Record<ReverseRevealVariant, string> = {
  drop: 'reveal-reverse-drop',
  'left-top': 'reveal-reverse-left-top',
  'right-top': 'reveal-reverse-right-top',
  zoom: 'reveal-reverse-zoom',
  'blur-drop': 'reveal-reverse-blur-drop',
  'flip-top': 'reveal-reverse-flip-top',
  skew: 'reveal-reverse-skew',
};

const DEFAULT_REVERSE_FOR_DOWN: Record<RevealVariant, ReverseRevealVariant> = {
  up: 'drop',
  left: 'right-top',
  right: 'left-top',
  scale: 'zoom',
  blur: 'blur-drop',
  tilt: 'flip-top',
};

export function Reveal({
  children,
  variant = 'up',
  reverseVariant,
  delayMs = 0,
  className = '',
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const scrollDir = useContext(ScrollDirectionContext);
  const [pose, setPose] = useState<RevealPose>('visible');

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setPose('visible');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const nextPose = resolveRevealPose(
            entry.isIntersecting,
            entry.boundingClientRect.top
          );
          setPose(nextPose);
        }
      },
      { threshold: 0.02, rootMargin: '0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const resolvedReverse = reverseVariant ?? DEFAULT_REVERSE_FOR_DOWN[variant];
  const poseClass =
    pose === 'visible'
      ? 'reveal-visible'
      : pose === 'hidden-up'
        ? UP_REVERSE_VARIANT_CLASSES[resolvedReverse]
        : DOWN_VARIANT_CLASSES[variant];

  return (
    <div
      ref={ref}
      data-scroll-dir={scrollDir}
      data-reveal-pose={pose}
      style={{ transitionDelay: pose === 'visible' && delayMs ? `${delayMs}ms` : '0ms' }}
      className={`reveal-base ${poseClass} ${className}`}
    >
      {children}
    </div>
  );
}
