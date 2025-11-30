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

// Helper function to generate a single building
function generateBuilding(id: number, isRightSide: boolean, buildingColors: string[]) {
  const height = 5 + Math.random() * 10;
  const floors = Math.floor(height / 2);
  const windows: boolean[][] = [];
  for (let floor = 0; floor < floors; floor++) {
    windows[floor] = [];
    for (let windowIdx = 0; windowIdx < 3; windowIdx++) {
      windows[floor][windowIdx] = Math.random() > 0.3;
    }
  }
  return {
    id,
    x: isRightSide ? 17 + Math.random() * 3 : -17 - Math.random() * 3,
    z: Math.floor(id / 2) * 8 - 30, // Adjust z calculation based on id
    width: 4 + Math.random() * 2,
    height,
    depth: 4 + Math.random() * 2,
    color: buildingColors[Math.floor(Math.random() * buildingColors.length)],
    windows,
  };
}

// Helper function to generate a single tree
function generateTree(id: number) {
  const x = id % 2 === 0 ? -14.5 : 14.5;
  const z = Math.floor(id / 2) * 10 - 30 + Math.random() * 2;
  return { x, z, id };
}

export default function Buildings() {
  const buildingColors = useMemo(() => ['#4A4A4A', '#5A5A5A', '#6A6A6A', '#3A3A3A', '#7A7A7A'], []);

  const buildings = useMemo(() => {
    const buildingList: Building[] = [];
    // Left side buildings
    for (let i = 0; i < 8; i++) {
      buildingList.push(generateBuilding(i, false, buildingColors));
    }
    // Right side buildings
    for (let i = 0; i < 8; i++) {
      buildingList.push(generateBuilding(i + 8, true, buildingColors));
    }
    return buildingList;
  }, [buildingColors]);

  const trees = useMemo(() => {
    const treeList = [];
    for (let i = 0; i < 12; i++) {
      treeList.push(generateTree(i));
    }
    return treeList;
  }, []); // Empty dependency array means it runs once on mount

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
      {trees.map((tree) => (
        <group key={`tree-${tree.id}`} position={[tree.x, 0, tree.z]}>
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
      ))}
    </group>
  );
}
