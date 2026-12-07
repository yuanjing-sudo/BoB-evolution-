/**
 * Blob Evolution - Evolutions and Combinations Registry
 */

import { EvolutionDefinition, CombinationDefinition, EvolutionId, CombinationId } from '../types/game';

export const BASE_PHYSICS = {
  speedMultiplier: 1.0,
  jumpForce: 13.5,
  mass: 1.0,
  friction: 0.88,
  bounciness: 0.25,
  gravityScale: 1.0,
  glideFactor: 0.0,
  canBreakWeakWalls: false,
  canSlideOnWater: false,
  immuneToLava: false,
  powerCircuits: false,
  attractMetal: false,
  wallBounce: false,
};

export const EVOLUTIONS: Record<EvolutionId, EvolutionDefinition> = {
  normal: {
    id: 'normal',
    name: 'Jelly Blob',
    badge: 'Standard',
    title: 'The Living Primordial Slime',
    description: 'A cute, elastic living blob with balanced movement and natural curiosity.',
    lore: 'Born in the glowing crystalline dew of Green Meadows, this gentle organism possesses the rare cellular trait of adaptive environmental assimilation.',
    absorbItemName: 'Default Form',
    color: '#38bdf8', // Vibrant Cyan
    secondaryColor: '#ec4899', // Pink
    emissiveColor: '#0284c7',
    iconName: 'Smile',
    keyStrengths: ['Balanced agility', 'Squishy elasticity', 'Universal absorption compatibility'],
    weakness: 'Standard physical limitations',
    modifiers: { ...BASE_PHYSICS },
  },
  spring: {
    id: 'spring',
    name: 'Spring Blob',
    badge: 'Super Jump',
    title: 'High-Altitude Leaper',
    description: 'Coiled with kinetic tension. Unleashes extraordinary vertical jumps to reach towering ledges.',
    lore: 'Infused with compressed alloy spring mechanics, its cellular structure acts as a biological trampoline.',
    absorbItemName: 'Coiled Spring',
    color: '#f59e0b', // Amber / Gold
    secondaryColor: '#fef08a',
    emissiveColor: '#d97706',
    iconName: 'ArrowUpCircle',
    keyStrengths: ['+80% Jump Height', 'Bounce off bounce pads', 'High platform traversal'],
    weakness: 'Harder to steer with precision mid-leap',
    modifiers: {
      ...BASE_PHYSICS,
      jumpForce: 21.5,
      bounciness: 0.65,
      speedMultiplier: 1.05,
    },
  },
  metal: {
    id: 'metal',
    name: 'Metal Blob',
    badge: 'Heavy Mass',
    title: 'Ironclad Juggernaut',
    description: 'Dense and heavy. Capable of shattering cracked stone barriers, pressing heavy plates, and resisting wind.',
    lore: 'Hardened by forged iron ores, this dense form anchors firmly to the ground and shatters fragile obstacles.',
    absorbItemName: 'Iron Anvil / Ingot',
    color: '#94a3b8', // Silver Slate
    secondaryColor: '#475569',
    emissiveColor: '#334155',
    iconName: 'Shield',
    keyStrengths: ['Heavy mass activates heavy plates', 'Crushes weak barriers', 'Immune to wind gusts'],
    weakness: 'Lower jump height and heavier inertia',
    modifiers: {
      ...BASE_PHYSICS,
      mass: 3.5,
      jumpForce: 8.5,
      friction: 0.94,
      canBreakWeakWalls: true,
      speedMultiplier: 0.85,
    },
  },
  ice: {
    id: 'ice',
    name: 'Ice Blob',
    badge: 'Zero Friction',
    title: 'Glacial Skater',
    description: 'Ultra-smooth and frictionless. Slides at rapid velocity and glides effortlessly across water hazards.',
    lore: 'Frozen crystal lattices lower surface drag to near zero, freezing the moisture below to create instant ice trails.',
    absorbItemName: 'Glacial Crystal',
    color: '#67e8f9', // Cyan Ice
    secondaryColor: '#e0f2fe',
    emissiveColor: '#06b6d4',
    iconName: 'Snowflake',
    keyStrengths: ['Ultra low friction slide', 'Skates over water hazards', 'High drift velocity'],
    weakness: 'Requires counter-steering to brake',
    modifiers: {
      ...BASE_PHYSICS,
      friction: 0.04,
      speedMultiplier: 1.35,
      canSlideOnWater: true,
      bounciness: 0.15,
    },
  },
  rubber: {
    id: 'rubber',
    name: 'Rubber Blob',
    badge: 'Ricochet',
    title: 'Kinetic Bouncer',
    description: 'Hyper-elastic polymer body. Ricochets off vertical walls and absorbs heavy landing impacts without slowing.',
    lore: 'Synthesized from natural rubber latex, impacts are converted into forward ricochet momentum.',
    absorbItemName: 'Rubber Sphere',
    color: '#a3e635', // Neon Lime
    secondaryColor: '#facc15',
    emissiveColor: '#65a30d',
    iconName: 'Maximize2',
    keyStrengths: ['Wall bounce and ricochet jumps', 'High elasticity', 'Smooth impact absorption'],
    weakness: 'Can bounce uncontrollably in tight corridors',
    modifiers: {
      ...BASE_PHYSICS,
      bounciness: 0.88,
      wallBounce: true,
      speedMultiplier: 1.15,
      jumpForce: 15.0,
    },
  },
  electric: {
    id: 'electric',
    name: 'Electric Blob',
    badge: 'Circuit Power',
    title: 'Volt Conductor',
    description: 'Radiating ionized energy. Powers deactivated generators, opens electric blast gates, and sparks circuits.',
    lore: 'Capacitive charge stored in the core allows the blob to bridge broken electrical circuits seamlessly.',
    absorbItemName: 'Spark Battery',
    color: '#eab308', // Electric Yellow
    secondaryColor: '#38bdf8',
    emissiveColor: '#ca8a04',
    iconName: 'Zap',
    keyStrengths: ['Powers electric switches & doors', 'Agile ionized acceleration', 'Spark aura'],
    weakness: 'Discharges quickly when touching water',
    modifiers: {
      ...BASE_PHYSICS,
      speedMultiplier: 1.25,
      powerCircuits: true,
    },
  },
  fire: {
    id: 'fire',
    name: 'Fire Blob',
    badge: 'Heat Immune',
    title: 'Molten Core',
    description: 'Blazing with thermal radiance. Walks through molten lava unscathed and melts blocking ice barriers.',
    lore: 'Superheated magma pulses through the mantle, generating thermal shields and illuminating dark caverns.',
    absorbItemName: 'Magma Torch',
    color: '#f97316', // Fiery Orange
    secondaryColor: '#ef4444',
    emissiveColor: '#ea580c',
    iconName: 'Flame',
    keyStrengths: ['Immune to lava & flame traps', 'Melts ice blocks on touch', 'Illuminates dark caves'],
    weakness: 'Extinguished in deep water pools',
    modifiers: {
      ...BASE_PHYSICS,
      immuneToLava: true,
      speedMultiplier: 1.1,
    },
  },
  feather: {
    id: 'feather',
    name: 'Feather Blob',
    badge: 'Glide & Float',
    title: 'Zephyr Glider',
    description: 'Feather-light mass and aerodynamic buoyancy. Floats gracefully across vast chasms and rides updrafts.',
    lore: 'Fluffy plumage and low density allow it to catch thermal drafts and glide gently without fall impact.',
    absorbItemName: 'Golden Feather',
    color: '#c084fc', // Lilac / Sky Violet
    secondaryColor: '#fdf4ff',
    emissiveColor: '#9333ea',
    iconName: 'Feather',
    keyStrengths: ['Gentle floating glide (Hold Space)', 'Rises on wind air vents', 'Zero fall damage'],
    weakness: 'Too light to trigger heavy pressure plates',
    modifiers: {
      ...BASE_PHYSICS,
      gravityScale: 0.38,
      glideFactor: 0.85,
      jumpForce: 14.0,
      mass: 0.4,
    },
  },
  magnetic: {
    id: 'magnetic',
    name: 'Magnetic Blob',
    badge: 'Lodestone',
    title: 'Ferro Attractor',
    description: 'Polar magnetic field. Attracts metallic shards from distance, pulls movable metal platforms, and locks to rails.',
    lore: 'Natural neodymium polarity pulls distant metallic minerals and controls magnetic levitation devices.',
    absorbItemName: 'Horseshoe Magnet',
    color: '#6366f1', // Indigo Purple
    secondaryColor: '#ec4899',
    emissiveColor: '#4f46e5',
    iconName: 'Compass',
    keyStrengths: ['Attracts distant metal collectibles', 'Pulls movable magnetic bridges', 'Magnetic switch interaction'],
    weakness: 'Affected by external electromagnetic fields',
    modifiers: {
      ...BASE_PHYSICS,
      attractMetal: true,
      speedMultiplier: 1.1,
    },
  },
};

