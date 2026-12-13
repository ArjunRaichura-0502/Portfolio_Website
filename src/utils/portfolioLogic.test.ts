import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterProjects,
  filterBlogPosts,
  toggleBookmarkId,
  validateContactForm,
  validateBlogComment,
  validateResumeFile,
  formatFileSize,
  getNextTheme,
  getScrollDirection,
  resolveRevealPose,
  validateNewsletterEmail,
  isValidCoordinatePair,
  formatLocationOrigin,
  isValidDateOfBirth,
  resolveAvatarConfig,
  getInitialsFromName,
  sanitizeSharingConsent,
  computeParallaxOffset,
  computeBackgroundVideoParallax,
  type ProjectItem,
  type BlogPost,
} from './portfolioLogic';

const sampleProjects: ProjectItem[] = [
  {
    id: 'p1',
    title: 'Data Cleaning Toolkit',
    category: 'Python & Data',
    year: '2026',
    summary: 'Pandas & NumPy pipeline',
    description: 'Full description',
    stack: ['Python', 'Pandas', 'NumPy'],
    highlights: ['Fast transforms'],
    imageAlt: 'Data pipeline',
    repoUrl: 'https://example.com',
    demoLabel: 'View Architecture',
  },
  {
    id: 'p2',
    title: 'Prompt Rubric Harness',
    category: 'Prompt Engineering',
    year: '2026',
    summary: 'Structured prompting framework',
    description: 'Full description',
    stack: ['Prompt Engineering', 'Python'],
    highlights: ['Consistent outputs'],
    imageAlt: 'Prompt evaluation',
    repoUrl: 'https://example.com',
    demoLabel: 'View Architecture',
  },
];

const samplePosts: BlogPost[] = [
  {
    id: 'b1',
    title: 'Vectorizing Messy Campus Data with Pandas and NumPy',
    topic: 'Data & Python',
    publishedAt: 'Nov 2026',
    readMinutes: 5,
    summary: 'Replacing slow Python loops with vectorized NumPy array indexing.',
    content: ['Detailed walkthrough of groupby and merge operations.'],
    keyTakeaways: ['Avoid iterrows for large datasets'],
  },
  {
    id: 'b2',
    title: 'Structuring Prompts for Reliable Technical Outputs',
    topic: 'AI & Prompting',
    publishedAt: 'Dec 2026',
    readMinutes: 4,
    summary: 'Designing constrained schemas and few-shot examples.',
    content: ['How constraints reduce ambiguity in LLM outputs.'],
    keyTakeaways: ['Define explicit output contracts'],
  },
];

test('getNextTheme toggles between light and dark', () => {
  assert.equal(getNextTheme('light'), 'dark');
  assert.equal(getNextTheme('dark'), 'light');
});

test('filterProjects filters by category and handles All', () => {
  assert.equal(filterProjects(sampleProjects, 'All').length, 2);
  assert.equal(filterProjects(sampleProjects, 'Python & Data').length, 1);
  assert.equal(filterProjects(sampleProjects, 'Python & Data')[0].id, 'p1');
  assert.equal(filterProjects(sampleProjects, 'Java & Systems').length, 0);
});

test('filterBlogPosts filters by topic and search query case-insensitively', () => {
  assert.equal(filterBlogPosts(samplePosts, 'All', '').length, 2);
  assert.equal(filterBlogPosts(samplePosts, 'Data & Python', '').length, 1);
  assert.equal(filterBlogPosts(samplePosts, 'All', 'schemas').length, 1);
  assert.equal(filterBlogPosts(samplePosts, 'All', 'NUMPY').length, 1);
  assert.equal(filterBlogPosts(samplePosts, 'AI & Prompting', 'numpy').length, 0);
});

test('toggleBookmarkId adds and removes IDs without duplicates', () => {
  const added = toggleBookmarkId([], 'b1');
  assert.deepEqual(added, ['b1']);
  const addedSecond = toggleBookmarkId(added, 'b2');
  assert.deepEqual(addedSecond, ['b1', 'b2']);
  const removed = toggleBookmarkId(addedSecond, 'b1');
  assert.deepEqual(removed, ['b2']);
});

test('validateContactForm rejects empty/invalid inputs and accepts valid data', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'not-an-email',
    subject: 'Hi',
    message: 'Short',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.subject);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Rohan Mehta',
    email: 'rohan@example.com',
    subject: 'Data Science Collaboration',
    message: 'Hi Arjun, I would love to discuss a student analytics project.',
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateBlogComment validates author and comment length', () => {
  assert.equal(validateBlogComment('A', 'Great post!').isValid, false);
  assert.equal(validateBlogComment('Priya', 'Hi').isValid, false);
  assert.equal(validateBlogComment('Priya', 'Helpful breakdown on NumPy!').isValid, true);
});

test('validateResumeFile accepts valid PDF/DOC/DOCX and rejects invalid files', () => {
  assert.equal(validateResumeFile('Arjun_Resume.pdf', 250000).isValid, true);
  assert.equal(validateResumeFile('Resume.docx', 512000).isValid, true);
  assert.equal(validateResumeFile('photo.png', 10000).isValid, false);
  assert.equal(validateResumeFile('empty.pdf', 0).isValid, false);
  assert.equal(validateResumeFile('huge.pdf', 6 * 1024 * 1024).isValid, false);
});

