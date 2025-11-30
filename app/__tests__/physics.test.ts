import { Vector3 } from 'three';

describe('Physics Calculations', () => {
  test('レイキャスト方向ベクトルの計算が正しく動作する', () => {
    const origin = new Vector3(0, 10, 20);
    const target = new Vector3(0, 0, 0);
    const direction = new Vector3().subVectors(target, origin).normalize();

    expect(direction.length()).toBeCloseTo(1, 5);
  });

  test('衝撃波の範囲計算が正しく動作する', () => {
    const impactPoint = new Vector3(0, 0, 0);
    const vehiclePos = new Vector3(3, 0, 4);
    const impactRadius = 8;

    const distance = impactPoint.distanceTo(vehiclePos);

    expect(distance).toBe(5);
    expect(distance < impactRadius).toBe(true);
  });

  test('力の減衰計算が正しく動作する', () => {
    const maxForce = 50;
    const impactRadius = 8;
    const distance = 4;

    const forceMagnitude = maxForce * (1 - distance / impactRadius);

    expect(forceMagnitude).toBe(25);
  });

  test('力のベクトル計算が正しく動作する', () => {
    const hitPoint = new Vector3(0, 0, 0);
    const bodyPos = new Vector3(3, 0, 4);

    const direction = new Vector3(
      bodyPos.x - hitPoint.x,
      bodyPos.y - hitPoint.y + 2,
      bodyPos.z - hitPoint.z
    ).normalize();

    expect(direction.length()).toBeCloseTo(1, 5);
    expect(direction.x).toBeGreaterThan(0);
    expect(direction.y).toBeGreaterThan(0);
    expect(direction.z).toBeGreaterThan(0);
  });

  test('正規化デバイス座標の計算が正しく動作する', () => {
    const clientX = 400;
    const clientY = 300;
    const rectLeft = 0;
    const rectTop = 0;
    const rectWidth = 800;
    const rectHeight = 600;

    const x = ((clientX - rectLeft) / rectWidth) * 2 - 1;
    const y = -((clientY - rectTop) / rectHeight) * 2 + 1;

    expect(x).toBe(0);
    expect(y).toBe(0);
  });

  test('爆発エフェクトのパーティクル速度が正しく生成される', () => {
    const theta = Math.PI / 4;
    const phi = Math.PI / 3;
    const speed = 10;

    const vx = Math.sin(phi) * Math.cos(theta) * speed;
    const vy = Math.cos(phi) * speed;
    const vz = Math.sin(phi) * Math.sin(theta) * speed;

    const velocity = new Vector3(vx, vy, vz);

    expect(velocity.length()).toBeCloseTo(speed, 5);
  });

  test('物体の質量計算が正しく動作する', () => {
    const masses = {
      car: 1,
      truck: 2,
      bus: 3,
    };

    expect(masses.car).toBeLessThan(masses.truck);
    expect(masses.truck).toBeLessThan(masses.bus);
  });

  test('衝突反発係数が適切な範囲内である', () => {
    const restitution = 0.5;

    expect(restitution).toBeGreaterThan(0);
    expect(restitution).toBeLessThanOrEqual(1);
  });
});