export const COMBINATIONS: Record<CombinationId, CombinationDefinition> = {
  titan_smash: {
    id: 'titan_smash',
    name: 'Titan Smash',
    title: 'Colossal Impact',
    requires: ['spring', 'metal'],
    description: 'Combines the extreme jump height of Spring with the crushing density of Metal.',
    specialAbility: 'Giant high jump followed by a ground-pound impact that shatters reinforced walls.',
    color: '#e11d48', // Rose Red
    secondaryColor: '#64748b',
    emissiveColor: '#be123c',
    modifiers: {
      ...BASE_PHYSICS,
      mass: 4.0,
      jumpForce: 20.0,
      canBreakWeakWalls: true,
      bounciness: 0.35,
    },
  },
  superconductor: {
    id: 'superconductor',
    name: 'Superconductor',
    title: 'Hyper-Velocity Surge',
    requires: ['ice', 'electric'],
    description: 'Combines the zero-friction glide of Ice with the lightning power of Electric.',
    specialAbility: 'Near-infinite velocity glide leaving an electrified trail that powers entire circuit networks.',
    color: '#06b6d4', // Cyan Electric
    secondaryColor: '#facc15',
    emissiveColor: '#0891b2',
    modifiers: {
      ...BASE_PHYSICS,
      friction: 0.02,
      speedMultiplier: 1.7,
      powerCircuits: true,
      canSlideOnWater: true,
    },
  },
  magma_bounce: {
    id: 'magma_bounce',
    name: 'Magma Bounce',
    title: 'Volcanic Ricochet',
    requires: ['fire', 'rubber'],
    description: 'Combines the thermal immunity of Fire with the wall-ricochet elasticity of Rubber.',
    specialAbility: 'Bounces violently off lava walls and molten ceilings without taking thermal damage.',
    color: '#ea580c', // Bright Orange
    secondaryColor: '#84cc16',
    emissiveColor: '#c2410c',
    modifiers: {
      ...BASE_PHYSICS,
      immuneToLava: true,
      wallBounce: true,
      bounciness: 0.94,
      speedMultiplier: 1.25,
      jumpForce: 16.0,
    },
  },
  graviton: {
    id: 'graviton',
    name: 'Graviton Lodestone',
    title: 'Gravity Singularity',
    requires: ['magnetic', 'metal'],
    description: 'Combines Magnetic polarity with Metal mass to create a localized gravitational core.',
    specialAbility: 'Pulls heavy magnetic platforms from extreme range and anchors firmly on any surface.',
    color: '#7c3aed', // Royal Violet
    secondaryColor: '#94a3b8',
    emissiveColor: '#6d28d9',
    modifiers: {
      ...BASE_PHYSICS,
      mass: 4.2,
      attractMetal: true,
      canBreakWeakWalls: true,
      jumpForce: 9.5,
    },
  },
  sky_glider: {
    id: 'sky_glider',
    name: 'Sky Glider',
    title: 'Stratosphere Soarer',
    requires: ['feather', 'spring'],
    description: 'Combines the spring leap with aerodynamic gliding for effortless long-distance flight.',
    specialAbility: 'Launches sky-high into the air, followed by prolonged controlled horizontal flight.',
    color: '#38bdf8', // Sky Blue
    secondaryColor: '#f472b6',
    emissiveColor: '#0284c7',
    modifiers: {
      ...BASE_PHYSICS,
      jumpForce: 24.0,
      gravityScale: 0.3,
      glideFactor: 0.92,
      speedMultiplier: 1.2,
    },
  },
  thermo_vapor: {
    id: 'thermo_vapor',
    name: 'Thermo Vapor',
    title: 'Steam Jet Alchemist',
    requires: ['fire', 'ice'],
    description: 'Combines extreme hot and cold to generate pressurized steam jets and rapid temperature control.',
    specialAbility: 'Emits a boiling steam cloud that melts ice, cools lava, and propels the blob across hazards.',
    color: '#f43f5e', // Hot pink / steam
    secondaryColor: '#a5f3fc',
    emissiveColor: '#e11d48',
    modifiers: {
      ...BASE_PHYSICS,
      immuneToLava: true,
      canSlideOnWater: true,
      speedMultiplier: 1.3,
      jumpForce: 15.5,
    },
  },
};

/**
 * Checks if combining two abilities produces a recognized combination
 */
export function findCombination(a: EvolutionId, b: EvolutionId): CombinationDefinition | null {
  if (a === b || a === 'normal' || b === 'normal') return null;

  for (const combo of Object.values(COMBINATIONS)) {
    const [reqA, reqB] = combo.requires;
    if ((reqA === a && reqB === b) || (reqA === b && reqB === a)) {
      return combo;
    }
  }
  return null;
}
