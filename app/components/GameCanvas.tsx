'use client';

import { useEffect, useRef, useState } from 'react';
import { type GameState, type Vehicle, type Position } from '../types/game';

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const PLAYER_SIZE = 30;
const VEHICLE_WIDTH = 60;
const VEHICLE_HEIGHT = 40;
const GRID_COLS = 5;
const GRID_ROWS = 4;

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>({
    player: { position: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 100 }, stress: 100 },
    vehicles: [],
    score: 0,
    cleared: false,
    totalVehicles: 0,
  });

  // ゲームの初期化
  useEffect(() => {
    const vehicles: Vehicle[] = [];
    let id = 0;

    // グリッド状に車両を配置（渋滞を表現）
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const x = 100 + col * (VEHICLE_WIDTH + 40);
        const y = 80 + row * (VEHICLE_HEIGHT + 30);
        const types: Array<'car' | 'truck' | 'bus'> = ['car', 'truck', 'bus'];

        vehicles.push({
          id: `vehicle-${id++}`,
          position: { x, y },
          type: types[Math.floor(Math.random() * types.length)],
          destroyed: false,
        });
      }
    }

    setGameState(prev => ({
      ...prev,
      vehicles,
      totalVehicles: vehicles.length,
    }));
  }, []);

  // 描画処理
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // キャンバスをクリア
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 道路を描画
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(0, 50, CANVAS_WIDTH, CANVAS_HEIGHT - 150);

    // 車線を描画
    ctx.strokeStyle = '#ffffff';
    ctx.setLineDash([20, 10]);
    ctx.lineWidth = 2;
    for (let i = 1; i < GRID_ROWS; i++) {
      const y = 50 + i * ((CANVAS_HEIGHT - 150) / GRID_ROWS);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // 車両を描画
    gameState.vehicles.forEach(vehicle => {
      if (vehicle.destroyed) {
        // 破壊されたエフェクト
        ctx.fillStyle = '#ff0000';
        ctx.globalAlpha = 0.3;
        ctx.fillRect(
          vehicle.position.x - 10,
          vehicle.position.y - 10,
          VEHICLE_WIDTH + 20,
          VEHICLE_HEIGHT + 20
        );
        ctx.globalAlpha = 1.0;

        // 破片を描画
        ctx.fillStyle = '#888888';
        for (let i = 0; i < 5; i++) {
          const offsetX = Math.random() * 40 - 20;
          const offsetY = Math.random() * 40 - 20;
          ctx.fillRect(
            vehicle.position.x + VEHICLE_WIDTH / 2 + offsetX,
            vehicle.position.y + VEHICLE_HEIGHT / 2 + offsetY,
            8,
            8
          );
        }
      } else {
        // 通常の車両
        const colors = {
          car: '#4a90e2',
          truck: '#e24a4a',
          bus: '#e2c44a',
        };

        ctx.fillStyle = colors[vehicle.type];
        ctx.fillRect(vehicle.position.x, vehicle.position.y, VEHICLE_WIDTH, VEHICLE_HEIGHT);

        // 窓を描画
        ctx.fillStyle = '#87ceeb';
        ctx.fillRect(vehicle.position.x + 5, vehicle.position.y + 5, VEHICLE_WIDTH - 10, 15);
      }
    });

    // プレイヤーを描画
    ctx.fillStyle = '#00ff00';
    ctx.beginPath();
    ctx.arc(
      gameState.player.position.x,
      gameState.player.position.y,
      PLAYER_SIZE / 2,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // プレイヤーの顔を描画
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(
      gameState.player.position.x - 5,
      gameState.player.position.y - 3,
      3,
      0,
      Math.PI * 2
    );
    ctx.arc(
      gameState.player.position.x + 5,
      gameState.player.position.y - 3,
      3,
      0,
      Math.PI * 2
    );
    ctx.fill();

  }, [gameState]);

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    // クリック位置付近の車両を破壊
    setGameState(prev => {
      const updatedVehicles = prev.vehicles.map(vehicle => {
        if (vehicle.destroyed) return vehicle;

        const distance = Math.sqrt(
          Math.pow(clickX - (vehicle.position.x + VEHICLE_WIDTH / 2), 2) +
          Math.pow(clickY - (vehicle.position.y + VEHICLE_HEIGHT / 2), 2)
        );

        if (distance < 80) {
          return {
            ...vehicle,
            destroyed: true,
            destroyedAt: Date.now(),
          };
        }

        return vehicle;
      });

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
    const vehicles: Vehicle[] = [];
    let id = 0;

    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const x = 100 + col * (VEHICLE_WIDTH + 40);
        const y = 80 + row * (VEHICLE_HEIGHT + 30);
        const types: Array<'car' | 'truck' | 'bus'> = ['car', 'truck', 'bus'];

        vehicles.push({
          id: `vehicle-${id++}`,
          position: { x, y },
          type: types[Math.floor(Math.random() * types.length)],
          destroyed: false,
        });
      }
    }

    setGameState({
      player: { position: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 100 }, stress: 100 },
      vehicles,
      score: 0,
      cleared: false,
      totalVehicles: vehicles.length,
    });
  };

  return (
    <div className="flex flex-col items-center gap-4">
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

      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onClick={handleCanvasClick}
        className="border-4 border-white cursor-crosshair"
      />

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
        渋滞にイライラ！クリックして車両を破壊してストレスを発散しよう！
      </div>
    </div>
  );
}
