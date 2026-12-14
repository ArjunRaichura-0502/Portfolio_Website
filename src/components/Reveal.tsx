import {
  createContext,
  type ReactNode,
  useEffect,
  useRef,
} from 'react';
import {
  getScrollDirection,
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
  const dirRef = useRef<ScrollDirection>('down');
  const lastYRef = useRef(0);

  useEffect(() => {
    lastYRef.current = window.scrollY;
    let rafId = 0;

    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const currentY = window.scrollY;
        const nextDir = getScrollDirection(lastYRef.current, currentY, dirRef.current);
        if (nextDir !== dirRef.current) {
          dirRef.current = nextDir;
          document.documentElement.dataset.scrollDir = nextDir;
        }
        lastYRef.current = currentY;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <ScrollDirectionContext.Provider value="down">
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

export function Reveal({
  children,
  className = '',
}: RevealProps) {
  return (
    <div data-reveal-pose="visible" className={`reveal-visible ${className}`}>
      {children}
    </div>
  );
}
