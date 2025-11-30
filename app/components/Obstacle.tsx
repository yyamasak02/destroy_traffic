'use client';

import { RigidBody, ConeCollider, CylinderCollider, CuboidCollider, type RapierRigidBody } from '@react-three/rapier';
import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';

type ObstacleType = 'cone' | 'crate' | 'barrel';

type ObstacleProps = {
  id: string;
  type: ObstacleType;
  position: [number, number, number];
  rotation?: [number, number, number];
  color?: string;
};

export default function Obstacle({ id, type, position, rotation = [0, 0, 0], color }: ObstacleProps) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const wobbleUntilRef = useRef(0);
  const wobbleAmpRef = useRef(0);

  const userData = { isObstacle: true, objectId: id } as const;

  const commonRigidBodyProps = {
    type: 'dynamic' as const,
    canSleep: true,
    linearDamping: 0.15,
    angularDamping: 0.15,
    restitution: 0.1,
    friction: 0.8,
    ccd: true,
    userData,
  };

  // After a ground impact, add a short wobble (decaying torque) while near-rest
  useFrame((state, delta) => {
    const body = bodyRef.current;
    if (!body) return;
    const now = state.clock.getElapsedTime();
    if (now > wobbleUntilRef.current) return;
    const lv = body.linvel();
    const av = body.angvel();
    const speed = Math.hypot(lv.x, lv.y, lv.z);
    const spin = Math.hypot(av.x, av.y, av.z);
    if (speed < 0.2 && spin < 0.6) {
      const t = now;
      const amp = wobbleAmpRef.current * Math.max(0, wobbleUntilRef.current - now);
      const fx = Math.sin(t * 9.0) * amp * delta;
      const fz = Math.cos(t * 7.0) * amp * delta;
      try {
        body.applyTorqueImpulse({ x: fx, y: 0, z: fz }, true);
      } catch {}
    }
  });

  if (type === 'cone') {
    return (
      <RigidBody
        ref={bodyRef}
        {...commonRigidBodyProps}
        position={position}
        rotation={rotation}
        onContactForce={(e) => {
          const other = e.other.rigidBodyObject as any;
          if (other?.userData?.isGround && e.totalForceMagnitude > 2) {
            // 0.8s of wobble, amplitude based on impact
            const time = performance.now() / 1000;
            wobbleUntilRef.current = time + 0.8;
            wobbleAmpRef.current = Math.min(2.5, 0.001 * e.totalForceMagnitude + 0.6);
          }
        }}
      >
        <ConeCollider args={[0.5, 0.3]} />
        {/* Use a single mesh to avoid visual separation */}
        <mesh castShadow position={[0, 0.5, 0]}>
          <coneGeometry args={[0.3, 1, 12]} />
          <meshStandardMaterial color={color ?? '#ff6a00'} />
        </mesh>
      </RigidBody>
    );
  }

  if (type === 'crate') {
    return (
      <RigidBody
        ref={bodyRef}
        {...commonRigidBodyProps}
        position={position}
        rotation={rotation}
        onContactForce={(e) => {
          const other = e.other.rigidBodyObject as any;
          if (other?.userData?.isGround && e.totalForceMagnitude > 2) {
            const time = performance.now() / 1000;
            wobbleUntilRef.current = time + 0.9;
            wobbleAmpRef.current = Math.min(3.0, 0.001 * e.totalForceMagnitude + 0.7);
          }
        }}
      >
        <CuboidCollider args={[0.4, 0.4, 0.4]} />
        <mesh castShadow>
          <boxGeometry args={[0.8, 0.8, 0.8]} />
          <meshStandardMaterial color={color ?? '#8b5a2b'} roughness={0.9} />
        </mesh>
      </RigidBody>
    );
  }

  // barrel
  return (
    <RigidBody
      ref={bodyRef}
      {...commonRigidBodyProps}
      position={position}
      rotation={rotation}
      onContactForce={(e) => {
        const other = e.other.rigidBodyObject as any;
        if (other?.userData?.isGround && e.totalForceMagnitude > 2) {
          const time = performance.now() / 1000;
          wobbleUntilRef.current = time + 1.0;
          wobbleAmpRef.current = Math.min(3.2, 0.001 * e.totalForceMagnitude + 0.8);
        }
      }}
    >
      <CylinderCollider args={[0.45, 0.35]} />
      <mesh castShadow>
        <cylinderGeometry args={[0.35, 0.35, 0.9, 16]} />
        <meshStandardMaterial color={color ?? '#555'} metalness={0.2} roughness={0.7} />
      </mesh>
    </RigidBody>
  );
}
