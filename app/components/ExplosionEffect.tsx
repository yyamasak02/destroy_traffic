'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3, Points, BufferGeometry, PointsMaterial, BufferAttribute } from 'three';

type ExplosionEffectProps = {
  position: Vector3;
};

export default function ExplosionEffect({ position }: ExplosionEffectProps) {
  const pointsRef = useRef<Points>(null);
  const startTime = useRef(Date.now());

  // パーティクルを生成
  const { positions, velocities, colors } = useMemo(() => {
    const particleCount = 100;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // 初期位置（爆発の中心）
      positions[i3] = position.x;
      positions[i3 + 1] = position.y;
      positions[i3 + 2] = position.z;

      // ランダムな速度ベクトル
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const speed = 5 + Math.random() * 10;

      velocities[i3] = Math.sin(phi) * Math.cos(theta) * speed;
      velocities[i3 + 1] = Math.cos(phi) * speed;
      velocities[i3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

      // 色（赤からオレンジ）
      colors[i3] = 1.0;
      colors[i3 + 1] = 0.3 + Math.random() * 0.5;
      colors[i3 + 2] = 0.0;
    }

    return { positions, velocities, colors };
  }, [position]);

  useFrame(() => {
    if (!pointsRef.current) return;

    const elapsed = (Date.now() - startTime.current) / 1000;
    const geometry = pointsRef.current.geometry;
    const positionAttribute = geometry.attributes.position as BufferAttribute;
    const colorAttribute = geometry.attributes.color as BufferAttribute;

    const particleCount = positions.length / 3;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // 位置を更新
      positionAttribute.array[i3] = positions[i3] + velocities[i3] * elapsed;
      positionAttribute.array[i3 + 1] = positions[i3 + 1] + velocities[i3 + 1] * elapsed - 4.9 * elapsed * elapsed;
      positionAttribute.array[i3 + 2] = positions[i3 + 2] + velocities[i3 + 2] * elapsed;

      // 色のフェードアウト
      const alpha = 1 - elapsed;
      colorAttribute.array[i3] = colors[i3] * alpha;
      colorAttribute.array[i3 + 1] = colors[i3 + 1] * alpha;
      colorAttribute.array[i3 + 2] = colors[i3 + 2] * alpha;
    }

    positionAttribute.needsUpdate = true;
    colorAttribute.needsUpdate = true;

    // 透明度を更新
    const material = pointsRef.current.material as PointsMaterial;
    material.opacity = 1 - elapsed;
  });

  const geometry = useMemo(() => {
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(positions, 3));
    geo.setAttribute('color', new BufferAttribute(colors, 3));
    return geo;
  }, [positions, colors]);

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.3}
        vertexColors
        transparent
        opacity={1}
        depthWrite={false}
      />
    </points>
  );
}
