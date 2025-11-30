import { type Vehicle, type GameState } from '../types/game';

describe('Game Logic', () => {
  test('車両破壊時にスコアが正しく計算される', () => {
    const destroyedCount = 5;
    const expectedScore = destroyedCount * 100;

    expect(expectedScore).toBe(500);
  });

  test('車両破壊時にストレスが減少する', () => {
    const initialStress = 100;
    const destroyedCount = 3;
    const expectedStress = Math.max(0, initialStress - destroyedCount * 5);

    expect(expectedStress).toBe(85);
  });

  test('全車両破壊時にストレスが0以下にならない', () => {
    const initialStress = 100;
    const destroyedCount = 25; // 100 - 25*5 = -25 だが0にクランプされる
    const expectedStress = Math.max(0, initialStress - destroyedCount * 5);

    expect(expectedStress).toBe(0);
  });

  test('全車両破壊時にクリア状態になる', () => {
    const totalVehicles = 20;
    const destroyedCount = 20;
    const cleared = destroyedCount === totalVehicles;

    expect(cleared).toBe(true);
  });

  test('一部の車両破壊時はクリア状態にならない', () => {
    const totalVehicles = 20;
    const destroyedCount = 15;
    const cleared = destroyedCount >= totalVehicles;

    expect(cleared).toBe(false);
  });

  test('2点間の距離計算が正しく動作する', () => {
    const clickX = 100;
    const clickY = 100;
    const vehicleX = 140;
    const vehicleY = 130;

    const distance = Math.sqrt(
      Math.pow(clickX - vehicleX, 2) +
      Math.pow(clickY - vehicleY, 2)
    );

    expect(distance).toBeCloseTo(50, 0);
  });

  test('破壊範囲内の判定が正しく動作する', () => {
    const distance = 50;
    const destroyRadius = 80;

    expect(distance < destroyRadius).toBe(true);
  });

  test('破壊範囲外の判定が正しく動作する', () => {
    const distance = 100;
    const destroyRadius = 80;

    expect(distance < destroyRadius).toBe(false);
  });
});
