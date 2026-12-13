export type ThemeMode = 'light' | 'dark';

export interface ProjectItem {
  id: string;
  title: string;
  category: 'Python & Data' | 'Prompt Engineering' | 'Java & Systems';
  year: string;
  summary: string;
  description: string;
  stack: string[];
  highlights: string[];
  imageUrl?: string;
  imageAlt: string;
  repoUrl: string;
  demoLabel: string;
}

export interface BlogPost {
  id: string;
  title: string;
  topic: 'Data & Python' | 'AI & Prompting' | 'Leadership & Ops';
  publishedAt: string;
  readMinutes: number;
  summary: string;
  content: string[];
  keyTakeaways: string[];
}

export interface BlogComment {
  id: string;
  postId: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactValidationResult {
  isValid: boolean;
  errors: Partial<Record<keyof ContactFormValues, string>>;
}

export interface UploadedResumeRecord {
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  uploadedAt: string;
  dataUrl: string;
}

const ALLOWED_RESUME_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const MAX_RESUME_BYTES = 5 * 1024 * 1024;

export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}

export function filterProjects(
  projects: ProjectItem[],
  selectedCategory: string
): ProjectItem[] {
  if (!selectedCategory || selectedCategory === 'All') {
    return projects;
  }
  return projects.filter((project) => project.category === selectedCategory);
}

