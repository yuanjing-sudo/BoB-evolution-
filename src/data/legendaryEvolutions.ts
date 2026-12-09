/**
 * Blob Evolution - 6 Rare Legendary Evolutions & 8 Secret Tri-Fusions
 */

import { PhysicsModifiers, LegendaryId, TriFusionId, EvolutionId } from '../types/game';
import { BASE_PHYSICS } from './basePhysics';

export interface LegendaryEvolutionDef {
  id: LegendaryId;
  name: string;
  rarity: 'Legendary' | 'Mythic' | 'Cosmic';
  title: string;
  description: string;
  recipeHint: string;
  requiresPair: [EvolutionId, EvolutionId];
  color: string;
  secondaryColor: string;
  emissiveColor: string;
  specialSkill: string;
  modifiers: PhysicsModifiers;
}

export const LEGENDARY_EVOLUTIONS: Record<LegendaryId, LegendaryEvolutionDef> = {
  plasma: {
    id: 'plasma',
    name: 'Plasma Blob',
    rarity: 'Legendary',
    title: 'Fourth State of Matter',
    description: 'Superheated ionized gas pulsing at stellar temperatures. Powers electrical relays while remaining immune to lava.',
    recipeHint: 'Infuse high-voltage Electric current into an active Fire core.',
    requiresPair: ['fire', 'electric'],
    color: '#818cf8',
    secondaryColor: '#f43f5e',
    emissiveColor: '#6366f1',
    specialSkill: 'Plasma Surge: Fast movement speed, full lava immunity, and remote circuit activation.',
    modifiers: { ...BASE_PHYSICS, speedMultiplier: 1.58, jumpForce: 17.0, powerCircuits: true, immuneToLava: true },
  },
  chrono: {
    id: 'chrono',
    name: 'Chrono Blob',
    rarity: 'Mythic',
    title: 'Temporal Phase Shifter',
    description: 'Warps local gravity into a buoyant cushion while pulling distant metal stars & crates into range.',
    recipeHint: 'Merge Magnetic polarity with Feather weightlessness.',
    requiresPair: ['magnetic', 'feather'],
    color: '#34d399',
    secondaryColor: '#60a5fa',
    emissiveColor: '#059669',
    specialSkill: 'Time Dilation Glide + Magnetic Tractor Field.',
    modifiers: { ...BASE_PHYSICS, gravityScale: 0.28, glideFactor: 0.94, jumpForce: 18.0, speedMultiplier: 1.25, attractMetal: true, magnetRange: 12.0 },
  },
  shadow: {
    id: 'shadow',
    name: 'Shadow Phase Blob',
    rarity: 'Mythic',
    title: 'Umbral Apparition',
    description: 'Non-euclidean matter that rebounds cleanly off walls and slips straight through sealed puzzle gates!',
    recipeHint: 'Merge Rubber elasticity with Ice refraction.',
    requiresPair: ['rubber', 'ice'],
    color: '#64748b',
    secondaryColor: '#c084fc',
    emissiveColor: '#4c1d95',
    specialSkill: 'Phase Slip: Walks directly through locked barriers and breaks brittle blocks.',
    modifiers: { ...BASE_PHYSICS, speedMultiplier: 1.45, friction: 0.16, canBreakWeakWalls: true, wallBounce: true, phaseShift: true },
  },
  prism: {
    id: 'prism',
    name: 'Prism Crystal Blob',
    rarity: 'Legendary',
    title: 'Refractive Monolith',
    description: 'Diamond-hard frost armor skating across water while shattering stone barricades.',
    recipeHint: 'Compress Ice crystal with forged Metal armor.',
    requiresPair: ['ice', 'metal'],
    color: '#f0abfc',
    secondaryColor: '#67e8f9',
    emissiveColor: '#c026d3',
    specialSkill: 'Crystal Skate: Walks on water, shatters walls, and reflects enemy hits.',
    modifiers: { ...BASE_PHYSICS, mass: 3.2, bounciness: 0.72, canBreakWeakWalls: true, canSlideOnWater: true, reflectBeams: true, friction: 0.1 },
  },
  antigravity: {
    id: 'antigravity',
    name: 'Antigravity Blob',
    rarity: 'Cosmic',
    title: 'Void Invertor',
    description: 'Cancels planetary pull for colossal moon arcs while commanding distant metal objects.',
    recipeHint: 'Supercharge Magnetic fields with coiled Spring propulsion.',
    requiresPair: ['magnetic', 'spring'],
    color: '#a855f7',
    secondaryColor: '#38bdf8',
    emissiveColor: '#7e22ce',
    specialSkill: 'Low-G Orbital Bounds & 13m Magnetic Pull.',
    modifiers: { ...BASE_PHYSICS, gravityScale: 0.3, jumpForce: 21.0, attractMetal: true, magnetRange: 13.0, glideFactor: 0.82 },
  },
  void_crystal: {
    id: 'void_crystal',
    name: 'Void Crystal Blob',
    rarity: 'Cosmic',
    title: 'Singularity Shroud',
    description: 'Armored amethyst lattice uniting heavy smash force with molten resistance.',
    recipeHint: 'Temper forged Metal directly inside Fire embers.',
    requiresPair: ['fire', 'metal'],
    color: '#9333ea',
    secondaryColor: '#f43f5e',
    emissiveColor: '#581c87',
    specialSkill: 'Obsidian Bulwark: Crushes reinforced metal walls & shrugs off lava.',
    modifiers: { ...BASE_PHYSICS, mass: 3.85, canBreakWeakWalls: true, immuneToLava: true, speedMultiplier: 1.15, jumpForce: 16.5 },
  },
};

