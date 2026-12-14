import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CYLINDER_CAROUSEL_CARDS,
  computeCylinderArcLayout,
  findFrontCardIndex,
  getCardAngleRad,
  getTargetRotationForCard,
  shortestAngleDelta,
  stepCylinderRotation,
} from './cylinderCarousel';

test('computeCylinderArcLayout yields valid proportional curved card arc dimensions', () => {
  const layout = computeCylinderArcLayout(3.25, CYLINDER_CAROUSEL_CARDS.length, 2.55, 0.78);
  assert.equal(layout.count, 6);
  assert.ok(layout.arcSpanRad > 0.75 && layout.arcSpanRad < 0.9);
  assert.ok(layout.arcLength > layout.chordWidth);
  assert.equal(layout.cardHeight, 2.55);
});

test('findFrontCardIndex and getTargetRotationForCard align seamlessly across full turns', () => {
  const count = 6;
  assert.equal(findFrontCardIndex(0, count), 0);
  const targetForCard2 = getTargetRotationForCard(0, 2, count);
  assert.equal(findFrontCardIndex(targetForCard2, count), 2);

  // Moving from card 5 back to card 0 chooses shortest positive arc across 2*PI wrap
  const fromCard5 = -getCardAngleRad(5, count);
  const targetBackTo0 = getTargetRotationForCard(fromCard5, 0, count);
  const delta = shortestAngleDelta(fromCard5, targetBackTo0);
  assert.ok(Math.abs(delta) <= Math.PI / 2 + 0.01);
  assert.equal(findFrontCardIndex(targetBackTo0, count), 0);
});

test('stepCylinderRotation converges monotonically toward target without overshoot', () => {
  let rot = 0;
  let vel = 0.25;
  const target = -getCardAngleRad(1, 6);

  for (let i = 0; i < 40; i++) {
    const step = stepCylinderRotation(rot, target, vel, 0.032, false);
    rot = step.rotationRad;
    vel = step.velocityRad;
  }

  assert.ok(Math.abs(rot - target) < 0.02);
  assert.equal(findFrontCardIndex(rot, 6), 1);
});
