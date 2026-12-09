/**
 * Blob Evolution - Core Game Types & Contracts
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
  | 'titan_smash'
  | 'superconductor'
  | 'magma_bounce'
  | 'graviton'
  | 'sky_glider'
  | 'electromagnet';

export type LegendaryId =
  | 'plasma'
  | 'chrono'
  | 'shadow'
  | 'prism'
  | 'antigravity'
  | 'void_crystal';

export type TriFusionId =
  | 'solarflare'
  | 'glacial_colossus'
  | 'quantum_zephyr'
  | 'cosmic_apex'
  | 'volt_phantom'
  | 'pyro_titan'
  | 'cryo_magnetar'
  | 'chrono_seraph';

export type ActiveAbilityId = EvolutionId | CombinationId | LegendaryId | TriFusionId;

export type AbsorbableType = Exclude<EvolutionId, 'normal'>;

export interface PhysicsModifiers {
  mass: number;
  jumpForce: number;
  bounciness: number;
  friction: number;
  speedMultiplier: number;
  gravityScale: number;
  glideFactor: number;
  canBreakWeakWalls: boolean;
  canSlideOnWater: boolean;
  immuneToLava: boolean;
  powerCircuits: boolean;
  attractMetal: boolean;
  wallBounce: boolean;
  phaseShift?: boolean;
  acidDissolve?: boolean;
  reflectBeams?: boolean;
  magnetRange?: number;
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

export type PlatformMaterialType =
  | 'stone'
  | 'grass'
  | 'ice'
  | 'metal'
  | 'lava'
  | 'water'
  | 'rubber'
  | 'bouncy'
  | 'squishy'
  | 'quantum'
  | 'void'
  | 'conveyor';

export interface PlatformDef {
  id: string;
  position: Vector3D;
  size: Vector3D;
  materialType: PlatformMaterialType;
  friction?: number;
  isHazard?: boolean;
  hazardType?: 'lava' | 'water' | 'spikes' | 'void_acid';
  isSquishy?: boolean;
  squishyBounce?: number;
  squishyColor?: string;
  conveyorVelocity?: Vector3D;
  movementDelta?: Vector3D;
  movementSpeed?: number;
}

export interface AbsorbableObjectDef {
  id: string;
  type: AbsorbableType;
  position: Vector3D;
  scale?: number;
}

export type MechanismType =
  | 'pressure_plate'
  | 'electric_switch'
  | 'heat_switch'
  | 'magnetic_switch'
  | 'ice_barrier'
  | 'fire_vine'
  | 'wind_vent'
  | 'magnetic_platform'
  | 'spring_pad'
  | 'teleporter'
  | 'metal_crate';

export interface MechanismDef {
  id: string;
  type: MechanismType;
  position: Vector3D;
  size?: Vector3D;
  targetMechanismId?: string;
  targetPosition?: Vector3D;
  requiredAbility?: ActiveAbilityId;
  requiredMass?: number;
  isActive?: boolean;
}

export interface DestructibleDef {
  id: string;
  position: Vector3D;
  size: Vector3D;
  type: 'wood' | 'cracked_stone' | 'ice' | 'reinforced_metal';
  broken?: boolean;
}

export interface DoorDef {
  id: string;
  position: Vector3D;
  size: Vector3D;
  isOpen?: boolean;
  openAxis?: 'y' | 'x' | 'z';
  openDistance?: number;
}

export interface StarCollectibleDef {
  id: string;
  position: Vector3D;
}

export type EnemyType =
  | 'patrol_slime'
  | 'ember_wisp'
  | 'frost_turret'
  | 'volt_drone'
  | 'void_sentinel';

export interface EnemyDef {
  id: string;
  type: EnemyType;
  position: Vector3D;
  patrolDelta?: Vector3D;
  speed?: number;
  radius?: number;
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
  timePar: number;
  platforms: PlatformDef[];
  absorbables: AbsorbableObjectDef[];
  mechanisms?: MechanismDef[];
  destructibles?: DestructibleDef[];
  doors?: DoorDef[];
  enemies?: EnemyDef[];
  stars: StarCollectibleDef[];
  isBossArena?: boolean;
}

export type WorldTheme =
  | 'meadows'
  | 'frozen'
  | 'factory'
  | 'volcanic'
  | 'magnetic'
  | 'sky'
  | 'quantum'
  | 'cosmic';

export interface WorldDef {
  id: number;
  name: string;
  theme: WorldTheme;
  tagline?: string;
  description?: string;
  color?: string;
  primaryColor?: string;
  skyColor: string;
  groundColor?: string;
  ambientColor?: string;
  levels: LevelDef[];
}

export type WeatherType = 'clear' | 'wind_gust' | 'snow_flurry' | 'heavy_fog' | 'thermal_updraft';

export interface WeatherInfo {
  type: WeatherType;
  name: string;
  description: string;
  icon: string;
  wind: Vector3D;
  fogNear: number;
  fogFar: number;
  intensity: number;
  gameplayHint?: string;
}

export interface GhostFrame {
  t: number;
  x: number;
  y: number;
  z: number;
  ability: ActiveAbilityId;
}

export interface CustomLevelSlot {
  id: string;
  name: string;
  updatedAt: string;
  level: LevelDef;
}

export interface SaveProgress {
  completedLevels: Record<string, { stars: number; bestTime: number }>;
  unlockedEvolutions: ActiveAbilityId[];
  totalStars: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
}

export type GameView =
  | 'menu'
  | 'playing'
  | 'paused'
  | 'level_complete'
  | 'level_select'
  | 'codex'
  | 'sandbox'
  | 'achievements'
  | 'daily_challenge'
  | 'wardrobe'
  | 'boss_select'
  | 'boss_battle'
  | 'endless_runner'
  | 'level_editor'
  | 'how_to_play';
