'use client';

import { useEffect, useRef, useState } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import { Vector3, Vector2, Raycaster } from 'three';
import { type GameState3D, type Vehicle3D } from '../types/game3d';
import VehiclePhysics from './VehiclePhysics';
import Player from './Player';
import Road from './Road';
import Buildings from './Buildings';
import ExplosionEffect from './ExplosionEffect';

type TrafficSceneProps = {
  gameState: GameState3D;
  setGameState: React.Dispatch<React.SetStateAction<GameState3D>>;
  onVehicleDestroy: (vehicleId: string) => void;
};

type Explosion = {
  id: string;
  position: Vector3;
  createdAt: number;
};

export default function TrafficScenePhysics({ gameState, setGameState, onVehicleDestroy }: TrafficSceneProps) {
  const initialized = useRef(false);
  const { camera, gl, scene } = useThree();
  const { world } = useRapier();
  const raycaster = useRef(new Raycaster());
  const [explosions, setExplosions] = useState<Explosion[]>([]);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const vehicles: Vehicle3D[] = [];
    const lanes = 4;
    const vehiclesPerLane = 5;
    let id = 0;

    const colors = {
      car: ['#FF5733', '#3357FF', '#33FF57', '#F3FF33', '#FF33F3', '#33FFF3'],
      truck: ['#8B4513', '#A0522D', '#696969', '#2F4F4F'],
      bus: ['#FFD700', '#FFA500', '#FF8C00'],
    };

    for (let lane = 0; lane < lanes; lane++) {
      for (let i = 0; i < vehiclesPerLane; i++) {
        const types: Array<'car' | 'truck' | 'bus'> = ['car', 'truck', 'bus'];
        const type = types[Math.floor(Math.random() * types.length)];
        const colorOptions = colors[type];
        const color = colorOptions[Math.floor(Math.random() * colorOptions.length)];

        const x = (lane - lanes / 2 + 0.5) * 3.5;
        const z = -i * 6 - Math.random() * 2;

        vehicles.push({
          id: `vehicle-${id++}`,
          position: { x, y: 0, z },
          rotation: 0,
          type,
          destroyed: false,
          color,
        });
      }
    }

    setGameState(prev => ({
      ...prev,
      vehicles,
      totalVehicles: vehicles.length,
    }));
  }, [setGameState]);

  // クリーンアップ古い爆発エフェクト
  useFrame(() => {
    const now = Date.now();
    setExplosions(prev => prev.filter(exp => now - exp.createdAt < 1000));
  });

  const handleCanvasClick = (event: MouseEvent) => {
    // マウス座標を正規化デバイス座標に変換
    const rect = gl.domElement.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    // レイキャストの設定
    const mousePos = new Vector2(x, y);
    raycaster.current.setFromCamera(mousePos, camera);

    // Three.jsのレイキャストを使用
    const intersects = raycaster.current.intersectObjects(scene.children, true);

    if (intersects.length > 0) {
      const hitPoint = intersects[0].point;

      // 爆発エフェクトを追加
      setExplosions(prev => [
        ...prev,
        {
          id: `explosion-${Date.now()}-${Math.random()}`,
          position: hitPoint,
          createdAt: Date.now(),
        },
      ]);

      // 衝撃波の範囲内にある全ての車両を検出して破壊
      const impactRadius = 8;
      const impulseForce = 50;

      // 全ての剛体を取得して影響を与える
      world.forEachRigidBody((body) => {
        const bodyPos = body.translation();
        const distance = Math.sqrt(
          Math.pow(bodyPos.x - hitPoint.x, 2) +
          Math.pow(bodyPos.y - hitPoint.y, 2) +
          Math.pow(bodyPos.z - hitPoint.z, 2)
        );

        if (distance < impactRadius) {
          // 車両かどうかを確認
          const userData = (body as any).userData;
          if (userData && userData.isVehicle) {
            // 方向ベクトルを計算
            const direction = new Vector3(
              bodyPos.x - hitPoint.x,
              bodyPos.y - hitPoint.y + 2, // 少し上に持ち上げる
              bodyPos.z - hitPoint.z
            ).normalize();

            // 距離に応じて力を減衰
            const forceMagnitude = impulseForce * (1 - distance / impactRadius);

            // 力を適用
            body.applyImpulse(
              {
                x: direction.x * forceMagnitude,
                y: direction.y * forceMagnitude,
                z: direction.z * forceMagnitude,
              },
              true
            );

            // 回転も加える
            body.applyTorqueImpulse(
              {
                x: (Math.random() - 0.5) * 10,
                y: (Math.random() - 0.5) * 10,
                z: (Math.random() - 0.5) * 10,
              },
              true
            );

            // 車両を破壊状態にする
            if (userData.vehicleId) {
              onVehicleDestroy(userData.vehicleId);
            }
          }
        }
      });
    }
  };

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('click', handleCanvasClick);

    return () => {
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, [gl, camera, world, onVehicleDestroy]);

  return (
    <group>
      <Road />
      <Buildings />

      {gameState.vehicles.map(vehicle => (
        <VehiclePhysics
          key={vehicle.id}
          vehicle={vehicle}
          onDestroy={() => onVehicleDestroy(vehicle.id)}
        />
      ))}

      {explosions.map(explosion => (
        <ExplosionEffect
          key={explosion.id}
          position={explosion.position}
        />
      ))}

      <Player position={gameState.player.position} />
    </group>
  );
}
