'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sky, Environment } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { Suspense, useState } from 'react';
import TrafficScene from './TrafficScene';
import Buildings from './Buildings';
import Player from './Player';
import { type GameState3D } from '../types/game3d';

export default function Game3D() {
  const [gameKey, setGameKey] = useState(0);
  const [gameState, setGameState] = useState<GameState3D>({
    player: { position: { x: 0, y: 1, z: 15 }, stress: 100 },
    vehicles: [],
    score: 0,
    cleared: false,
    totalVehicles: 0,
  });

  const handleVehicleDestroy = (vehicleId: string) => {
    setGameState(prev => {
      const updatedVehicles = prev.vehicles.map(vehicle =>
        vehicle.id === vehicleId && !vehicle.destroyed
          ? { ...vehicle, destroyed: true, destroyedAt: Date.now() }
          : vehicle
      );

      const destroyedCount = updatedVehicles.filter(v => v.destroyed).length;
      const newScore = destroyedCount * 100;
      const cleared = destroyedCount === prev.totalVehicles;

      return {
        ...prev,
        vehicles: updatedVehicles,
        score: newScore,
        cleared,
        player: {
          ...prev.player,
          stress: Math.max(0, 100 - destroyedCount * 5),
        },
      };
    });
  };

  const resetGame = () => {
    setGameKey(prev => prev + 1);
    setGameState({
      player: { position: { x: 0, y: 1, z: 15 }, stress: 100 },
      vehicles: [],
      score: 0,
      cleared: false,
      totalVehicles: 0,
    });
  };

  return (
    <div className="flex flex-col items-center gap-4 w-full">
      <div className="flex gap-8 text-lg font-bold">
        <div className="text-white">
          スコア: <span className="text-yellow-400">{gameState.score}</span>
        </div>
        <div className="text-white">
          ストレス: <span className="text-red-400">{gameState.player.stress}%</span>
        </div>
        <div className="text-white">
          破壊数: <span className="text-green-400">
            {gameState.vehicles.filter(v => v.destroyed).length} / {gameState.totalVehicles}
          </span>
        </div>
      </div>

      <div className="w-full h-[600px] border-4 border-white">
        <Canvas
          key={gameKey}
          camera={{ position: [0, 15, 25], fov: 60 }}
          shadows
        >
          <Suspense fallback={null}>
            <Sky
              distance={450000}
              sunPosition={[100, 20, 100]}
              inclination={0.6}
              azimuth={0.25}
            />
            <Environment preset="city" />

            <ambientLight intensity={0.5} />
            <directionalLight
              position={[10, 20, 10]}
              intensity={1}
              castShadow
              shadow-mapSize-width={2048}
              shadow-mapSize-height={2048}
              shadow-camera-far={50}
              shadow-camera-left={-20}
              shadow-camera-right={20}
              shadow-camera-top={20}
              shadow-camera-bottom={-20}
            />

            <Buildings />
            <Player position={gameState.player.position} />

            <Physics gravity={[0, -9.81, 0]}>
              <TrafficScene
                gameState={gameState}
                setGameState={setGameState}
                onVehicleDestroy={handleVehicleDestroy}
              />
            </Physics>

            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={true}
              maxPolarAngle={Math.PI / 2}
              minDistance={10}
              maxDistance={50}
            />
          </Suspense>
        </Canvas>
      </div>

      {gameState.cleared && (
        <div className="text-2xl font-bold text-green-400 animate-pulse">
          ステージクリア! 🎉
        </div>
      )}

      <button
        onClick={resetGame}
        className="px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition-colors"
      >
        リセット
      </button>

      <div className="text-white text-sm max-w-md text-center">
        画面をクリックして、その方向に強力な衝撃波を放て！
        <br />
        延長線上の車両を吹き飛ばしてストレスを発散しよう！
        <br />
        <span className="text-gray-500">マウスドラッグで視点変更、ホイールでズーム</span>
      </div>
    </div>
  );
}
