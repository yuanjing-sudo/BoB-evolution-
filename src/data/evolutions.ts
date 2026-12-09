/**
 * Blob Evolution - Evolution & Combination Catalog
 * 8 Primary Evolutions, 6 Dual Combinations, and Unified Ability lookup across all 23 forms.
 */

import {
  EvolutionId,
  EvolutionDefinition,
  CombinationId,
  CombinationDefinition,
  ActiveAbilityId,
  PhysicsModifiers,
  LegendaryId,
  TriFusionId,
} from '../types/game';
import { LEGENDARY_EVOLUTIONS, TRI_FUSIONS } from './legendaryEvolutions';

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

export const EVOLUTIONS: Record<EvolutionId, EvolutionDefinition> = {
  normal: {
    id: 'normal',
    name: 'Normal Blob',
    badge: 'Base Form',
    title: 'The Original Living Jelly',
    description: 'Smooth, balanced, and endlessly curious. Absorbs materials from the world to unlock transformative new physics.',
    lore: 'Born from primordial nutrient gel, it possesses an infinitely adaptable cellular membrane.',
    absorbItemName: 'Base Nucleus',
    color: '#38bdf8',
    secondaryColor: '#ec4899',
    emissiveColor: '#0284c7',
    iconName: 'Droplet',
    keyStrengths: ['Balanced speed & traction', 'Reliable precision jumps', 'Universal absorption capacity'],
    weakness: 'Lacks specialized traversal powers',
    modifiers: { ...BASE_PHYSICS },
  },
  spring: {
    id: 'spring',
    name: 'Spring Blob',
    badge: 'Acrobat',
    title: 'Elastic Kinetic Core',
    description: 'Absorbed helical torsion springs. Capable of reaching soaring heights and activating mechanical launch pads.',
    lore: 'Kinetic potential compresses inside its coiled core before erupting upward in colossal leaps.',
    absorbItemName: 'Coil Spring',
    color: '#f59e0b',
    secondaryColor: '#fef3c7',
    emissiveColor: '#d97706',
    iconName: 'ArrowUpCircle',
    keyStrengths: ['Massive vertical leap force', 'Amplified rebound on bounce pads', 'Clears steep cliff tiers'],
    weakness: 'High jump altitude leaves you briefly exposed in mid-air',
    modifiers: {
      ...BASE_PHYSICS,
      jumpForce: 21.5,
      bounciness: 0.35,
      speedMultiplier: 1.08,
    },
  },
  metal: {
    id: 'metal',
    name: 'Metal Blob',
    badge: 'Juggernaut',
    title: 'Polished Ironclad',
    description: 'Dense liquid alloy. Anchors against fierce winds, depresses heavy switches, and smashes through wood & cracked walls.',
    lore: 'Forged from cold-rolled anvil steel, its mass triples instantly while retaining gelatinous articulation.',
    absorbItemName: 'Forged Anvil',
    color: '#94a3b8',
    secondaryColor: '#e2e8f0',
    emissiveColor: '#475569',
    iconName: 'Shield',
    keyStrengths: ['Breaks weak wood & stone walls', 'Locks heavy pressure plates', 'Immune to wind gusts'],
    weakness: 'Heavy density limits vertical jump height',
    modifiers: {
      ...BASE_PHYSICS,
      mass: 3.5,
      jumpForce: 11.2,
      speedMultiplier: 0.85,
      canBreakWeakWalls: true,
    },
  },
  ice: {
    id: 'ice',
    name: 'Ice Blob',
    badge: 'Cryo Skater',
    title: 'Sub-Zero Crystalline',
    description: 'Stripped of surface friction to rocket across platforms and skim cleanly over water hazards without sinking.',
    lore: 'Maintains a razor-thin frost glaze underneath its belly, freezing the surface tension of liquids.',
    absorbItemName: 'Glacial Crystal',
    color: '#22d3ee',
    secondaryColor: '#ecfeff',
    emissiveColor: '#06b6d4',
    iconName: 'Snowflake',
    keyStrengths: ['Walk & glide safely over water', 'Fast momentum conservation', 'Douses Ember Wisps'],
    weakness: 'Low friction makes stopping on tight edges tricky',
    modifiers: {
      ...BASE_PHYSICS,
      friction: 0.08,
      speedMultiplier: 1.38,
      canSlideOnWater: true,
    },
  },
  rubber: {
    id: 'rubber',
    name: 'Rubber Blob',
    badge: 'Ricochet',
    title: 'Super-Elastic Vulcanite',
    description: 'Rebounds crisply off walls and canyon cliffs to perform high-energy pinball wall ricochets.',
    lore: 'Cross-linked natural vulcanized polymers turn every collision wall into a launchpad.',
    absorbItemName: 'Bouncy Polymer Sphere',
    color: '#ec4899',
    secondaryColor: '#fce7f3',
    emissiveColor: '#db2777',
    iconName: 'Maximize2',
    keyStrengths: ['Energetic wall-bounce ricochets', 'Automated vertical rebound', 'Nimble air agility'],
    weakness: 'Hard to settle still on sloped or bouncy surfaces',
    modifiers: {
      ...BASE_PHYSICS,
      bounciness: 0.85,
      wallBounce: true,
      jumpForce: 16.5,
      speedMultiplier: 1.12,
    },
  },
  electric: {
    id: 'electric',
    name: 'Electric Blob',
    badge: 'Conductor',
    title: 'Living Tesla Sphere',
    description: 'Crackling plasma node. Energizes electrical wall switches, short-circuits Volt Drones, and boosts dash tempo.',
    lore: 'Millions of arcing micro-sparks orbit within its translucent plasma sheath.',
    absorbItemName: 'High-Voltage Capacitor',
    color: '#eab308',
    secondaryColor: '#fef9c3',
    emissiveColor: '#ca8a04',
    iconName: 'Zap',
    keyStrengths: ['Activates electrical circuit switches', 'Short-circuits Volt Drones', 'High sprint speed'],
    weakness: 'Light mass provides no barrier-smashing strength',
    modifiers: {
      ...BASE_PHYSICS,
      speedMultiplier: 1.28,
      powerCircuits: true,
    },
  },
  fire: {
    id: 'fire',
    name: 'Fire Blob',
    badge: 'Pyro Core',
    title: 'Molten Magma Spirit',
    description: 'Walks unscathed over molten lava, melts frozen ice blocks, disables Frost Turrets, and activates Heat Switches.',
    lore: 'Contains a miniaturized geothermal ember heart burning peacefully at 1,800 degrees.',
    absorbItemName: 'Ember Orb',
    color: '#f97316',
    secondaryColor: '#fef08a',
    emissiveColor: '#ea580c',
    iconName: 'Flame',
    keyStrengths: ['Immune to magma & lava', 'Melts solid ice barricades', 'Clears thick fog sightlines'],
    weakness: 'Water hazards extinguish & reset standard Fire form',
    modifiers: {
      ...BASE_PHYSICS,
      immuneToLava: true,
      speedMultiplier: 1.15,
    },
  },
  feather: {
    id: 'feather',
    name: 'Feather Blob',
    badge: 'Aviator',
    title: 'Stratosphere Drifter',
    description: 'Reduced mass catches rising air vents and lets you glide smoothly across vast chasms by holding Jump.',
    lore: 'Woven aerodynamic plumage halves gravitational pull to turn every cliff into a runway.',
    absorbItemName: 'Golden Plume',
    color: '#c084fc',
    secondaryColor: '#fdf4ff',
    emissiveColor: '#9333ea',
    iconName: 'Feather',
    keyStrengths: ['Low-descent gliding (Hold Space)', 'Rides vertical wind vents skyward', 'Extended air control'],
    weakness: 'Too light to depress heavy plates or resist strong gusts',
    modifiers: {
      ...BASE_PHYSICS,
      gravityScale: 0.42,
      glideFactor: 0.88,
      jumpForce: 14.5,
      mass: 0.4,
    },
  },
  magnetic: {
    id: 'magnetic',
    name: 'Magnetic Blob',
    badge: 'Lodestone',
    title: 'Ferro Attractor',
    description: 'Emits a broad magnetic field pulling distant stars toward you, dragging heavy iron crates, and unlocking magnetic relays.',
    lore: 'Synchronized neodymium poles tether distant ferromagnetic cargo without physical contact.',
    absorbItemName: 'Horseshoe Magnet',
    color: '#6366f1',
    secondaryColor: '#ec4899',
    emissiveColor: '#4f46e5',
    iconName: 'Compass',
    keyStrengths: ['Pulls heavy Iron Cargo Crates', 'Attracts distant Star Fragments', 'Triggers Magnetic Switches'],
    weakness: 'Moderate jump height without Spring infusion',
    modifiers: {
      ...BASE_PHYSICS,
      attractMetal: true,
      magnetRange: 11.0,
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
    description: 'Unites Spring leap velocity with armored Iron mass to smash through even Reinforced Metal bulkheads.',
    specialAbility: 'Ground-Pound Shockwave & Reinforced Armor Breaker.',
    color: '#e11d48',
    secondaryColor: '#64748b',
    emissiveColor: '#be123c',
    modifiers: {
      ...BASE_PHYSICS,
      mass: 4.0,
      jumpForce: 20.5,
      canBreakWeakWalls: true,
      bounciness: 0.35,
    },
  },
  superconductor: {
    id: 'superconductor',
    name: 'Superconductor',
    title: 'Hyper-Velocity Surge',
    requires: ['ice', 'electric'],
    description: 'Eliminates resistance entirely, skating over water at extreme velocity while energizing electrical relays.',
    specialAbility: 'Zero-Resistance Lightning Skate.',
    color: '#06b6d4',
    secondaryColor: '#facc15',
    emissiveColor: '#0891b2',
    modifiers: {
      ...BASE_PHYSICS,
      friction: 0.03,
      speedMultiplier: 1.72,
      powerCircuits: true,
      canSlideOnWater: true,
    },
  },
  magma_bounce: {
    id: 'magma_bounce',
    name: 'Magma Bounce',
    title: 'Volcanic Pinball',
    requires: ['fire', 'rubber'],
    description: 'Thermally shielded rubber polymers bounce effortlessly off canyon walls above rivers of magma.',
    specialAbility: 'Lava Immunity + Wall Ricochet.',
    color: '#fb923c',
    secondaryColor: '#f472b6',
    emissiveColor: '#ea580c',
    modifiers: {
      ...BASE_PHYSICS,
      bounciness: 0.88,
      wallBounce: true,
      immuneToLava: true,
      jumpForce: 17.5,
    },
  },
  graviton: {
    id: 'graviton',
    name: 'Graviton Blob',
    title: 'Ferromagnetic Core',
    requires: ['magnetic', 'metal'],
    description: 'Heavy armored core amplifying magnetic pull range to 14m for effortless cargo-crate puzzle control.',
    specialAbility: 'Amplified 14m Crate Tractor Beam & Wall Breaker.',
    color: '#4f46e5',
    secondaryColor: '#cbd5e1',
    emissiveColor: '#3730a3',
    modifiers: {
      ...BASE_PHYSICS,
      mass: 3.6,
      attractMetal: true,
      magnetRange: 14.0,
      canBreakWeakWalls: true,
    },
  },
  sky_glider: {
    id: 'sky_glider',
    name: 'Sky Glider',
    title: 'Zephyr Acrobat',
    requires: ['feather', 'spring'],
    description: 'Propels sky-high vertical launches directly into effortless high-altitude gliding.',
    specialAbility: 'Stratospheric Leap & Feather Glide.',
    color: '#38bdf8',
    secondaryColor: '#e879f9',
    emissiveColor: '#0284c7',
    modifiers: {
      ...BASE_PHYSICS,
      gravityScale: 0.32,
      glideFactor: 0.92,
      jumpForce: 22.5,
      speedMultiplier: 1.25,
      mass: 0.45,
    },
  },
  electromagnet: {
    id: 'electromagnet',
    name: 'Electromagnet',
    title: 'Polarity Dynamo',
    requires: ['electric', 'magnetic'],
    description: 'Powered solenoid simultaneously triggers both Electric and Magnetic relays while pulling crates.',
    specialAbility: 'Dual Circuit + Magnet Relay Overload.',
    color: '#a855f7',
    secondaryColor: '#facc15',
    emissiveColor: '#7e22ce',
    modifiers: {
      ...BASE_PHYSICS,
      attractMetal: true,
      magnetRange: 12.0,
      powerCircuits: true,
      speedMultiplier: 1.32,
    },
  },
};

export function findCombination(a: EvolutionId, b: EvolutionId): CombinationDefinition | null {
  for (const combo of Object.values(COMBINATIONS)) {
    const [r1, r2] = combo.requires;
    if ((r1 === a && r2 === b) || (r1 === b && r2 === a)) {
      return combo;
    }
  }
  return null;
}

export interface UnifiedAbilityMeta {
  id: ActiveAbilityId;
  name: string;
  title: string;
  description: string;
  color: string;
  secondaryColor: string;
  emissiveColor: string;
  tier: 'base' | 'fusion' | 'legendary' | 'trifusion';
  modifiers: PhysicsModifiers;
}

export function getAbilityMeta(id: ActiveAbilityId): UnifiedAbilityMeta {
  if (id in EVOLUTIONS) {
    const e = EVOLUTIONS[id as EvolutionId];
    return { id: e.id, name: e.name, title: e.title, description: e.description, color: e.color, secondaryColor: e.secondaryColor, emissiveColor: e.emissiveColor, tier: 'base', modifiers: e.modifiers };
  }
  if (id in COMBINATIONS) {
    const c = COMBINATIONS[id as CombinationId];
    return { id: c.id, name: c.name, title: c.title, description: c.description, color: c.color, secondaryColor: c.secondaryColor, emissiveColor: c.emissiveColor, tier: 'fusion', modifiers: c.modifiers };
  }
  if (id in LEGENDARY_EVOLUTIONS) {
    const l = LEGENDARY_EVOLUTIONS[id as LegendaryId];
    return { id: l.id, name: l.name, title: l.title, description: l.description, color: l.color, secondaryColor: l.secondaryColor, emissiveColor: l.emissiveColor, tier: 'legendary', modifiers: l.modifiers };
  }
  if (id in TRI_FUSIONS) {
    const t = TRI_FUSIONS[id as TriFusionId];
    return { id: t.id, name: t.name, title: t.title, description: t.description, color: t.color, secondaryColor: t.secondaryColor, emissiveColor: t.emissiveColor, tier: 'trifusion', modifiers: t.modifiers };
  }
  const fallback = EVOLUTIONS.normal;
  return { id: 'normal', name: fallback.name, title: fallback.title, description: fallback.description, color: fallback.color, secondaryColor: fallback.secondaryColor, emissiveColor: fallback.emissiveColor, tier: 'base', modifiers: fallback.modifiers };
}
