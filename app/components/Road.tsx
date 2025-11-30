'use client';

import { useRef } from 'react';
import { Mesh } from 'three';
import { RigidBody, CuboidCollider } from '@react-three/rapier';

export default function Road() {
  const roadRef = useRef<Mesh>(null);

  return (
    <group>
      {/* メイン道路 */}
      <mesh
        ref={roadRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[20, 60]} />
        <meshStandardMaterial color="#2a2a2a" roughness={0.8} />
      </mesh>

      {/* 車線マーカー */}
      {[...Array(3)].map((_, i) => {
        const x = (i - 1) * 3.5;
        return (
          <group key={i}>
            {[...Array(15)].map((_, j) => (
              <mesh
                key={j}
                position={[x, 0.01, -j * 4]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[0.2, 2]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* 路肩 */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-11, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[2, 60]} />
        <meshStandardMaterial color="#4a4a4a" />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[11, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[2, 60]} />
        <meshStandardMaterial color="#4a4a4a" />
      </mesh>

      {/* 歩道 */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-13, 0.05, 0]}
        receiveShadow
      >
        <planeGeometry args={[2, 60]} />
        <meshStandardMaterial color="#8B8B8B" />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[13, 0.05, 0]}
        receiveShadow
      >
        <planeGeometry args={[2, 60]} />
        <meshStandardMaterial color="#8B8B8B" />
      </mesh>

      {/* 地面 */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.1, 0]}
        receiveShadow
      >
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#3a5f3a" />
      </mesh>

      {/* 物理コライダー（地面） */}
      <RigidBody
        type="fixed"
        position={[0, -0.5, 0]}
        friction={1.0}
        restitution={0.1}
        userData={{ isGround: true }}
      >
        {/* Rapierの明示的なキューボイドコライダーを使用（100x1x100） */}
        <CuboidCollider args={[50, 0.5, 50]} />
      </RigidBody>
    </group>
  );
}
