'use client';

import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, Points, BufferGeometry, PointsMaterial, BufferAttribute } from 'three';

type ExplosionEffectProps = {
  position: Vector3;
};

export default function ExplosionEffect({ position }: ExplosionEffectProps) {
  const pointsRef = useRef<Points>(null);
  const startTime = useRef<number | null>(null);

  const particleData = useMemo(() => {
    const explosionParticleCount = 100;
    const debrisParticleCount = 50;
    const totalParticleCount = explosionParticleCount + debrisParticleCount;

    const positions = new Float32Array(totalParticleCount * 3);
    const velocities = new Float32Array(totalParticleCount * 3);
    const colors = new Float32Array(totalParticleCount * 3);

    // Explosion particles
    for (let i = 0; i < explosionParticleCount; i++) {
      const i3 = i * 3;

      positions[i3] = position.x;
      positions[i3 + 1] = position.y;
      positions[i3 + 2] = position.z;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 5 + Math.random() * 10;

      velocities[i3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i3 + 1] = Math.cos(phi) * speed;
      velocities[i3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

      colors[i3] = 1.0;
      colors[i3 + 1] = 0.3 + Math.random() * 0.5;
      colors[i3 + 2] = 0.0;
    }

    // Debris particles
    for (let i = 0; i < debrisParticleCount; i++) {
      const i3 = (explosionParticleCount + i) * 3;

      positions[i3] = position.x;
      positions[i3 + 1] = position.y;
      positions[i3 + 2] = position.z;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 2 + Math.random() * 5;

      velocities[i3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i3 + 1] = Math.cos(phi) * speed * 0.5;
      velocities[i3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

      const gray = 0.2 + Math.random() * 0.3;
      colors[i3] = gray;
      colors[i3 + 1] = gray;
      colors[i3 + 2] = gray;
    }
    return { allPositions: positions, allVelocities: velocities, allColors: colors, particleCount: totalParticleCount };
  }, [position]);

  useEffect(() => {
    if (startTime.current === null) {
      startTime.current = Date.now();
    }
  }, []);

  const { allPositions, allVelocities, allColors, particleCount } = particleData;

  useFrame(() => {
    if (!pointsRef.current || startTime.current === null) return;

    const elapsed = (Date.now() - startTime.current) / 1000;
    const geometry = pointsRef.current.geometry;
    const positionAttribute = geometry.attributes.position as BufferAttribute;
    const colorAttribute = geometry.attributes.color as BufferAttribute;

    for (let i = 0; i < particleCount; i++) { // Use total particle count
      const i3 = i * 3;

      positionAttribute.array[i3] = allPositions[i3] + allVelocities[i3] * elapsed;
      positionAttribute.array[i3 + 1] = allPositions[i3 + 1] + allVelocities[i3 + 1] * elapsed - 4.9 * elapsed * elapsed;
      positionAttribute.array[i3 + 2] = allPositions[i3 + 2] + allVelocities[i3 + 2] * elapsed;

      const alpha = 1 - elapsed;
      colorAttribute.array[i3] = allColors[i3] * alpha;
      colorAttribute.array[i3 + 1] = allColors[i3 + 1] * alpha;
      colorAttribute.array[i3 + 2] = allColors[i3 + 2] * alpha;
    }

    positionAttribute.needsUpdate = true;
    colorAttribute.needsUpdate = true;

    const material = pointsRef.current.material as PointsMaterial;
    material.opacity = 1 - elapsed;
  });

  const geometry = useMemo(() => {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(allPositions, 3));
    geo.setAttribute('color', new BufferAttribute(allColors, 3));
    return geo;
  }, [allPositions, allColors]);

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.3} // Maybe adjust size for debris later if needed
        vertexColors
        transparent
        opacity={1}
        depthWrite={false}
      />
    </points>
  );
}
