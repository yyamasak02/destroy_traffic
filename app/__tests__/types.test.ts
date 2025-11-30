import { type GameState, type Vehicle, type Player, type Position } from '../types/game';

describe('Game Types', () => {
  test('Position型が正しく定義されている', () => {
    const position: Position = { x: 100, y: 200 };
    expect(position.x).toBe(100);
    expect(position.y).toBe(200);
  });

  test('Vehicle型が正しく定義されている', () => {
    const vehicle: Vehicle = {
      id: 'test-1',
      position: { x: 50, y: 50 },
      type: 'car',
      destroyed: false,
    };

    expect(vehicle.id).toBe('test-1');
    expect(vehicle.type).toBe('car');
    expect(vehicle.destroyed).toBe(false);
  });

  test('Vehicle型のtype属性が正しい値を持つ', () => {
    const car: Vehicle['type'] = 'car';
    const truck: Vehicle['type'] = 'truck';
    const bus: Vehicle['type'] = 'bus';

    expect(['car', 'truck', 'bus']).toContain(car);
    expect(['car', 'truck', 'bus']).toContain(truck);
    expect(['car', 'truck', 'bus']).toContain(bus);
  });

  test('Player型が正しく定義されている', () => {
    const player: Player = {
      position: { x: 400, y: 500 },
      stress: 100,
    };

    expect(player.position.x).toBe(400);
    expect(player.position.y).toBe(500);
    expect(player.stress).toBe(100);
  });

  test('GameState型が正しく定義されている', () => {
    const gameState: GameState = {
      player: { position: { x: 400, y: 500 }, stress: 100 },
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
});