test('formatFileSize formats bytes, KB, and MB cleanly', () => {
  assert.equal(formatFileSize(512), '512 B');
  assert.equal(formatFileSize(2048), '2.0 KB');
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.00 MB');
});

test('getScrollDirection detects downward and upward scrolling with micro-jitter guard', () => {
  assert.equal(getScrollDirection(100, 150, 'up'), 'down');
  assert.equal(getScrollDirection(250, 190, 'down'), 'up');
  assert.equal(getScrollDirection(100, 100.5, 'up'), 'up');
});

test('resolveRevealPose returns visible when intersecting and directional hidden poses outside viewport', () => {
  assert.equal(resolveRevealPose(true, -50), 'visible');
  assert.equal(resolveRevealPose(true, 400), 'visible');
  assert.equal(resolveRevealPose(false, -120), 'hidden-up');
  assert.equal(resolveRevealPose(false, 820), 'hidden-down');
});

test('validateNewsletterEmail rejects blank/malformed emails and accepts valid emails', () => {
  assert.equal(validateNewsletterEmail('').isValid, false);
  assert.equal(validateNewsletterEmail('not-valid').isValid, false);
  assert.equal(validateNewsletterEmail('jane@shipcraft.example').isValid, true);
});

test('isValidCoordinatePair validates geographic lat/lng bounds', () => {
  assert.equal(isValidCoordinatePair(19.076, 72.8777), true);
  assert.equal(isValidCoordinatePair(95, 72.8777), false);
  assert.equal(isValidCoordinatePair(19.076, -185), false);
  assert.equal(isValidCoordinatePair(Number.NaN, 10), false);
});

test('formatLocationOrigin joins city, region, country or falls back cleanly', () => {
  assert.equal(
    formatLocationOrigin('Mumbai', 'Maharashtra', 'India', 'Fallback'),
    'Mumbai, Maharashtra, India'
  );
  assert.equal(formatLocationOrigin(null, 'California', 'USA', 'Fallback'), 'California, USA');
  assert.equal(formatLocationOrigin(null, null, null, 'Juhu, Mumbai'), 'Juhu, Mumbai');
  assert.equal(formatLocationOrigin(null, null, null, ''), 'Location recorded');
});

test('isValidDateOfBirth validates calendar bounds and rejects invalid/future dates', () => {
  assert.equal(isValidDateOfBirth('').isValid, true);
  assert.equal(isValidDateOfBirth('2005-06-30').isValid, true);
  assert.equal(isValidDateOfBirth('30-06-2005').isValid, false);
  assert.equal(isValidDateOfBirth('1895-01-01').isValid, false);
  assert.equal(isValidDateOfBirth('2099-01-01').isValid, false);
  assert.equal(isValidDateOfBirth('2021-02-30').isValid, false);
});

test('resolveAvatarConfig falls back safely for unknown preset/bg/icon values', () => {
  assert.deepEqual(
    resolveAvatarConfig({ avatarPreset: 'orbit', avatarBg: 'emerald', avatarIcon: 'terminal' }),
    { preset: 'orbit', bg: 'emerald', icon: 'terminal' }
  );
  assert.deepEqual(
    resolveAvatarConfig({ avatarPreset: 'invalid', avatarBg: null, avatarIcon: 'weird' }),
    { preset: 'cosmic', bg: 'cobalt', icon: 'sparkles' }
  );
});

test('getInitialsFromName computes clean monogram initials', () => {
  assert.equal(getInitialsFromName('Arjun', 'Raichura'), 'AR');
  assert.equal(getInitialsFromName('Priya', ''), 'PR');
  assert.equal(getInitialsFromName('', '', 'Guest'), 'GU');
  assert.equal(getInitialsFromName('', '', ''), 'AU');
});

test('sanitizeSharingConsent strictly requires boolean true', () => {
  assert.equal(sanitizeSharingConsent(true), true);
  assert.equal(sanitizeSharingConsent(false), false);
  assert.equal(sanitizeSharingConsent('true'), false);
  assert.equal(sanitizeSharingConsent(1), false);
  assert.equal(sanitizeSharingConsent(null), false);
});

test('computeParallaxOffset maps viewport position to clamped vertical translation', () => {
  assert.equal(computeParallaxOffset(450, 900, 0.4, 48), 0);
  assert.ok(computeParallaxOffset(0, 900, 0.4, 48) > 0);
  assert.ok(computeParallaxOffset(900, 900, 0.4, 48) < 0);
  assert.equal(computeParallaxOffset(-5000, 900, 2, 36), 36);
  assert.equal(computeParallaxOffset(5000, 900, 2, 36), -36);
});

test('computeBackgroundVideoParallax translates smoothly across document scroll ratio', () => {
  assert.equal(computeBackgroundVideoParallax(0, 2000, 30), 30);
  assert.equal(computeBackgroundVideoParallax(1000, 2000, 30), 0);
  assert.equal(computeBackgroundVideoParallax(2000, 2000, 30), -30);
  assert.equal(computeBackgroundVideoParallax(100, 0, 30), 0);
});

