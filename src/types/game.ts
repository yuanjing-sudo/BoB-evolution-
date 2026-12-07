/**
 * Blob Evolution - Core Type Definitions
 */

export type EvolutionId =
  | 'normal'
  | 'spring'
  | 'metal'
  | 'ice'
  | 'rubber'
  | 'electric'
  | 'fire'
  | 'feather'
  | 'magnetic';

export type CombinationId =
  | 'titan_smash'      // Spring + Metal
  | 'superconductor'  // Ice + Electric
  | 'magma_bounce'    // Fire + Rubber
  | 'graviton'        // Magnetic + Metal
  | 'sky_glider'      // Feather + Spring
  | 'thermo_vapor';   // Fire + Ice

export type ActiveAbilityId = EvolutionId | CombinationId;

export interface PhysicsModifiers {
  speedMultiplier: number;
  jumpForce: number;
  mass: number;
  friction: number;
  bounciness: number;
  gravityScale: number;
  glideFactor: number;
  canBreakWeakWalls: boolean;
  canSlideOnWater: boolean;
  immuneToLava: boolean;
  powerCircuits: boolean;
  attractMetal: boolean;
  wallBounce: boolean;
}

export interface EvolutionDefinition {
  id: EvolutionId;
  name: string;
  badge: string;
  title: string;
  description: string;
  lore: string;
  absorbItemName: string;
  color: string;
  secondaryColor: string;
  emissiveColor: string;
  iconName: string;
  keyStrengths: string[];
  weakness: string;
  modifiers: PhysicsModifiers;
}

export interface CombinationDefinition {
  id: CombinationId;
  name: string;
  title: string;
  requires: [EvolutionId, EvolutionId];
  description: string;
  specialAbility: string;
  color: string;
  secondaryColor: string;
  emissiveColor: string;
  modifiers: PhysicsModifiers;
}

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export type AbsorbableType = EvolutionId;

export interface AbsorbableObjectDef {
  id: string;
  type: AbsorbableType;
  position: Vector3D;
  scale?: number;
  absorbed?: boolean;
}

export interface LevelStarRequirements {
  timeLimitSeconds: number; // Finish under this time for 2nd/3rd star
  collectAllFragments: boolean;
}

export interface MechanismDef {
  id: string;
  type: 'pressure_plate' | 'electric_switch' | 'ice_barrier' | 'fire_vine' | 'metal_crate' | 'magnetic_platform' | 'wind_vent' | 'spring_pad';
  position: Vector3D;
  size?: Vector3D;
  requiredMass?: number;
  requiredAbility?: ActiveAbilityId;
  targetMechanismId?: string; // id of door or platform to toggle
  activated?: boolean;
}

export interface DoorDef {
  id: string;
  position: Vector3D;
  size: Vector3D;
  openAxis?: 'y' | 'x' | 'z';
  isOpen?: boolean;
}

export interface PlatformDef {
  id: string;
  position: Vector3D;
  size: Vector3D;
  color?: string;
  materialType?: 'stone' | 'grass' | 'ice' | 'metal' | 'lava' | 'rubber' | 'bouncy' | 'squishy';
  friction?: number;
  isHazard?: boolean;
  hazardType?: 'lava' | 'water' | 'spikes';
  isSquishy?: boolean;
  squishyColor?: string;
  squishyBounce?: number;
  movementDelta?: Vector3D;
  movementSpeed?: number;
}

export type WeatherType =
  | 'clear'
  | 'wind_gust'
  | 'snow_flurry'
  | 'heavy_fog'
  | 'thermal_updraft'
  | 'storm_flux';

export interface WeatherInfo {
  type: WeatherType;
  name: string;
  description: string;
  icon: string;
  wind: Vector3D;
  fogNear: number;
  fogFar: number;
  intensity: number;
}

export interface DestructibleDef {
  id: string;
  position: Vector3D;
  size: Vector3D;
  type: 'wood' | 'cracked_stone' | 'ice';
  broken?: boolean;
}

export interface StarCollectibleDef {
  id: string;
  position: Vector3D;
  collected?: boolean;
}

export interface LevelDef {
  id: string;
  worldId: number;
  levelNumber: number;
  title: string;
  subtitle: string;
  hint: string;
  playerStart: Vector3D;
  portalPosition: Vector3D;
  timePar: number; // In seconds for 3 stars
  platforms: PlatformDef[];
  absorbables: AbsorbableObjectDef[];
  mechanisms?: MechanismDef[];
  doors?: DoorDef[];
  destructibles?: DestructibleDef[];
  stars: StarCollectibleDef[];
}

export interface WorldDef {
  id: number;
  name: string;
  theme: 'meadows' | 'frozen' | 'factory' | 'volcanic' | 'magnetic' | 'sky';
  tagline: string;
  color: string;
  skyColor: string;
  groundColor: string;
  levels: LevelDef[];
}

export interface LevelProgress {
  unlocked: boolean;
  completed: boolean;
  starsEarned: number;
  bestTime: number | null;
  collectedStarIds: string[];
}

export interface PlayerStats {
  totalAbsorptions: number;
  totalEvolutions: number;
  totalCombinations: number;
  starsCollected: number;
  levelsCompleted: number;
}

export type GameView =
  | 'menu'
  | 'world_select'
  | 'level_select'
  | 'playing'
  | 'codex'
  | 'sandbox'
  | 'settings';
