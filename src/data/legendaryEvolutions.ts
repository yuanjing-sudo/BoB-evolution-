/**
 * Blob Evolution - Legendary Evolutions and Secret Tri-Fusions
 * Expands the biological taxonomy with 6 Rare Legendary forms and 8 Secret Tri-Fusions.
 */

import { PhysicsModifiers, ActiveAbilityId } from '../types/game';
import { BASE_PHYSICS } from './evolutions';

export interface LegendaryEvolutionDef {
  id: string;
  name: string;
  rarity: 'Legendary' | 'Mythic' | 'Cosmic';
  title: string;
  description: string;
  recipeHint: string;
  color: string;
  secondaryColor: string;
  emissiveColor: string;
  specialSkill: string;
  modifiers: PhysicsModifiers;
}

export const LEGENDARY_EVOLUTIONS: Record<string, LegendaryEvolutionDef> = {
  plasma: {
    id: 'plasma',
    name: 'Plasma Blob',
    rarity: 'Legendary',
    title: 'Fourth State of Matter',
    description: 'Superheated ionized gas pulsing at stellar temperatures. Capable of instantaneous laser dashes.',
    recipeHint: 'Infuse high-voltage electrical current into an active thermal magma core.',
    color: '#818cf8', // Indigo Neon
    secondaryColor: '#f43f5e',
    emissiveColor: '#6366f1',
    specialSkill: 'Laser Dash: Pierces through electrical energy barriers and ignites conductive relays.',
    modifiers: {
      ...BASE_PHYSICS,
      speedMultiplier: 1.6,
      jumpForce: 17.0,
      powerCircuits: true,
      immuneToLava: true,
    },
  },
  chrono: {
    id: 'chrono',
    name: 'Chrono Blob',
    rarity: 'Legendary',
    title: 'Temporal Phase Shifter',
    description: 'Manipulates local spacetime curvature to slow down falling speed and extend jump hang-time.',
    recipeHint: 'Synthesize magnetic lodestone frequency with feather-light zephyr buoyancy.',
    color: '#34d399', // Emerald Neon
    secondaryColor: '#60a5fa',
    emissiveColor: '#059669',
    specialSkill: 'Time Dilation: Floats in mid-air for up to 3 seconds with near-zero gravity.',
    modifiers: {
      ...BASE_PHYSICS,
      gravityScale: 0.25,
      glideFactor: 0.95,
      jumpForce: 18.0,
      speedMultiplier: 1.25,
    },
  },
  shadow: {
    id: 'shadow',
    name: 'Shadow Phase Blob',
    rarity: 'Legendary',
    title: 'Umbral Apparition',
    description: 'Non-euclidean matter that can pass through thin laser grids and grates effortlessly.',
    recipeHint: 'Merge rubber elasticity with cold crystalline light refraction.',
    color: '#475569', // Dark Slate
    secondaryColor: '#c084fc',
    emissiveColor: '#1e1b4b',
    specialSkill: 'Phase Slip: Immunizes against all physical barrier collisions during high-velocity dashes.',
    modifiers: {
      ...BASE_PHYSICS,
      speedMultiplier: 1.45,
      friction: 0.2,
      canBreakWeakWalls: true,
      wallBounce: true,
    },
  },
  prism: {
    id: 'prism',
    name: 'Prism Crystal Blob',
    rarity: 'Legendary',
    title: 'Refractive Monolith',
    description: 'Faceted diamond structure that reflects harmful energy beams and redirects laser switches.',
    recipeHint: 'Extreme cold compression of glacial crystal combined with heavy forged iron.',
    color: '#f0abfc', // Prismatic Violet
    secondaryColor: '#67e8f9',
    emissiveColor: '#c026d3',
    specialSkill: 'Reflective Shield: Bounces puzzle laser beams and reflects obstacle projectiles.',
    modifiers: {
      ...BASE_PHYSICS,
      mass: 3.2,
      bounciness: 0.75,
      canBreakWeakWalls: true,
      friction: 0.1,
    },
  },
  antigravity: {
    id: 'antigravity',
    name: 'Antigravity Blob',
    rarity: 'Legendary',
    title: 'Void Invertor',
    description: 'Reverses gravitational vectors at will, permitting effortless ceiling walking and orbital loops.',
    recipeHint: 'Supercharge neodymium magnetic polarity past the critical Curie threshold.',
    color: '#a855f7', // Purple Neon
    secondaryColor: '#38bdf8',
    emissiveColor: '#7e22ce',
    specialSkill: 'Gravity Inversion: Launches into ceiling pathways to bypass surface hazards.',
    modifiers: {
      ...BASE_PHYSICS,
      gravityScale: -0.8,
      jumpForce: 15.0,
      attractMetal: true,
      speedMultiplier: 1.3,
    },
  },
  toxic: {
    id: 'toxic',
    name: 'Toxic Slime Blob',
    rarity: 'Legendary',
    title: 'Corrosive Bio-Slime',
    description: 'Highly reactive acidic polymer that dissolves metal gates and leaves slippery bio-luminescent trails.',
    recipeHint: 'Organic decomposition of swamp flora stimulated by bio-electric discharge.',
    color: '#22c55e', // Toxic Lime
    secondaryColor: '#eab308',
    emissiveColor: '#15803d',
    specialSkill: 'Acid Dissolution: Instantly melts metal locks and creates slippery high-speed runways.',
    modifiers: {
      ...BASE_PHYSICS,
      canBreakWeakWalls: true,
      canSlideOnWater: true,
      speedMultiplier: 1.35,
      friction: 0.08,
    },
  },
};

