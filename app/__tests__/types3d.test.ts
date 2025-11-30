import { type GameState3D, type Vehicle3D, type Player3D, type Position3D } from '../types/game3d';

describe('Game3D Types', () => {
  test('Position3D型が正しく定義されている', () => {
    const position: Position3D = { x: 100, y: 50, z: 200 };
    expect(position.x).toBe(100);
    expect(position.y).toBe(50);
    expect(position.z).toBe(200);
  });

  test('Vehicle3D型が正しく定義されている', () => {
    const vehicle: Vehicle3D = {
      id: 'test-1',
      position: { x: 50, y: 0, z: 50 },
      rotation: 0,
      type: 'car',
      destroyed: false,
      color: '#FF0000',
    };

    expect(vehicle.id).toBe('test-1');
    expect(vehicle.type).toBe('car');
    expect(vehicle.destroyed).toBe(false);
    expect(vehicle.color).toBe('#FF0000');
    expect(vehicle.rotation).toBe(0);
  });

  test('Vehicle3D型のtype属性が正しい値を持つ', () => {
    const car: Vehicle3D['type'] = 'car';
    const truck: Vehicle3D['type'] = 'truck';
    const bus: Vehicle3D['type'] = 'bus';

    expect(['car', 'truck', 'bus']).toContain(car);
    expect(['car', 'truck', 'bus']).toContain(truck);
    expect(['car', 'truck', 'bus']).toContain(bus);
  });

  test('Player3D型が正しく定義されている', () => {
    const player: Player3D = {
      position: { x: 0, y: 1, z: 15 },
      stress: 100,
    };

    expect(player.position.x).toBe(0);
    expect(player.position.y).toBe(1);
    expect(player.position.z).toBe(15);
    expect(player.stress).toBe(100);
  });

  test('GameState3D型が正しく定義されている', () => {
    const gameState: GameState3D = {
      player: { position: { x: 0, y: 1, z: 15 }, stress: 100 },
      vehicles: [],
      score: 0,
      cleared: false,
      totalVehicles: 20,
    };

    expect(gameState.player.stress).toBe(100);
    expect(gameState.vehicles).toHaveLength(0);
    expect(gameState.score).toBe(0);
    expect(gameState.cleared).toBe(false);
    expect(gameState.totalVehicles).toBe(20);
  });

  test('破壊された車両の状態が正しく管理される', () => {
    const vehicle: Vehicle3D = {
      id: 'test-1',
      position: { x: 0, y: 0, z: 0 },
      rotation: 0,
      type: 'car',
      destroyed: true,
      destroyedAt: Date.now(),
      color: '#FF0000',
    };

    expect(vehicle.destroyed).toBe(true);
    expect(vehicle.destroyedAt).toBeDefined();
    expect(typeof vehicle.destroyedAt).toBe('number');
  });

  test('3D座標の計算が正しく動作する', () => {
    const pos1: Position3D = { x: 0, y: 0, z: 0 };
    const pos2: Position3D = { x: 3, y: 4, z: 0 };

    const distance = Math.sqrt(
      Math.pow(pos2.x - pos1.x, 2) +
      Math.pow(pos2.y - pos1.y, 2) +
      Math.pow(pos2.z - pos1.z, 2)
    );

    expect(distance).toBe(5);
  });
});
