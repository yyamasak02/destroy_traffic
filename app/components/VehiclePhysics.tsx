import { useEffect, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group, Vector3 } from 'three';
import { RigidBody, type RapierRigidBody } from '@react-three/rapier';
import { type Vehicle3D } from '../types/game3d';
import VehicleTrail from './VehicleTrail';

type VehiclePhysicsProps = {
  vehicle: Vehicle3D;
  onDestroy: () => void;
};

export default function VehiclePhysics({ vehicle, onDestroy }: VehiclePhysicsProps) {
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const groupRef = useRef<Group>(null);
  const [hovered, setHovered] = useState(false);
  const createdAtRef = useRef<number | null>(null);
  const [shouldHide, setShouldHide] = useState(false);
  const stillTimeRef = useRef(0);
  const kickedOnceRef = useRef(false);
  const [trailPositions, setTrailPositions] = useState<Vector3[]>([]);
  const lastTrailUpdateTime = useRef(0);
  const trailUpdateInterval = 50; // milliseconds

  useEffect(() => {
    if (createdAtRef.current === null) {
      createdAtRef.current = Date.now();
    }
  }, []);

  // 破壊直後に必ず吹き飛ぶように初速を与える
  useEffect(() => {
    if (!vehicle.destroyed) return;
    const rb = rigidBodyRef.current;
    if (!rb || kickedOnceRef.current) return;

    // すでに十分な速度があるなら追加しない
    const lv = rb.linvel();
    const currentSpeed = Math.sqrt(lv.x * lv.x + lv.y * lv.y + lv.z * lv.z);
    if (currentSpeed < 2.0) {
      const dir = new Vector3((Math.random() - 0.5) * 1.2, 2.8, (Math.random() - 0.5) * 1.2).normalize();
      const magnitude = 15;
      rb.wakeUp?.();
      rb.applyImpulse({ x: dir.x * magnitude, y: dir.y * magnitude, z: dir.z * magnitude }, true);
      rb.applyTorqueImpulse({ x: (Math.random() - 0.5) * 8, y: (Math.random() - 0.5) * 8, z: (Math.random() - 0.5) * 8 }, true);
    }
    // 破壊後のダンピング（飛び感を残すため弱めに）
    try {
      rb.setLinearDamping?.(0.6);
      rb.setAngularDamping?.(0.6);
    } catch {}
    kickedOnceRef.current = true;
  }, [vehicle.destroyed]);

  const dimensions = {
    car: { width: 1.8, height: 1.2, length: 3.5 },
    truck: { width: 2.2, height: 2.5, length: 5 },
    bus: { width: 2.5, height: 3, length: 8 },
  };

  const dim = dimensions[vehicle.type];

  // 破壊後は飛ばして、静止(ほぼ速度0)になったら削除
  useFrame((_, delta) => {
    if (!vehicle.destroyed || shouldHide) {
      // Clear trail if not destroyed or hidden
      if (trailPositions.length > 0) {
        setTrailPositions([]);
      }
      return;
    }
    const rb = rigidBodyRef.current;
    if (!rb) return;

    // Rapierのsleep判定を優先利用
    if (typeof rb.isSleeping === 'function' && rb.isSleeping()) {
      setShouldHide(true);
      return;
    }

    const lv = rb.linvel();
    const av = rb.angvel();
    // 最高速度を制限（視認性のため）
    const maxSpeed = 24;
    const s2 = lv.x * lv.x + lv.y * lv.y + lv.z * lv.z;
    if (s2 > maxSpeed * maxSpeed) {
      const s = Math.sqrt(s2);
      const scale = maxSpeed / s;
      rb.setLinvel?.({ x: lv.x * scale, y: lv.y * scale, z: lv.z * scale }, true);
    }
    const speed = Math.sqrt(lv.x * lv.x + lv.y * lv.y + lv.z * lv.z);
    const spin = Math.sqrt(av.x * av.x + av.y * av.y + av.z * av.z);
    const below = speed < 0.15 && spin < 0.15;
    if (below) {
      stillTimeRef.current += delta;
      if (stillTimeRef.current > 0.6) {
        setShouldHide(true);
      }
    } else {
      stillTimeRef.current = 0;
    }

    // Collect trail positions
    if (vehicle.destroyed && Date.now() - lastTrailUpdateTime.current > trailUpdateInterval) {
      const currentPosition = rb.translation();
      setTrailPositions((prev) => {
        const newTrail = [...prev, new Vector3(currentPosition.x, currentPosition.y, currentPosition.z)];
        // Keep trail length reasonable, e.g., last 50 positions
        if (newTrail.length > 50) {
          newTrail.shift();
        }
        return newTrail;
      });
      lastTrailUpdateTime.current = Date.now();
    }
  });

  if (vehicle.destroyed && shouldHide) {
    return null;
  }

  return (
    <RigidBody
      ref={rigidBodyRef}
      position={[vehicle.position.x, vehicle.position.y + dim.height / 2, vehicle.position.z]}
      rotation={[0, vehicle.rotation, 0]}
      type="dynamic"
      colliders="cuboid"
      mass={vehicle.type === 'car' ? 1 : vehicle.type === 'truck' ? 2 : 3}
      restitution={0.1}
      friction={1.0}
      linearDamping={2.0}
      angularDamping={2.0}
      userData={{ vehicleId: vehicle.id, isVehicle: true }}
      // 強い衝突時に連鎖的に破壊 + 吹き飛びを強調
      onContactForce={(e) => {
        if (vehicle.destroyed) return;
        const other = e.other.rigidBodyObject;
        const otherUser = other?.userData;
        // 地面や非車両は無視、一定以上の衝突力のみ
        if (otherUser?.isGround) return;
        if (!otherUser?.isVehicle) return;
        // スポーン直後の誤判定を無視
        if (createdAtRef.current === null || Date.now() - createdAtRef.current < 500) return;
        if (e.totalForceMagnitude < 6) return;

        // 吹き飛び方向：現在速度ベクトルをベースに上向きを少し付与
        const rb = rigidBodyRef.current;
        if (rb) {
          const lv = rb.linvel();
          const dir = new Vector3(lv.x, Math.abs(lv.y) + 1.2, lv.z);
          if (dir.length() < 0.5) {
            // ほぼ静止ならランダムな水平方向に上向きを加える
            dir.set((Math.random() - 0.5) * 1.0, 1.4, (Math.random() - 0.5) * 1.0);
          }
          dir.normalize();
          const magnitude = Math.min(18, 0.02 * e.totalForceMagnitude + 8);
          rb.applyImpulse({ x: dir.x * magnitude, y: dir.y * magnitude, z: dir.z * magnitude }, true);
          rb.applyTorqueImpulse({ x: (Math.random() - 0.5) * 12, y: (Math.random() - 0.5) * 12, z: (Math.random() - 0.5) * 12 }, true);
        }
        onDestroy();
      }}
    >
      <group ref={groupRef}>
        {/* 車体本体 */}
        <mesh
          castShadow
          receiveShadow
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <boxGeometry args={[dim.width, dim.height, dim.length]} />
          <meshStandardMaterial
            color={hovered && !vehicle.destroyed ? '#ffffff' : vehicle.color}
            metalness={0.6}
            roughness={0.4}
            transparent={false}
            opacity={1}
          />
        </mesh>

        {/* キャビン（運転席部分） */}
        {vehicle.type === 'car' && (
          <mesh position={[0, dim.height / 2, 0]} castShadow>
            <boxGeometry args={[dim.width - 0.2, dim.height * 0.6, dim.length * 0.5]} />
            <meshStandardMaterial
              color={hovered && !vehicle.destroyed ? '#ffffff' : vehicle.color}
              metalness={0.7}
              roughness={0.3}
              transparent={false}
              opacity={1}
            />
          </mesh>
        )}

        {vehicle.type === 'bus' && (
          <mesh position={[0, dim.height / 2, 0]} castShadow>
            <boxGeometry args={[dim.width - 0.2, dim.height * 0.4, dim.length * 0.8]} />
            <meshStandardMaterial
              color={hovered && !vehicle.destroyed ? '#ffffff' : vehicle.color}
              metalness={0.7}
              roughness={0.3}
              transparent={false}
              opacity={1}
            />
          </mesh>
        )}

        {/* 窓（破壊後もそのまま描画して飛んでいく見た目を維持） */}
        <>
          <mesh position={[dim.width / 2 - 0.05, dim.height / 3, dim.length / 4]}>
            <boxGeometry args={[0.1, dim.height / 3, dim.length / 3]} />
            <meshStandardMaterial color="#87CEEB" transparent opacity={0.6} />
          </mesh>
          <mesh position={[-dim.width / 2 + 0.05, dim.height / 3, dim.length / 4]}>
            <boxGeometry args={[0.1, dim.height / 3, dim.length / 3]} />
            <meshStandardMaterial color="#87CEEB" transparent opacity={0.6} />
          </mesh>
        </>

        {/* タイヤ（破壊後も残す） */}
        <>
          {/* 前輪 */}
          <mesh position={[dim.width / 2 + 0.15, -dim.height / 2 + 0.3, dim.length / 3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            <meshStandardMaterial color="#1a1a1a" />
          </mesh>
          <mesh position={[-dim.width / 2 - 0.15, -dim.height / 2 + 0.3, dim.length / 3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            <meshStandardMaterial color="#1a1a1a" />
          </mesh>

          {/* 後輪 */}
          <mesh position={[dim.width / 2 + 0.15, -dim.height / 2 + 0.3, -dim.length / 3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            <meshStandardMaterial color="#1a1a1a" />
          </mesh>
          <mesh position={[-dim.width / 2 - 0.15, -dim.height / 2 + 0.3, -dim.length / 3]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 16]} />
            <meshStandardMaterial color="#1a1a1a" />
          </mesh>
        </>

        {/* ヘッドライト（破壊後も残す） */}
        <>
          <mesh position={[dim.width / 4, -dim.height / 4, dim.length / 2 + 0.05]}>
            <boxGeometry args={[0.2, 0.2, 0.1]} />
            <meshStandardMaterial color="#FFFF00" emissive="#FFFF00" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[-dim.width / 4, -dim.height / 4, dim.length / 2 + 0.05]}>
            <boxGeometry args={[0.2, 0.2, 0.1]} />
            <meshStandardMaterial color="#FFFF00" emissive="#FFFF00" emissiveIntensity={0.5} />
          </mesh>
        </>

        {/* 破壊時も車体そのものが飛んでいく */}
      </group>
      {vehicle.destroyed && trailPositions.length > 1 && (
        <VehicleTrail positions={trailPositions} />
      )}
    </RigidBody>
  );
}

// 力を加えるヘルパー関数をエクスポート
export function applyImpulseToVehicle(
  rigidBodyRef: React.RefObject<RapierRigidBody>,
  direction: Vector3,
  force: number
) {
  if (rigidBodyRef.current) {
    const impulse = direction.multiplyScalar(force);
    rigidBodyRef.current.applyImpulse(
      { x: impulse.x, y: impulse.y, z: impulse.z },
      true
    );
  }
}