export function filterBlogPosts(
  posts: BlogPost[],
  selectedTopic: string,
  searchQuery: string
): BlogPost[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return posts.filter((post) => {
    const matchesTopic = !selectedTopic || selectedTopic === 'All' || post.topic === selectedTopic;
    if (!matchesTopic) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      post.title,
      post.summary,
      post.topic,
      ...post.content,
      ...post.keyTakeaways,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function toggleBookmarkId(savedIds: string[], postId: string): string[] {
  const exists = savedIds.includes(postId);
  if (exists) {
    return savedIds.filter((id) => id !== postId);
  }
  return [...savedIds, postId];
}

export function validateContactForm(values: ContactFormValues): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormValues, string>> = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();
  const trimmedSubject = values.subject.trim();
  const trimmedMessage = values.message.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedSubject.length < 3) {
    errors.subject = 'Please add a short subject line.';
  }

  if (trimmedMessage.length < 10) {
    errors.message = 'Please write a message of at least 10 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateBlogComment(author: string, text: string): {
  isValid: boolean;
  error?: string;
} {
  if (author.trim().length < 2) {
    return { isValid: false, error: 'Please enter your name (at least 2 characters).' };
  }
  if (text.trim().length < 4) {
    return { isValid: false, error: 'Please write a short note or question (at least 4 characters).' };
  }
  return { isValid: true };
}

export function validateResumeFile(fileName: string, fileSizeBytes: number): {
  isValid: boolean;
  error?: string;
} {
  const lower = fileName.trim().toLowerCase();
  const hasValidExt = ALLOWED_RESUME_EXTENSIONS.some((ext) => lower.endsWith(ext));
  if (!hasValidExt) {
    return { isValid: false, error: 'Please upload a PDF, DOC, or DOCX resume file.' };
  }
  if (fileSizeBytes <= 0) {
    return { isValid: false, error: 'Selected file appears to be empty.' };
  }
  if (fileSizeBytes > MAX_RESUME_BYTES) {
    return { isValid: false, error: 'Resume file must be 5 MB or smaller.' };
  }
  return { isValid: true };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateNewsletterEmail(email: string): {
  isValid: boolean;
  error?: string;
} {
  const trimmed = email.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!trimmed) {
    return { isValid: false, error: 'Please enter an email address.' };
  }
  if (!emailPattern.test(trimmed)) {
    return { isValid: false, error: 'Please enter a valid email address.' };
  }
  return { isValid: true };
}

export type PortfolioStage = 'auth' | 'welcome' | 'portfolio';
export type ScrollDirection = 'down' | 'up';
export type RevealPose = 'visible' | 'hidden-down' | 'hidden-up';

export function getScrollDirection(
  prevY: number,
  nextY: number,
  current: ScrollDirection
): ScrollDirection {
  if (nextY > prevY + 1) return 'down';
  if (nextY < prevY - 1) return 'up';
  return current;
}

export function resolveRevealPose(
  isIntersecting: boolean,
  topRelativeToViewport: number
): RevealPose {
  if (isIntersecting) return 'visible';
  return topRelativeToViewport < 0 ? 'hidden-up' : 'hidden-down';
}

export function isValidCoordinatePair(lat: number, lng: number): boolean {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

export function formatLocationOrigin(
  city?: string | null,
  region?: string | null,
  country?: string | null,
  fallbackAddress?: string | null
): string {
  const parts = [city, region, country]
    .map((p) => (p ?? '').trim())
    .filter(Boolean);
  if (parts.length > 0) {
    return parts.join(', ');
  }
  return (fallbackAddress ?? '').trim() || 'Location recorded';
}

export function isValidDateOfBirth(dob: string): {
  isValid: boolean;
  error?: string;
} {
  const trimmed = dob.trim();
  if (!trimmed) {
    return { isValid: true };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return { isValid: false, error: 'Please use YYYY-MM-DD date format.' };
  }
  const parsed = new Date(`${trimmed}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return { isValid: false, error: 'Please enter a valid calendar date.' };
  }
  const [y, m, d] = trimmed.split('-').map(Number);
  if (
    parsed.getUTCFullYear() !== y ||
    parsed.getUTCMonth() + 1 !== m ||
    parsed.getUTCDate() !== d
  ) {
    return { isValid: false, error: 'Please enter a valid calendar date.' };
  }
  const now = new Date();
  if (y < 1900 || parsed > now) {
    return { isValid: false, error: 'Date of birth cannot be before 1900 or in the future.' };
  }
  return { isValid: true };
}

export type AvatarPresetKey = 'cosmic' | 'initials' | 'orbit' | 'crest' | 'horizon' | 'oauth';
export type AvatarBgKey = 'cobalt' | 'emerald' | 'indigo' | 'amber' | 'rose' | 'slate';
export type AvatarIconKey = 'sparkles' | 'compass' | 'terminal' | 'book' | 'crown' | 'headphones';

export interface AvatarConfig {
  preset: AvatarPresetKey;
  bg: AvatarBgKey;
  icon: AvatarIconKey;
}

export const AVATAR_PRESET_OPTIONS: { id: AvatarPresetKey; label: string }[] = [
  { id: 'cosmic', label: 'Aurora Halo' },
  { id: 'initials', label: 'Monogram' },
  { id: 'orbit', label: 'Orbit Ring' },
  { id: 'crest', label: 'Prism Crest' },
  { id: 'horizon', label: 'Horizon Peak' },
  { id: 'oauth', label: 'Account Photo' },
];

export const AVATAR_BG_OPTIONS: {
  id: AvatarBgKey;
  label: string;
  gradient: string;
  ring: string;
}[] = [
  {
    id: 'cobalt',
    label: 'Cobalt Sky',
    gradient: 'from-blue-600 via-sky-500 to-cyan-400',
    ring: 'ring-sky-400/50',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    gradient: 'from-emerald-600 via-teal-500 to-cyan-400',
    ring: 'ring-emerald-400/50',
  },
  {
    id: 'indigo',
    label: 'Deep Indigo',
    gradient: 'from-indigo-600 via-blue-600 to-sky-400',
    ring: 'ring-indigo-400/50',
  },
  {
    id: 'amber',
    label: 'Amber Solar',
    gradient: 'from-amber-500 via-orange-500 to-yellow-400',
    ring: 'ring-amber-400/50',
  },
  {
    id: 'rose',
    label: 'Crimson',
    gradient: 'from-rose-600 via-pink-500 to-orange-400',
    ring: 'ring-rose-400/50',
  },
  {
    id: 'slate',
    label: 'Obsidian',
    gradient: 'from-slate-800 via-slate-700 to-slate-500',
    ring: 'ring-slate-400/50',
  },
];

export const AVATAR_ICON_OPTIONS: { id: AvatarIconKey; label: string }[] = [
  { id: 'sparkles', label: 'Star' },
  { id: 'compass', label: 'Compass' },
  { id: 'terminal', label: 'Code' },
  { id: 'book', label: 'Scholar' },
  { id: 'crown', label: 'Crown' },
  { id: 'headphones', label: 'Audio' },
];

export function resolveAvatarConfig(input?: {
  avatarPreset?: string | null;
  avatarBg?: string | null;
  avatarIcon?: string | null;
}): AvatarConfig {
  const validPresets = new Set<AvatarPresetKey>(
    AVATAR_PRESET_OPTIONS.map((o) => o.id)
  );
  const validBgs = new Set<AvatarBgKey>(AVATAR_BG_OPTIONS.map((o) => o.id));
  const validIcons = new Set<AvatarIconKey>(AVATAR_ICON_OPTIONS.map((o) => o.id));

  const preset =
    input?.avatarPreset && validPresets.has(input.avatarPreset as AvatarPresetKey)
      ? (input.avatarPreset as AvatarPresetKey)
      : 'cosmic';
  const bg =
    input?.avatarBg && validBgs.has(input.avatarBg as AvatarBgKey)
      ? (input.avatarBg as AvatarBgKey)
      : 'cobalt';
  const icon =
    input?.avatarIcon && validIcons.has(input.avatarIcon as AvatarIconKey)
      ? (input.avatarIcon as AvatarIconKey)
      : 'sparkles';

  return { preset, bg, icon };
}

export function getInitialsFromName(firstName?: string | null, lastName?: string | null, fallback?: string | null): string {
  const f = (firstName ?? '').trim();
  const l = (lastName ?? '').trim();
  if (f && l) return `${f[0]}${l[0]}`.toUpperCase();
  if (f) return f.slice(0, 2).toUpperCase();
  const cleanFb = (fallback ?? '').trim();
  if (cleanFb) return cleanFb.slice(0, 2).toUpperCase();
  return 'AU';
}

export function sanitizeSharingConsent(value: unknown): boolean {
  return value === true;
}

export function computeParallaxOffset(
  elementCenterY: number,
  viewportHeight: number,
  speed = 0.25,
  maxShiftPx = 48
): number {
  if (!Number.isFinite(elementCenterY) || !Number.isFinite(viewportHeight) || viewportHeight <= 0) {
    return 0;
  }
  const viewportMid = viewportHeight / 2;
  const normalized = Math.max(-1.5, Math.min(1.5, (viewportMid - elementCenterY) / viewportHeight));
  const raw = normalized * speed * 90;
  const clamped = Math.max(-maxShiftPx, Math.min(maxShiftPx, raw));
  return Math.round(clamped * 100) / 100;
}

export function computeBackgroundVideoParallax(
  scrollY: number,
  maxScrollY: number,
  maxTranslatePx = 32
): number {
  if (!Number.isFinite(scrollY) || !Number.isFinite(maxScrollY) || maxScrollY <= 0) {
    return 0;
  }
  const ratio = Math.max(0, Math.min(1, scrollY / maxScrollY));
  const shift = (0.5 - ratio) * 2 * maxTranslatePx;
  return Math.round(shift * 100) / 100;
}