export interface TriFusionDef {
  id: TriFusionId;
  name: string;
  components: [EvolutionId, EvolutionId, EvolutionId];
  title: string;
  description: string;
  color: string;
  secondaryColor: string;
  emissiveColor: string;
  auraColor: string;
  apexPower: string;
  modifiers: PhysicsModifiers;
}

export const TRI_FUSIONS: Record<TriFusionId, TriFusionDef> = {
  solarflare: {
    id: 'solarflare',
    name: 'Solarflare Apex',
    components: ['fire', 'electric', 'spring'],
    title: 'Photonic Plasma Conduit',
    description: 'Combines blazing flame, high voltage, and orbital spring propulsion into one dazzling radiant core.',
    color: '#fb7185',
    secondaryColor: '#fde047',
    emissiveColor: '#e11d48',
    auraColor: '#f97316',
    apexPower: 'Photonic Meteor Leap: Lava immunity, massive jumps, and circuit overload.',
    modifiers: { ...BASE_PHYSICS, jumpForce: 23.0, speedMultiplier: 1.65, powerCircuits: true, immuneToLava: true, bounciness: 0.45 },
  },
  glacial_colossus: {
    id: 'glacial_colossus',
    name: 'Glacial Colossus',
    components: ['ice', 'metal', 'rubber'],
    title: 'Cryogenic Ricochet Titan',
    description: 'Encases dense iron alloy inside crystalline ice armor lined with hyper-elastic rubber.',
    color: '#22d3ee',
    secondaryColor: '#f472b6',
    emissiveColor: '#0284c7',
    auraColor: '#67e8f9',
    apexPower: 'Shattering Cryo Bounce: Walks on water & shatters reinforced barriers cleanly.',
    modifiers: { ...BASE_PHYSICS, mass: 4.0, bounciness: 0.85, wallBounce: true, canBreakWeakWalls: true, canSlideOnWater: true, speedMultiplier: 1.4 },
  },
  quantum_zephyr: {
    id: 'quantum_zephyr',
    name: 'Quantum Zephyr',
    components: ['feather', 'spring', 'electric'],
    title: 'Electro-Aerial Dancer',
    description: 'Tri-fusion granting near-perpetual air mobility paired with energized circuit contact.',
    color: '#a78bfa',
    secondaryColor: '#38bdf8',
    emissiveColor: '#7c3aed',
    auraColor: '#38bdf8',
    apexPower: 'Thundercloud Levitation: Long sky glides + lightning-fast aerial agility.',
    modifiers: { ...BASE_PHYSICS, gravityScale: 0.25, glideFactor: 0.96, jumpForce: 22.0, speedMultiplier: 1.55, powerCircuits: true },
  },
  cosmic_apex: {
    id: 'cosmic_apex',
    name: 'Cosmic Apex',
    components: ['spring', 'fire', 'magnetic'],
    title: 'Galactic Singularity',
    description: 'Supreme tri-fusion combining spring leap propulsion, volcanic thermal shielding, and lodestone gravity.',
    color: '#f472b6',
    secondaryColor: '#facc15',
    emissiveColor: '#db2777',
    auraColor: '#fbbf24',
    apexPower: 'Apex Singularity: Attracts items from 15m, ignores magma, and leaps skyward.',
    modifiers: { ...BASE_PHYSICS, jumpForce: 22.5, immuneToLava: true, attractMetal: true, magnetRange: 15.0, speedMultiplier: 1.48, acidDissolve: true },
  },
  volt_phantom: {
    id: 'volt_phantom',
    name: 'Volt Phantom',
    components: ['electric', 'magnetic', 'feather'],
    title: 'Ionized Spectral Current',
    description: 'Phases effortlessly across traps while short-circuiting drones and reeling magnetic switches.',
    color: '#38bdf8',
    secondaryColor: '#facc15',
    emissiveColor: '#4f46e5',
    auraColor: '#facc15',
    apexPower: 'Phase Induction: Slips through gates while commanding magnets & circuits.',
    modifiers: { ...BASE_PHYSICS, gravityScale: 0.35, glideFactor: 0.9, powerCircuits: true, attractMetal: true, magnetRange: 13.0, phaseShift: true, speedMultiplier: 1.6 },
  },
  pyro_titan: {
    id: 'pyro_titan',
    name: 'Pyro-Titan Siege',
    components: ['fire', 'metal', 'spring'],
    title: 'Volcanic Siegemaster',
    description: 'White-hot forged iron slam engineered to smash Reinforced Metal bulkheads.',
    color: '#ef4444',
    secondaryColor: '#f59e0b',
    emissiveColor: '#b91c1c',
    auraColor: '#f97316',
    apexPower: 'Forge Breaker: Smashes every destructible tier and ignores lava.',
    modifiers: { ...BASE_PHYSICS, mass: 4.5, jumpForce: 21.5, canBreakWeakWalls: true, immuneToLava: true, acidDissolve: true, speedMultiplier: 1.25 },
  },
  cryo_magnetar: {
    id: 'cryo_magnetar',
    name: 'Cryo-Magnetar',
    components: ['metal', 'ice', 'magnetic'],
    title: 'Sub-Zero Polarity Core',
    description: 'Superconducting magnet skating across oceans while dragging heavy metal cargo crates.',
    color: '#06b6d4',
    secondaryColor: '#818cf8',
    emissiveColor: '#0e7490',
    auraColor: '#22d3ee',
    apexPower: 'Diamagnetic Rail: 14m Crate Pull + Water Skim + Wall Crush.',
    modifiers: { ...BASE_PHYSICS, mass: 3.6, canSlideOnWater: true, attractMetal: true, magnetRange: 14.0, canBreakWeakWalls: true, speedMultiplier: 1.5 },
  },
  chrono_seraph: {
    id: 'chrono_seraph',
    name: 'Chrono Seraph',
    components: ['feather', 'ice', 'spring'],
    title: 'Stratosphere Sovereign',
    description: 'Soaring feather wings merged with crisp spring leaps and liquid-skimming grace.',
    color: '#e879f9',
    secondaryColor: '#a5f3fc',
    emissiveColor: '#a21caf',
    auraColor: '#67e8f9',
    apexPower: 'Eternal Ascent: Near-endless aerial glide + water skim.',
    modifiers: { ...BASE_PHYSICS, gravityScale: 0.22, glideFactor: 0.96, jumpForce: 23.5, friction: 0.05, canSlideOnWater: true, speedMultiplier: 1.45 },
  },
};

export function findLegendaryFromUnlocked(unlocked: string[]): LegendaryEvolutionDef | null {
  for (const leg of Object.values(LEGENDARY_EVOLUTIONS)) {
    const [a, b] = leg.requiresPair;
    if (unlocked.includes(a) && unlocked.includes(b) && !unlocked.includes(leg.id)) {
      return leg;
    }
  }
  return null;
}

export function findTriFusionFromUnlocked(unlocked: string[]): TriFusionDef | null {
  for (const tri of Object.values(TRI_FUSIONS)) {
    if (!unlocked.includes(tri.id) && tri.components.every((c) => unlocked.includes(c))) {
      return tri;
    }
  }
  return null;
}
