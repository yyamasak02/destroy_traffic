'use client';

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line, BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';
type VehicleTrailProps = {
  positions: Vector3[];
};

export default function VehicleTrail({ positions }: VehicleTrailProps) {
  const lineRef = useRef<Line>(null);

  const geometry = useMemo(() => {
    const geo = new BufferGeometry();
    const points = new Float32Array(positions.length * 3);

    for (let i = 0; i < positions.length; i++) {
      points[i * 3] = positions[i].x;
      points[i * 3 + 1] = positions[i].y;
      points[i * 3 + 2] = positions[i].z;
    }

    geo.setAttribute('position', new Float32BufferAttribute(points, 3));
    return geo;
  }, [positions]);

  useFrame(() => {
    if (lineRef.current) {
      // Optionally, update material properties like opacity based on age or length
      // For now, just ensure it's rendered
    }
  });

  return (
    <line ref={lineRef} geometry={geometry}>
      <lineBasicMaterial color={0x888888} transparent opacity={0.6} linewidth={2} />
    </line>
  );
}
