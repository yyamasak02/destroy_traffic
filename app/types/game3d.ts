import { Vector3 } from 'three';

export type Position3D = {
  x: number;
  y: number;
  z: number;
};

export type Vehicle3D = {
  id: string;
  position: Position3D;
  rotation: number;
  type: 'car' | 'truck' | 'bus';
  destroyed: boolean;
  destroyedAt?: number;
  color: string;
};

export type Player3D = {
  position: Position3D;
  stress: number;
};

export type GameState3D = {
  player: Player3D;
  vehicles: Vehicle3D[];
  score: number;
  cleared: boolean;
  totalVehicles: number;
};
