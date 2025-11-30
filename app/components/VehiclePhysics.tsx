'use client';

import { useRef, useState } from 'react';
import { Group, Vector3 } from 'three';
import { useFrame } from '@react-three/fiber';
import { RigidBody, type RapierRigidBody } from '@react-three/rapier';
import { type Vehicle3D } from '../types/game3d';

type VehiclePhysicsProps = {
  vehicle: Vehicle3D;
  onDestroy: () => void;
};

export default function VehiclePhysics({ vehicle, onDestroy }: VehiclePhysicsProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const groupRef = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);

  const dimensions = {
    car: { width: 1.8, height: 1.2, length: 3.5 },
    truck: { width: 2.2, height: 2.5, length: 5 },
    bus: { width: 2.5, height: 3, length: 8 },
  };

  const dim = dimensions[vehicle.type];

  useFrame(() => {
    if (vehicle.destroyed && rigidBodyRef.current) {
      const elapsed = (Date.now() - (vehicle.destroyedAt || 0)) / 1000;

      if (elapsed < 0.5) {
        // 破壊直後に少し上に浮かせる
        const currentVel = rigidBodyRef.current.linvel();
        rigidBodyRef.current.setLinvel(
          { x: currentVel.x, y: 5, z: currentVel.z },
          true
        );
      }
    }
  });

  // 破壊後2秒経過したら非表示
  if (vehicle.destroyed && Date.now() - (vehicle.destroyedAt || 0) > 2000) {
    return null;
  }

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[vehicle.position.x, vehicle.position.y + dim.height / 2, vehicle.position.z]}
      rotation={[0, vehicle.rotation, 0]}
      type="dynamic"
      colliders="cuboid"
      mass={vehicle.type === 'car' ? 1 : vehicle.type === 'truck' ? 2 : 3}
      restitution={0.5}
      friction={0.8}
      userData={{ vehicleId: vehicle.id, isVehicle: true }}
    >
      <group ref={groupRef}>
        {/* 車体本体 */}
        <mesh
          castShadow
          receiveShadow
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <boxGeometry args={[dim.width, dim.height, dim.length]} />
          <meshStandardMaterial
            color={hovered && !vehicle.destroyed ? '#ffffff' : vehicle.color}
            metalness={0.6}
            roughness={0.4}
            transparent={vehicle.destroyed}
            opacity={vehicle.destroyed ? 0.3 : 1}
          />
        </mesh>

        {/* キャビン（運転席部分） */}
        {vehicle.type === 'car' && (
          <mesh position={[0, dim.height / 2, 0]} castShadow>
            <boxGeometry args={[dim.width - 0.2, dim.height * 0.6, dim.length * 0.5]} />
            <meshStandardMaterial
              color={hovered && !vehicle.destroyed ? '#ffffff' : vehicle.color}
              metalness={0.7}
              roughness={0.3}
              transparent={vehicle.destroyed}
              opacity={vehicle.destroyed ? 0.3 : 1}
            />
          </mesh>
        )}

        {vehicle.type === 'bus' && (
          <mesh position={[0, dim.height / 2, 0]} castShadow>
            <boxGeometry args={[dim.width - 0.2, dim.height * 0.4, dim.length * 0.8]} />
            <meshStandardMaterial
              color={hovered && !vehicle.destroyed ? '#ffffff' : vehicle.color}
              metalness={0.7}
              roughness={0.3}
              transparent={vehicle.destroyed}
              opacity={vehicle.destroyed ? 0.3 : 1}
            />
          </mesh>
        )}

        {/* 窓 */}
        {!vehicle.destroyed && (
          <>
            <mesh position={[dim.width / 2 - 0.05, dim.height / 3, dim.length / 4]}>
              <boxGeometry args={[0.1, dim.height / 3, dim.length / 3]} />
              <meshStandardMaterial color="#87CEEB" transparent opacity={0.6} />
            </mesh>
            <mesh position={[-dim.width / 2 + 0.05, dim.height / 3, dim.length / 4]}>
              <boxGeometry args={[0.1, dim.height / 3, dim.length / 3]} />
              <meshStandardMaterial color="#87CEEB" transparent opacity={0.6} />
            </mesh>
          </>
        )}

        {/* タイヤ */}
        {!vehicle.destroyed && (
          <>
            {/* 前輪 */}
            <mesh position={[dim.width / 2 + 0.15, -dim.height / 2 + 0.3, dim.length / 3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
            <mesh position={[-dim.width / 2 - 0.15, -dim.height / 2 + 0.3, dim.length / 3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>

            {/* 後輪 */}
            <mesh position={[dim.width / 2 + 0.15, -dim.height / 2 + 0.3, -dim.length / 3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
            <mesh position={[-dim.width / 2 - 0.15, -dim.height / 2 + 0.3, -dim.length / 3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
              <meshStandardMaterial color="#1a1a1a" />
            </mesh>
          </>
        )}

        {/* ヘッドライト */}
        {!vehicle.destroyed && (
          <>
            <mesh position={[dim.width / 4, -dim.height / 4, dim.length / 2 + 0.05]}>
              <boxGeometry args={[0.2, 0.2, 0.1]} />
              <meshStandardMaterial color="#FFFF00" emissive="#FFFF00" emissiveIntensity={0.5} />
            </mesh>
            <mesh position={[-dim.width / 4, -dim.height / 4, dim.length / 2 + 0.05]}>
              <boxGeometry args={[0.2, 0.2, 0.1]} />
              <meshStandardMaterial color="#FFFF00" emissive="#FFFF00" emissiveIntensity={0.5} />
            </mesh>
          </>
        )}

        {/* 破壊エフェクト */}
        {vehicle.destroyed && (
          <mesh>
            <sphereGeometry args={[dim.length / 1.5, 16, 16]} />
            <meshStandardMaterial
              color="#FF0000"
              transparent
              opacity={0.4}
              emissive="#FF0000"
              emissiveIntensity={1.5}
            />
          </mesh>
        )}
      </group>
    </RigidBody>
  );
}

// 力を加えるヘルパー関数をエクスポート
export function applyImpulseToVehicle(
  rigidBodyRef: React.RefObject<RapierRigidBody>,
  direction: Vector3,
  force: number
) {
  if (rigidBodyRef.current) {
    const impulse = direction.multiplyScalar(force);
    rigidBodyRef.current.applyImpulse(
      { x: impulse.x, y: impulse.y, z: impulse.z },
      true
    );
  }
}
