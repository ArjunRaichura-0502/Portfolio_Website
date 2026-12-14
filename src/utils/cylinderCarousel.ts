export interface CylinderCardData {
  id: string;
  indexLabel: string;
  kicker: string;
  title: string;
  metric: string;
  summary: string;
  stack: string;
  href: string;
  ctaLabel: string;
  external?: boolean;
  accentHex: string;
}

export interface CylinderArcLayout {
  radius: number;
  count: number;
  cardHeight: number;
  arcSpanRad: number;
  arcLength: number;
  chordWidth: number;
}

const TAU = Math.PI * 2;

export const CYLINDER_CAROUSEL_CARDS: CylinderCardData[] = [
  {
    id: 'portfolio-architecture',
    indexLabel: '01',
    kicker: 'Web Engineering',
    title: 'Interactive Portfolio Architecture',
    metric: '2026 Build',
    summary:
      'Modular React + TypeScript interface featuring a private Aurora profile vault, custom avatar builder, and WebGL metallic shaders.',
    stack: 'React · TypeScript · Tailwind · Three.js',
    href: '#projects',
    ctaLabel: 'View Project',
    accentHex: '#38bdf8',
  },
  {
    id: 'ibm-python-ai',
    indexLabel: '02',
    kicker: 'IBM · Coursera',
    title: 'Python for Data Science & AI',
    metric: '02 Nov 2026',
    summary:
      'Vectorized data pipelines, schema validation, Pandas cleaning workflows, and NumPy analytical operations.',
    stack: 'Python · Pandas · NumPy · Data Workflows',
    href: 'https://www.coursera.org/account/accomplishments/verify/3UNI0623W1LJ',
    ctaLabel: 'Verify Credential',
    external: true,
    accentHex: '#a558fb',
  },
  {
    id: 'nvidia-ai-infra',
    indexLabel: '03',
    kicker: 'NVIDIA · Coursera',
    title: 'AI Infrastructure & Operations',
    metric: '06 Nov 2026',
    summary:
      'GPU compute architecture, AI pipeline deployment patterns, cluster orchestration, and operational reliability.',
    stack: 'GPU Compute · AI Pipelines · Reliability',
    href: 'https://coursera.org/share/62df3ba053840dbf1c956df9a33032ce',
    ctaLabel: 'Verify Credential',
    external: true,
    accentHex: '#34d399',
  },
  {
    id: 'libf-expo-ops',
    indexLabel: '04',
    kicker: 'LIBF EXPO 2026',
    title: 'Events & Live Floor Operations',
    metric: 'Jio World · Mumbai',
    summary:
      'Coordinated exhibitor readiness, live floor handoffs, and visitor routing across the Lohana International Business Forum.',
    stack: 'Operations · Live Logistics · Leadership',
    href: '#extracurricular',
    ctaLabel: 'View Role',
    accentHex: '#f59e0b',
  },
  {
    id: 'djsce-compute',
    indexLabel: '05',
    kicker: 'D.J. Sanghvi College',
    title: 'CSE-DS & DJSCE Compute',
    metric: 'B.Tech CSE-DS',
    summary:
      'Pursuing Computer Engineering (Data Science) while driving technical events and operations within DJSCE COMPUTE.',
    stack: 'Java OOP · Prompt Engineering · Analytics',
    href: '#educational',
    ctaLabel: 'Explore Education',
    accentHex: '#60a5fa',
  },
  {
    id: 'prompt-design-notes',
    indexLabel: '06',
    kicker: 'Field Notes',
    title: 'Prompt Engineering as I/O Design',
    metric: '5 Min Read',
    summary:
      'Replacing vague prompts with testable output schemas, explicit boundary constraints, and paired counter-examples.',
    stack: 'AI Prompting · Constraints · Evals',
    href: '#blog',
    ctaLabel: 'Read Field Notes',
    accentHex: '#c084fc',
  },
];

export function normalizeAngleRad(angleRad: number): number {
  let wrapped = ((angleRad % TAU) + TAU) % TAU;
  if (wrapped > Math.PI) wrapped -= TAU;
  return wrapped;
}

export function getCardAngleRad(index: number, count: number): number {
  const safeCount = Math.max(1, Math.trunc(count));
  return (index / safeCount) * TAU;
}

export function computeCylinderArcLayout(
  radius: number,
  count: number,
  cardHeight = 2.55,
  fillRatio = 0.78
): CylinderArcLayout {
  const safeRadius = Math.max(1.2, radius);
  const safeCount = Math.max(3, Math.trunc(count));
  const safeFill = Math.min(0.92, Math.max(0.45, fillRatio));
  const arcSpanRad = (TAU / safeCount) * safeFill;
  const arcLength = safeRadius * arcSpanRad;
  const chordWidth = 2 * safeRadius * Math.sin(arcSpanRad / 2);

  return {
    radius: safeRadius,
    count: safeCount,
    cardHeight,
    arcSpanRad,
    arcLength,
    chordWidth,
  };
}

export function shortestAngleDelta(fromRad: number, toRad: number): number {
  return normalizeAngleRad(toRad - fromRad);
}

/**
 * Finds which card on the cylinder is closest to facing the front viewer (+Z).
 * Card `i` sits at local angle `getCardAngleRad(i, count)`, so under carousel Y-rotation
 * `rotationRad`, its world angle from +Z is `rotationRad + getCardAngleRad(i, count)`.
 */
export function findFrontCardIndex(rotationRad: number, count: number): number {
  const safeCount = Math.max(1, Math.trunc(count));
  let bestIdx = 0;
  let bestDist = Infinity;

  for (let i = 0; i < safeCount; i++) {
    const worldAngle = normalizeAngleRad(rotationRad + getCardAngleRad(i, safeCount));
    const dist = Math.abs(worldAngle);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }

  return bestIdx;
}

/**
 * Returns the nearest Y-rotation for `carouselGroup` that brings `cardIndex` straight to +Z.
 */
export function getTargetRotationForCard(
  currentRotationRad: number,
  cardIndex: number,
  count: number
): number {
  const safeCount = Math.max(1, Math.trunc(count));
  const idx = ((cardIndex % safeCount) + safeCount) % safeCount;
  const desiredWorldZero = -getCardAngleRad(idx, safeCount);
  return currentRotationRad + shortestAngleDelta(currentRotationRad, desiredWorldZero);
}

/**
 * Smooth exponential damping step toward `targetRad` with rotational inertia decay.
 */
export function stepCylinderRotation(
  currentRad: number,
  targetRad: number,
  velocityRad: number,
  dtSec: number,
  isDragging: boolean
): { rotationRad: number; velocityRad: number; settled: boolean } {
  const clampedDt = Math.min(0.08, Math.max(0.001, dtSec));

  if (isDragging) {
    return {
      rotationRad: currentRad,
      velocityRad: velocityRad * Math.exp(-8 * clampedDt),
      settled: false,
    };
  }

  const nextVel = velocityRad * Math.exp(-6.5 * clampedDt);
  const delta = targetRad - currentRad;
  const alpha = 1 - Math.exp(-10.5 * clampedDt);
  const nextRot = currentRad + delta * alpha + nextVel * clampedDt * 0.25;
  const settled = Math.abs(targetRad - nextRot) < 0.0008 && Math.abs(nextVel) < 0.005;

  return {
    rotationRad: settled ? targetRad : nextRot,
    velocityRad: settled ? 0 : nextVel,
    settled,
  };
}
