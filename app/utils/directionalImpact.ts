import { Vector3 } from 'three';

// 対象点がコーン内に入っているか（方向・角度・距離で判定）
export function isWithinCone(
  origin: { x: number; y: number; z: number },
  dir: { x: number; y: number; z: number },
  point: { x: number; y: number; z: number },
  maxAngleRad: number,
  maxDistance: number
): boolean {
  const o = new Vector3(origin.x, origin.y, origin.z);
  const d = new Vector3(dir.x, dir.y, dir.z).normalize();
  const p = new Vector3(point.x, point.y, point.z);

  const toP = p.clone().sub(o);
  const distance = toP.length();
  if (distance > maxDistance) return false;
  if (toP.dot(d) <= 0) return false; // 背面は除外

  const cosAngle = toP.clone().normalize().dot(d);
  const angle = Math.acos(Math.min(1, Math.max(-1, cosAngle)));
  return angle <= maxAngleRad;
}

// 距離に応じた減衰付きのインパルス量
export function impulseForDistance(
  baseImpulse: number,
  distance: number,
  maxDistance: number
): number {
  const t = Math.max(0, Math.min(1, 1 - distance / maxDistance));
  return baseImpulse * t;
}

