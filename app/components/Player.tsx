'use client';

import { useRef } from 'react';
import { Mesh } from 'three';
import { useFrame } from '@react-three/fiber';
import { type Position3D } from '../types/game3d';

type PlayerProps = {
  position: Position3D;
};

export default function Player({ position }: PlayerProps) {
  const playerRef = useRef<Mesh>(null);

  useFrame((state) => {
    if (playerRef.current) {
      // プレイヤーがゆっくり上下に動くアニメーション
      playerRef.current.position.y = position.y + Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
  });

  return (
    <group position={[position.x, position.y, position.z]}>
      {/* 体 */}
      <mesh ref={playerRef} castShadow>
        <capsuleGeometry args={[0.3, 1, 16, 16]} />
        <meshStandardMaterial color="#00FF00" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* 頭 */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial color="#00FF00" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* 目 */}
      <mesh position={[0.15, 1.3, 0.35]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[-0.15, 1.3, 0.35]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#FFFFFF" />
      </mesh>

      {/* 瞳 */}
      <mesh position={[0.15, 1.3, 0.42]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>
      <mesh position={[-0.15, 1.3, 0.42]}>
        <sphereGeometry args={[0.04, 8, 8]} />
        <meshStandardMaterial color="#000000" />
      </mesh>

      {/* 腕 */}
      <mesh position={[0.5, 0.3, 0]} rotation={[0, 0, Math.PI / 6]} castShadow>
        <capsuleGeometry args={[0.15, 0.8, 8, 8]} />
        <meshStandardMaterial color="#00FF00" metalness={0.3} roughness={0.7} />
      </mesh>
      <mesh position={[-0.5, 0.3, 0]} rotation={[0, 0, -Math.PI / 6]} castShadow>
        <capsuleGeometry args={[0.15, 0.8, 8, 8]} />
        <meshStandardMaterial color="#00FF00" metalness={0.3} roughness={0.7} />
      </mesh>

      {/* 足 */}
      <mesh position={[0.2, -0.8, 0]} castShadow>
        <capsuleGeometry args={[0.15, 0.6, 8, 8]} />
        <meshStandardMaterial color="#00FF00" metalness={0.3} roughness={0.7} />
      </mesh>
      <mesh position={[-0.2, -0.8, 0]} castShadow>
        <capsuleGeometry args={[0.15, 0.6, 8, 8]} />
        <meshStandardMaterial color="#00FF00" metalness={0.3} roughness={0.7} />
      </mesh>
    </group>
  );
}
