import assert from 'node:assert/strict';
import test from 'node:test';
import {
  getClipPathPhaseSpec,
  shouldInterruptClipReveal,
} from './clipPathReveal';

test('getClipPathPhaseSpec centers thin horizontal mask at 50vh even for tall multi-section pages and clears on settle', () => {
  const vh = 900;
  const pageH = 8200;

  const line = getClipPathPhaseSpec('line', false, vh, pageH);
  const widen = getClipPathPhaseSpec('widen', false, vh, pageH);
  const open = getClipPathPhaseSpec('open', false, vh, pageH);
  const settled = getClipPathPhaseSpec('settled', false, vh, pageH);

  // line centers around y=448..452px (8200 - 7748 = 452)
  assert.equal(line.clipPath, 'inset(448px 22% 7748px 22% round 999px)');
  assert.equal(line.slitOpacity, 1);

  assert.equal(widen.clipPath, 'inset(448px 0% 7748px 0% round 2px)');
  assert.equal(widen.slitScaleX, 1);

  // open spans full viewport (0px .. 900px => bottom inset 8200 - 900 = 7300px)
  assert.equal(open.clipPath, 'inset(0px 0% 7300px 0% round 0px)');
  assert.equal(open.slitOpacity, 0);

  assert.equal(settled.clipPath, 'none');
});

test('getClipPathPhaseSpec clears clip-path immediately when reduced motion is enabled', () => {
  const reduced = getClipPathPhaseSpec('line', true, 900, 5000);
  assert.equal(reduced.clipPath, 'none');
  assert.equal(reduced.slitOpacity, 0);
});

test('shouldInterruptClipReveal interrupts only on real scroll offset or reduced motion', () => {
  assert.equal(shouldInterruptClipReveal(0, false), false);
  assert.equal(shouldInterruptClipReveal(12, false), false);
  assert.equal(shouldInterruptClipReveal(24, false), true);
  assert.equal(shouldInterruptClipReveal(0, true), true);
});
