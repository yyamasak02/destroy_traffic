'use client';

import { useRef, useState } from 'react';
import { Group } from 'three';
import { useFrame } from '@react-three/fiber';
import { type Vehicle3D } from '../types/game3d';

const VEHICLE_DIMENSIONS = {
  car: { width: 1.8, height: 1.5, length: 4.5 },
  truck: { width: 2.5, height: 3.0, length: 7.0 },
  bus: { width: 2.5, height: 3.2, length: 9.0 },
};

type VehicleProps = {
  vehicle: Vehicle3D;
  onDestroy: () => void;
};

export default function Vehicle({ vehicle, onDestroy }: VehicleProps) {
  const dim = VEHICLE_DIMENSIONS[vehicle.type];
  const groupRef = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const [shouldRender, setShouldRender] = useState(true); // New state to control rendering

  useFrame(() => {
    if (vehicle.destroyed && groupRef.current) {
      // 破壊アニメーション
      const elapsed = (Date.now() - (vehicle.destroyedAt || 0)) / 1000;
      if (elapsed < 1) {
        groupRef.current.rotation.x = elapsed * Math.PI * 2;
        groupRef.current.rotation.z = elapsed * Math.PI;
        groupRef.current.position.y = Math.sin(elapsed * Math.PI) * 2;
      } else {
        groupRef.current.scale.set(0.1, 0.1, 0.1);
      }

      // Check if 2 seconds have passed after destruction
      if (elapsed > 2 && shouldRender) {
        setShouldRender(false); // Stop rendering after 2 seconds
      }
    }
  });

  if (!shouldRender) { // Use the new state to control rendering
    return null;
  }

  return (
    <group
      ref={groupRef}
      position={[vehicle.position.x, vehicle.position.y + dim.height / 2, vehicle.position.z]}
      rotation={[0, vehicle.rotation, 0]}
    >
      {/* 車体本体 */}
      <mesh
        castShadow
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          if (!vehicle.destroyed) {
            onDestroy();
          }
        }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[dim.width, dim.height, dim.length]} />
        <meshStandardMaterial
          color={hovered && !vehicle.destroyed ? '#ffffff' : vehicle.color}
          metalness={0.6}
          roughness={0.4}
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
          <sphereGeometry args={[dim.length / 2, 16, 16]} />
          <meshStandardMaterial
            color="#FF0000"
            transparent
            opacity={0.3}
            emissive="#FF0000"
            emissiveIntensity={1}
          />
        </mesh>
      )}
    </group>
  );
}
