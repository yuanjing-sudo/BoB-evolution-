import { PhysicsModifiers } from '../types/game';

export const BASE_PHYSICS: PhysicsModifiers = {
  mass: 1.0,
  jumpForce: 15.0,
  bounciness: 0.15,
  friction: 0.85,
  speedMultiplier: 1.0,
  gravityScale: 1.0,
  glideFactor: 0.0,
  canBreakWeakWalls: false,
  canSlideOnWater: false,
  immuneToLava: false,
  powerCircuits: false,
  attractMetal: false,
  wallBounce: false,
};
