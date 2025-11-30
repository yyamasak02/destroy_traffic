'use client';

import { useMemo } from 'react';
import Obstacle from './Obstacle';

export default function Obstacles() {
  const obstacles = useMemo(() => {
    const arr: Array<{
      id: string;
      type: 'cone' | 'crate' | 'barrel';
      position: [number, number, number];
      rotation?: [number, number, number];
      color?: string;
    }> = [];

    // Place a series of cones near the road shoulders
    for (let i = 0; i < 10; i++) {
      const z = -i * 5 - 5;
      arr.push({ id: `cone-left-${i}`, type: 'cone', position: [-9.5, 0.5, z] });
      arr.push({ id: `cone-right-${i}`, type: 'cone', position: [9.5, 0.5, z - 2] });
    }

    // A few crates and barrels on sidewalks
    for (let i = 0; i < 6; i++) {
      const z = -i * 8 - 6;
      arr.push({ id: `crate-${i}`, type: 'crate', position: [-12.5, 0.4, z] });
      arr.push({ id: `barrel-${i}`, type: 'barrel', position: [12.5, 0.45, z - 3] });
    }

    return arr;
  }, []);

  return (
    <group>
      {obstacles.map((o) => (
        <Obstacle key={o.id} {...o} />
      ))}
    </group>
  );
}

