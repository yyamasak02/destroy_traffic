'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { useRapier, RapierRigidBody, useAfterPhysicsStep } from '@react-three/rapier';
import { Vector3, Vector2, Raycaster } from 'three';
import { type GameState3D, type Vehicle3D } from '../types/game3d';
import VehiclePhysics from './VehiclePhysics';
import Road from './Road';
import Obstacles from './Obstacles';
import ExplosionEffect from './ExplosionEffect';

interface CustomRigidBodyUserData {
  isGround?: boolean;
  isVehicle?: boolean;
  vehicleId?: string;
  isObstacle?: boolean;
  objectId?: string;
}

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
  const pendingShockwave = useRef<null | { point: Vector3; dir: Vector3 }>(null);
  const dampingBoost = useRef<WeakMap<RapierRigidBody, { until: number; origLin: number; origAng: number }>>(new WeakMap());

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const vehicles: Vehicle3D[] = [];
    const lanes = 4;
    const vehiclesPerLane = 5;
    const spacing = 12; // バスの全長(8)より十分広い間隔で初期衝突を防ぐ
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
        const z = -i * spacing - Math.random() * 1.5;

        vehicles.push({
          id: `vehicle-${id++}`,
          position: { x, y: 0.5, z },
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

  const handleCanvasClick = useCallback((event: MouseEvent) => {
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
      const hitPoint = intersects[0].point.clone();
      const dir = raycaster.current.ray.direction.clone().normalize();

      // 爆発エフェクトを追加
      setExplosions(prev => [
        ...prev,
        {
          id: `explosion-${Date.now()}-${Math.random()}`,
          position: hitPoint,
          createdAt: Date.now(),
        },
      ]);

      // 物理操作は物理ステップ内で実行（安全）
      pendingShockwave.current = { point: hitPoint, dir };
    }
  }, [gl, camera, world, setExplosions, onVehicleDestroy, scene, raycaster]);

  // 衝撃波を物理ステップ後に適用してエイリアシング問題を回避
  useAfterPhysicsStep(() => {
    const sw = pendingShockwave.current;
    if (!sw) return;
    pendingShockwave.current = null;

    const { point: hitPoint, dir } = sw;
    const coneAngle = Math.PI * 0.416; // ~75deg
    const maxDistance = 75;
    const baseImpulse = 200;

    const targets: Array<{
      body: RapierRigidBody;
      impulse: { x: number; y: number; z: number };
      torque: { x: number; y: number; z: number };
      origLin: number;
      origAng: number;
    }> = [];

    world.forEachRigidBody((body) => {
      const bodyPos = body.translation();
      const toBody = new Vector3(
        bodyPos.x - hitPoint.x,
        bodyPos.y - hitPoint.y,
        bodyPos.z - hitPoint.z,
      );
      const distance = toBody.length();
      const userData = body.userData as CustomRigidBodyUserData;
      if (userData && userData.isGround) return;
      if (toBody.dot(dir) <= 0) return;

      const angle = toBody.clone().normalize().dot(dir);
      const withinAngle = Math.acos(Math.min(1, Math.max(-1, angle))) <= coneAngle;
      const withinDistance = distance <= maxDistance;
      if (!(withinAngle && withinDistance)) return;

      const direction = toBody.clone().normalize().add(new Vector3(0, 1.2, 0)).normalize();
      const falloff = 1 - distance / maxDistance;
      const forceMagnitude = baseImpulse * Math.max(0, falloff * 0.85 + 0.15);
      const clamped = Math.max(0, Math.min(forceMagnitude, 180));

      const torqueScale = userData?.isObstacle ? 16 : 30;
      const impulse = { x: direction.x * clamped, y: direction.y * clamped, z: direction.z * clamped };
      const torque = {
        x: (Math.random() - 0.5) * torqueScale,
        y: (Math.random() - 0.5) * torqueScale,
        z: (Math.random() - 0.5) * torqueScale,
      };
      const origLin = userData?.isVehicle ? 0.6 : userData?.isObstacle ? 0.15 : 1.0;
      const origAng = userData?.isVehicle ? 0.6 : userData?.isObstacle ? 0.15 : 1.0;
      targets.push({ body, impulse, torque, origLin, origAng });

      if (userData && userData.isVehicle && userData.vehicleId) {
        onVehicleDestroy(userData.vehicleId);
      }
    });

    // Apply after collection to avoid mutating world during iteration
    const now = performance.now() / 1000;
    for (const t of targets) {
      try {
        t.body.applyImpulse(t.impulse, true);
        t.body.applyTorqueImpulse(t.torque, true);
        t.body.setLinearDamping?.(0.05);
        t.body.setAngularDamping?.(0.05);
        dampingBoost.current.set(t.body, { until: now + 2.0, origLin: t.origLin, origAng: t.origAng });
      } catch {}
    }
  });

  // 一時的なダンピングの維持・復元を物理ステップ内で実行
  useAfterPhysicsStep(() => {
    const now = performance.now() / 1000;
    const restore: Array<{ body: RapierRigidBody; lin: number; ang: number }> = [];
    const keepLow: RapierRigidBody[] = [];
    world.forEachRigidBody((body) => {
      const entry = dampingBoost.current.get(body);
      if (!entry) return;
      if (now >= entry.until) {
        dampingBoost.current.delete(body);
        restore.push({ body, lin: entry.origLin, ang: entry.origAng });
      } else {
        keepLow.push(body);
      }
    });
    for (const b of keepLow) {
      try {
        b.setLinearDamping?.(0.05);
        b.setAngularDamping?.(0.05);
      } catch {}
    }
    for (const r of restore) {
      try {
        r.body.setLinearDamping?.(r.lin);
        r.body.setAngularDamping?.(r.ang);
      } catch {}
    }
  });

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('click', handleCanvasClick);

    return () => {
      canvas.removeEventListener('click', handleCanvasClick);
    };
  }, [gl, handleCanvasClick]);

  return (
    <group>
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

      <Road />
      {/* 物理オブジェクト化した障害物 */}
      <Obstacles />
    </group>
  );
}