export interface TriFusionDef {
  id: string;
  name: string;
  components: [string, string, string];
  title: string;
  description: string;
  color: string;
  auraColor: string;
  apexPower: string;
  modifiers: PhysicsModifiers;
}

export const TRI_FUSIONS: Record<string, TriFusionDef> = {
  solarflare: {
    id: 'solarflare',
    name: 'Solarflare Sovereign',
    components: ['fire', 'electric', 'spring'],
    title: 'Supernova Incarnate',
    description: 'Triple fusion of volcanic fire, high-voltage electricity, and spring tension.',
    color: '#fbbf24',
    auraColor: '#ef4444',
    apexPower: 'Solar Shockwave Leap: Extreme vertical jump generating a radiant thermal field.',
    modifiers: {
      ...BASE_PHYSICS,
      jumpForce: 25.0,
      speedMultiplier: 1.5,
      immuneToLava: true,
      powerCircuits: true,
      bounciness: 0.7,
    },
  },
  glacial_colossus: {
    id: 'glacial_colossus',
    name: 'Glacial Colossus',
    components: ['ice', 'metal', 'rubber'],
    title: 'Unstoppable Avalanche',
    description: 'Triple fusion of zero-friction ice, heavy iron density, and rubber ricochet elasticity.',
    color: '#38bdf8',
    auraColor: '#94a3b8',
    apexPower: 'Avalanche Ram: Glides at supersonic momentum and obliterates any destructible block.',
    modifiers: {
      ...BASE_PHYSICS,
      mass: 4.5,
      friction: 0.02,
      wallBounce: true,
      canBreakWeakWalls: true,
      canSlideOnWater: true,
      speedMultiplier: 1.6,
    },
  },
  quantum_zephyr: {
    id: 'quantum_zephyr',
    name: 'Quantum Zephyr',
    components: ['feather', 'magnetic', 'electric'],
    title: 'Electromagnetic Tempest',
    description: 'Triple fusion of zephyr flight, magnetic polarity, and electrical conductivity.',
    color: '#c084fc',
    auraColor: '#38bdf8',
    apexPower: 'Magnetic Storm Glide: Floats through the sky while magnetically reeling in all nearby stars.',
    modifiers: {
      ...BASE_PHYSICS,
      gravityScale: 0.2,
      glideFactor: 0.96,
      attractMetal: true,
      powerCircuits: true,
      speedMultiplier: 1.35,
    },
  },
  cosmic_apex: {
    id: 'cosmic_apex',
    name: 'Cosmic Singularity',
    components: ['spring', 'metal', 'magnetic'],
    title: 'The Primordial Apex',
    description: 'The supreme biological convergence of extreme kinetic force, titanium mass, and gravity control.',
    color: '#e11d48',
    auraColor: '#7c3aed',
    apexPower: 'Universal Cataclysm: Titan Smash that draws all distant level objects and portals directly to the blob.',
    modifiers: {
      ...BASE_PHYSICS,
      jumpForce: 23.0,
      mass: 5.0,
      canBreakWeakWalls: true,
      attractMetal: true,
      speedMultiplier: 1.4,
    },
  },
};
