export type Position = {
  x: number;
  y: number;
};

export type Vehicle = {
  id: string;
  position: Position;
  type: 'car' | 'truck' | 'bus';
  destroyed: boolean;
  destroyedAt?: number;
};

export type Player = {
  position: Position;
  stress: number;
};

export type GameState = {
  player: Player;
  vehicles: Vehicle[];
  score: number;
  cleared: boolean;
  totalVehicles: number;
};
