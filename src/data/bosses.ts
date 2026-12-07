/**
 * Blob Evolution - Boss Battles Database
 * Colossal multi-phase 3D boss encounters requiring strategic evolution abilities.
 */

export interface BossAttackPattern {
  name: string;
  warningDuration: number;
  duration: number;
  description: string;
  requiredAbilityToEvade: string;
}

export interface BossDef {
  id: string;
  name: string;
  worldId: number;
  title: string;
  subtitle: string;
  maxHealth: number;
  arenaSize: { x: number; y: number; z: number };
  color: string;
  emissiveColor: string;
  weaknessHint: string;
  phases: {
    phase: number;
    description: string;
    vulnerabilityTrigger: string; // e.g. "Melt cryo towers with Fire"
    attacks: BossAttackPattern[];
  }[];
}

export const BOSSES: Record<string, BossDef> = {
  cryo_goliath: {
    id: 'cryo_goliath',
    name: 'Cryo-Goliath',
    worldId: 2,
    title: 'Titan of the Frozen Trench',
    subtitle: 'Sub-Zero Armored Juggernaut',
    maxHealth: 3,
    arenaSize: { x: 28, y: 12, z: 28 },
    color: '#06b6d4',
    emissiveColor: '#0284c7',
    weaknessHint: 'Absorb Fire to melt the cryo cooling coils, then Titan Smash his core!',
    phases: [
      {
        phase: 1,
        description: 'Cryo-Goliath stomps the floor, turning all surfaces into zero-friction ice.',
        vulnerabilityTrigger: 'Short-circuit the electric heat generator to melt his left ice shield.',
        attacks: [
          {
            name: 'Glacial Shockwave',
            warningDuration: 1.2,
            duration: 0.8,
            description: 'Stomps the ground, sending a freezing shockwave ring.',
            requiredAbilityToEvade: 'spring',
          },
        ],
      },
      {
        phase: 2,
        description: 'Cryo-Goliath summons floating ice shards that rain down on the arena.',
        vulnerabilityTrigger: 'Use Fire or Superconductor to ignite both perimeter pylons.',
        attacks: [
          {
            name: 'Blizzard Hailstorm',
            warningDuration: 1.5,
            duration: 2.0,
            description: 'Rains sharp icicles from the ceiling.',
            requiredAbilityToEvade: 'rubber',
          },
        ],
      },
      {
        phase: 3,
        description: 'Total Flash Freeze: The arena becomes completely frictionless.',
        vulnerabilityTrigger: 'Direct Titan Smash or Thermo Vapor strike to exposed central chest core.',
        attacks: [
          {
            name: 'Absolute Zero Frost Breath',
            warningDuration: 1.0,
            duration: 2.5,
            description: 'Sweeps a continuous cone of ice across the stage.',
            requiredAbilityToEvade: 'spring',
          },
        ],
      },
    ],
  },
  ignis_rex: {
    id: 'ignis_rex',
    name: 'Ignis Rex',
    worldId: 4,
    title: 'Sovereign of the Volcanic Core',
    subtitle: 'Molten Basalt Serpent',
    maxHealth: 3,
    arenaSize: { x: 32, y: 14, z: 32 },
    color: '#ef4444',
    emissiveColor: '#f97316',
    weaknessHint: 'Use Magma Bounce to traverse lava waves, then Metal smash his hardened obsidian plates!',
    phases: [
      {
        phase: 1,
        description: 'Ignis Rex submerges into the central magma sea and shoots molten boulders.',
        vulnerabilityTrigger: 'Slam heavy Metal onto the cooling geyser switch.',
        attacks: [
          {
            name: 'Magma Eruption',
            warningDuration: 1.0,
            duration: 1.5,
            description: 'Volcanic geysers erupt beneath the player.',
            requiredAbilityToEvade: 'fire',
          },
        ],
      },
      {
        phase: 2,
        description: 'The lava level rises, flooding outer platforms.',
        vulnerabilityTrigger: 'Bounce across fiery rubber walls to reach the top cooling conduit.',
        attacks: [
          {
            name: 'Lava Tsunami',
            warningDuration: 1.5,
            duration: 2.0,
            description: 'A wall of liquid magma sweeps across the floor.',
            requiredAbilityToEvade: 'magma_bounce',
          },
        ],
      },
      {
        phase: 3,
        description: 'Enraged inferno rampage: Ignis Rex charges directly across the arena.',
        vulnerabilityTrigger: 'Lure the charge into an obsidian pillar, then perform Titan Smash on his head.',
        attacks: [
          {
            name: 'Pyroclastic Charge',
            warningDuration: 0.8,
            duration: 1.2,
            description: 'High-speed headlong ram.',
            requiredAbilityToEvade: 'spring',
          },
        ],
      },
    ],
  },
  aetherion: {
    id: 'aetherion',
    name: 'Aetherion',
    worldId: 6,
    title: 'The Tempest Sovereign',
    subtitle: 'Emperor of the Celestial Void',
    maxHealth: 3,
    arenaSize: { x: 36, y: 20, z: 36 },
    color: '#8b5cf6',
    emissiveColor: '#38bdf8',
    weaknessHint: 'Soar into updrafts with Sky Glider, pull magnetic lodestone anchors, and discharge electric strikes!',
    phases: [
      {
        phase: 1,
        description: 'Aetherion circles high above in the clouds, creating updraft vortexes.',
        vulnerabilityTrigger: 'Ride wind vents with Feather or Sky Glider to strike his crown.',
        attacks: [
          {
            name: 'Cyclone Vortex',
            warningDuration: 1.2,
            duration: 2.0,
            description: 'Tornado winds that push blobs off platforms.',
            requiredAbilityToEvade: 'metal',
          },
        ],
      },
      {
        phase: 2,
        description: 'Summons electrified storm clouds that discharge lightning bolts.',
        vulnerabilityTrigger: 'Conduct lightning via Electric form into the four corner pylon rods.',
        attacks: [
          {
            name: 'Chain Lightning',
            warningDuration: 1.0,
            duration: 1.5,
            description: 'Lightning strikes tracking the player.',
            requiredAbilityToEvade: 'superconductor',
          },
        ],
      },
      {
        phase: 3,
        description: 'Reverses gravity periodically, tossing platforms into the sky.',
        vulnerabilityTrigger: 'Anchor with Graviton Lodestone and deliver the decisive aerial plunge.',
        attacks: [
          {
            name: 'Celestial Nova',
            warningDuration: 1.4,
            duration: 3.0,
            description: 'Massive gravity collapse shockwave.',
            requiredAbilityToEvade: 'graviton',
          },
        ],
      },
    ],
  },
};
