import { isWithinCone, impulseForDistance } from '../app/utils/directionalImpact';

describe('directionalImpact helpers', () => {
  test('isWithinCone returns true for point in front within angle and distance', () => {
    const origin = { x: 0, y: 0, z: 0 };
    const dir = { x: 0, y: 0, z: -1 };
    const point = { x: 0, y: 0, z: -10 };
    const maxAngle = Math.PI / 6; // 30deg
    const maxDistance = 40;
    expect(isWithinCone(origin, dir, point, maxAngle, maxDistance)).toBe(true);
  });

  test('isWithinCone returns false for point behind origin', () => {
    const origin = { x: 0, y: 0, z: 0 };
    const dir = { x: 0, y: 0, z: -1 };
    const point = { x: 0, y: 0, z: 10 };
    const maxAngle = Math.PI / 6;
    const maxDistance = 40;
    expect(isWithinCone(origin, dir, point, maxAngle, maxDistance)).toBe(false);
  });

  test('isWithinCone respects angle limit', () => {
    const origin = { x: 0, y: 0, z: 0 };
    const dir = { x: 0, y: 0, z: -1 };
    // 45 degrees to the side at distance 10
    const point = { x: 10, y: 0, z: -10 };
    const maxAngle = Math.PI / 6; // 30deg cone, should exclude 45deg
    const maxDistance = 40;
    expect(isWithinCone(origin, dir, point, maxAngle, maxDistance)).toBe(false);
  });

  test('impulseForDistance decays linearly and clamps', () => {
    const base = 100;
    const maxDist = 50;
    expect(impulseForDistance(base, 0, maxDist)).toBeCloseTo(100);
    expect(impulseForDistance(base, 25, maxDist)).toBeCloseTo(50);
    expect(impulseForDistance(base, 50, maxDist)).toBeCloseTo(0);
    expect(impulseForDistance(base, 100, maxDist)).toBeCloseTo(0);
    expect(impulseForDistance(base, -10, maxDist)).toBeCloseTo(100);
  });
});

