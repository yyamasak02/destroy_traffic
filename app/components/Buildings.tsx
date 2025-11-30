'use client';

import { useMemo } from 'react';

type Building = {
  id: number;
  x: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  color: string;
  windows: boolean[][];
};

export default function Buildings() {
  const buildings = useMemo(() => {
    const buildingList: Building[] = [];
    const buildingColors = ['#4A4A4A', '#5A5A5A', '#6A6A6A', '#3A3A3A', '#7A7A7A'];

    // 左側の建物
    for (let i = 0; i < 8; i++) {
      const height = 5 + Math.random() * 10;
      const floors = Math.floor(height / 2);
      const windows: boolean[][] = [];

      for (let floor = 0; floor < floors; floor++) {
        windows[floor] = [];
        for (let windowIdx = 0; windowIdx < 3; windowIdx++) {
          windows[floor][windowIdx] = Math.random() > 0.3;
        }
      }

      buildingList.push({
        id: i,
        x: -17 - Math.random() * 3,
        z: i * 8 - 30,
        width: 4 + Math.random() * 2,
        height,
        depth: 4 + Math.random() * 2,
        color: buildingColors[Math.floor(Math.random() * buildingColors.length)],
        windows,
      });
    }

    // 右側の建物
    for (let i = 0; i < 8; i++) {
      const height = 5 + Math.random() * 10;
      const floors = Math.floor(height / 2);
      const windows: boolean[][] = [];

      for (let floor = 0; floor < floors; floor++) {
        windows[floor] = [];
        for (let windowIdx = 0; windowIdx < 3; windowIdx++) {
          windows[floor][windowIdx] = Math.random() > 0.3;
        }
      }

      buildingList.push({
        id: i + 8,
        x: 17 + Math.random() * 3,
        z: i * 8 - 30,
        width: 4 + Math.random() * 2,
        height,
        depth: 4 + Math.random() * 2,
        color: buildingColors[Math.floor(Math.random() * buildingColors.length)],
        windows,
      });
    }

    return buildingList;
  }, []);

  return (
    <group>
      {buildings.map((building) => (
        <group key={building.id}>
          {/* 建物本体 */}
          <mesh
            position={[building.x, building.height / 2, building.z]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[building.width, building.height, building.depth]} />
            <meshStandardMaterial
              color={building.color}
              metalness={0.2}
              roughness={0.8}
            />
          </mesh>

          {/* 窓 */}
          {building.windows.map((windowRow, floor) => (
            <group key={floor}>
              {windowRow.map((isLit, windowIndex) => (
                <mesh
                  key={windowIndex}
                  position={[
                    building.x > 0 ? building.x - building.width / 2 - 0.01 : building.x + building.width / 2 + 0.01,
                    floor * 2 + 1,
                    building.z - building.depth / 3 + windowIndex * (building.depth / 3),
                  ]}
                >
                  <boxGeometry args={[0.02, 0.8, 0.6]} />
                  <meshStandardMaterial
                    color={isLit ? '#FFEB3B' : '#2A2A2A'}
                    emissive={isLit ? '#FFEB3B' : '#000000'}
                    emissiveIntensity={isLit ? 0.5 : 0}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      ))}

      {/* 街灯 */}
      {Array.from({ length: 10 }).map((_, i) => (
        <group key={`light-${i}`}>
          {/* 左側の街灯 */}
          <group position={[-14, 0, i * 6 - 30]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.1, 0.1, 4, 8]} />
              <meshStandardMaterial color="#2A2A2A" />
            </mesh>
            <mesh position={[0, 4.5, 0]} castShadow>
              <boxGeometry args={[0.3, 0.3, 0.3]} />
              <meshStandardMaterial
                color="#FFEB3B"
                emissive="#FFEB3B"
                emissiveIntensity={0.8}
              />
            </mesh>
            <pointLight position={[0, 4, 0]} intensity={2} distance={10} color="#FFEB3B" />
          </group>

          {/* 右側の街灯 */}
          <group position={[14, 0, i * 6 - 30]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.1, 0.1, 4, 8]} />
              <meshStandardMaterial color="#2A2A2A" />
            </mesh>
            <mesh position={[0, 4.5, 0]} castShadow>
              <boxGeometry args={[0.3, 0.3, 0.3]} />
              <meshStandardMaterial
                color="#FFEB3B"
                emissive="#FFEB3B"
                emissiveIntensity={0.8}
              />
            </mesh>
            <pointLight position={[0, 4, 0]} intensity={2} distance={10} color="#FFEB3B" />
          </group>
        </group>
      ))}

      {/* 木 */}
      {Array.from({ length: 12 }).map((_, i) => {
        const x = i % 2 === 0 ? -14.5 : 14.5;
        const z = Math.floor(i / 2) * 10 - 30 + Math.random() * 2;
        return (
          <group key={`tree-${i}`} position={[x, 0, z]}>
            {/* 幹 */}
            <mesh castShadow>
              <cylinderGeometry args={[0.3, 0.3, 2, 8]} />
              <meshStandardMaterial color="#4A2511" />
            </mesh>
            {/* 葉 */}
            <mesh position={[0, 2.5, 0]} castShadow>
              <coneGeometry args={[1.2, 2, 8]} />
              <meshStandardMaterial color="#2D5016" />
            </mesh>
            <mesh position={[0, 3.5, 0]} castShadow>
              <coneGeometry args={[1, 1.5, 8]} />
              <meshStandardMaterial color="#2D5016" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
