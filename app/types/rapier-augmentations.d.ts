// app/types/rapier-augmentations.d.ts
import { Vector3 } from 'three'; // Import Vector3 for setLinvel

declare module '@react-three/rapier' {
  interface RapierRigidBody {
    userData?: {
      isGround?: boolean;
      isVehicle?: boolean;
      vehicleId?: string;
    };
    setLinearDamping?: (damping: number) => void;
    setAngularDamping?: (damping: number) => void;
    isSleeping?: () => boolean;
    setLinvel?: (velocity: Vector3, wakeUp?: boolean) => void;
  }
}
