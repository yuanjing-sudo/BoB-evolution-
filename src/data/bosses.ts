/**
 * Blob Evolution - 5 Titan Boss Definitions & Arena Generator
 */

import { LevelDef } from '../types/game';

export interface BossAttackPattern {
  name: string;
  warningDuration: number;
  duration: number;
  description: string;
  requiredAbilityToEvade: string;
  attackKind: 'shockwave' | 'rain' | 'charge' | 'cyclone';
}

export interface BossPhase {
  phase: number;
  description: string;
  vulnerabilityTrigger: string;
  attacks: BossAttackPattern[];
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
  achievementId: string;
  weaknessHint: string;
  phases: BossPhase[];
}

export const BOSSES: Record<string, BossDef> = {
  cryo_goliath: {
    id: 'cryo_goliath',
    name: 'Cryo-Goliath',
    worldId: 2,
    title: 'Colossus of Eternal Frost',
    subtitle: 'Guardian of Frozen Valley',
    maxHealth: 3,
    arenaSize: { x: 28, y: 16, z: 28 },
    color: '#06b6d4',
    emissiveColor: '#38bdf8',
    achievementId: 'boss_cryo_defeat',
    weaknessHint: 'Activate corner pylons with Fire or jump over his Frost Shockwave, then slam his green core!',
    phases: [
      {
        phase: 1,
        description: 'Releases expanding cryogenic shockwaves across the icy deck.',
        vulnerabilityTrigger: 'Hit the corner Heat Pylon or dodge until exhausted.',
        attacks: [{ name: 'Frost Nova', warningDuration: 1.2, duration: 1.5, description: 'Expanding ring of frost energy.', requiredAbilityToEvade: 'spring', attackKind: 'shockwave' }],
      },
      {
        phase: 2,
        description: 'Summons falling glacial meteors over target positions.',
        vulnerabilityTrigger: 'Bounce off corner squishy pads and slam into his chest core!',
        attacks: [{ name: 'Glacial Storm', warningDuration: 1.4, duration: 1.8, description: 'Heavy icicles rain down around the arena.', requiredAbilityToEvade: 'fire', attackKind: 'rain' }],
      },
      {
        phase: 3,
        description: 'Charges across the rink leaving sub-zero trails.',
        vulnerabilityTrigger: 'Sidestep his slide to catch his stunned core.',
        attacks: [{ name: 'Blizzard Charge', warningDuration: 1.0, duration: 1.3, description: 'Full-speed glacial ram across the center.', requiredAbilityToEvade: 'rubber', attackKind: 'charge' }],
      },
    ],
  },
  ferro_dreadnought: {
    id: 'ferro_dreadnought',
    name: 'Ferro-Dreadnought',
    worldId: 3,
    title: 'Foundry Siege Juggernaut',
    subtitle: 'Sentinel of the Industrial Factory',
    maxHealth: 3,
    arenaSize: { x: 30, y: 16, z: 30 },
    color: '#94a3b8',
    emissiveColor: '#f59e0b',
    achievementId: 'boss_ferro_defeat',
    weaknessHint: 'Energize the corner Electric Switch or wait for his Piston Charge to overheat his armor!',
    phases: [
      {
        phase: 1,
        description: 'Fires heavy iron shockwaves across the steel floor.',
        vulnerabilityTrigger: 'Activate the left Electric Pylon to drop his shields.',
        attacks: [{ name: 'Piston Smash', warningDuration: 1.1, duration: 1.4, description: 'Ground-shaking seismic ring.', requiredAbilityToEvade: 'spring', attackKind: 'shockwave' }],
      },
      {
        phase: 2,
        description: 'Drops superheated foundry slag from overhead rafters.',
        vulnerabilityTrigger: 'Evade slag circles and rush his green core.',
        attacks: [{ name: 'Molten Rivet Rain', warningDuration: 1.3, duration: 1.8, description: 'Red-hot industrial bolts rain downward.', requiredAbilityToEvade: 'metal', attackKind: 'rain' }],
      },
      {
        phase: 3,
        description: 'Full-throttle steamroller dash.',
        vulnerabilityTrigger: 'Let him exhaust himself and deliver the final slam!',
        attacks: [{ name: 'Boiler Ram', warningDuration: 0.9, duration: 1.3, description: 'Armor-plated high-speed ram.', requiredAbilityToEvade: 'electric', attackKind: 'charge' }],
      },
    ],
  },
  ignis_rex: {
    id: 'ignis_rex',
    name: 'Ignis Rex',
    worldId: 4,
    title: 'Sovereign of the Caldera',
    subtitle: 'Lord of the Volcanic Core',
    maxHealth: 3,
    arenaSize: { x: 32, y: 18, z: 32 },
    color: '#ef4444',
    emissiveColor: '#f97316',
    achievementId: 'boss_ignis_defeat',
    weaknessHint: 'Absorb Fire or Rubber, bounce on corner squishy pads, and strike when exhausted!',
    phases: [
      {
        phase: 1,
        description: 'Erupts molten magma bombs toward your position.',
        vulnerabilityTrigger: 'Wait out the magma rain or activate the corner pylon!',
        attacks: [{ name: 'Volcanic Geyser Rain', warningDuration: 1.2, duration: 1.6, description: 'Pyroclastic meteors plummet around the arena.', requiredAbilityToEvade: 'fire', attackKind: 'rain' }],
      },
      {
        phase: 2,
        description: 'Sweeps the stone arena with a fiery blast wave.',
        vulnerabilityTrigger: 'Leap high over the lava ring and strike his glowing core.',
        attacks: [{ name: 'Lava Tsunami', warningDuration: 1.3, duration: 1.3, description: 'Superheated magma ring expands outward.', requiredAbilityToEvade: 'magma_bounce', attackKind: 'shockwave' }],
      },
      {
        phase: 3,
        description: 'Charges in an enraged pyroclastic blitz.',
        vulnerabilityTrigger: 'Dodge the charge and strike the exposed core!',
        attacks: [{ name: 'Pyroclastic Charge', warningDuration: 0.9, duration: 1.3, description: 'Furious headlong rush.', requiredAbilityToEvade: 'spring', attackKind: 'charge' }],
      },
    ],
  },
  aetherion: {
    id: 'aetherion',
    name: 'Aetherion',
    worldId: 6,
    title: 'The Tempest Sovereign',
    subtitle: 'Emperor of the Celestial Sky',
    maxHealth: 3,
    arenaSize: { x: 34, y: 20, z: 34 },
    color: '#8b5cf6',
    emissiveColor: '#38bdf8',
    achievementId: 'boss_aetherion_defeat',
    weaknessHint: 'Ride wind vents with Feather/Sky Glider or activate magnetic pylons to stun his wings!',
    phases: [
      {
        phase: 1,
        description: 'Unleashes radial cyclone winds pushing light blobs outward.',
        vulnerabilityTrigger: 'Anchor with Metal or rush the exposed core post-gale.',
        attacks: [{ name: 'Cyclone Vortex', warningDuration: 1.2, duration: 1.8, description: 'Radial gale sweeping the deck.', requiredAbilityToEvade: 'metal', attackKind: 'cyclone' }],
      },
      {
        phase: 2,
        description: 'Calls down tracking storm meteors across the sky deck.',
        vulnerabilityTrigger: 'Strike the stunned core when the lightning clears!',
        attacks: [{ name: 'Chain Lightning', warningDuration: 1.1, duration: 1.6, description: 'Charged plasma bolts descend from above.', requiredAbilityToEvade: 'superconductor', attackKind: 'rain' }],
      },
      {
        phase: 3,
        description: 'Releases massive gravity shockwaves across the citadel.',
        vulnerabilityTrigger: 'Jump over the Celestial Nova to deliver the final blow!',
        attacks: [{ name: 'Celestial Nova', warningDuration: 1.3, duration: 1.5, description: 'Expanding cosmic gravity ring.', requiredAbilityToEvade: 'graviton', attackKind: 'shockwave' }],
      },
    ],
  },
  void_chronarch: {
    id: 'void_chronarch',
    name: 'Void Chronarch',
    worldId: 8,
    title: 'Singularity Overlord',
    subtitle: 'Supreme Quantum Entity',
    maxHealth: 4,
    arenaSize: { x: 36, y: 22, z: 36 },
    color: '#ec4899',
    emissiveColor: '#7c3aed',
    achievementId: 'boss_chronarch_defeat',
    weaknessHint: 'Forge Tri-Fusions or Legendaries from arena orbs and shatter all 4 singularity shields!',
    phases: [
      {
        phase: 1,
        description: 'Projects neon quantum waves across the dark deck.',
        vulnerabilityTrigger: 'Jump over waves or overload a corner switch.',
        attacks: [{ name: 'Entropy Wave', warningDuration: 1.1, duration: 1.2, description: 'Fast temporal shockwave.', requiredAbilityToEvade: 'spring', attackKind: 'shockwave' }],
      },
      {
        phase: 2,
        description: 'Bombards arena quadrants with astral dark-matter shards.',
        vulnerabilityTrigger: 'Rush Chronarch immediately after meteor impact!',
        attacks: [{ name: 'Cosmic Meteor Shower', warningDuration: 1.2, duration: 1.8, description: 'Dark matter meteors rain across quadrants.', requiredAbilityToEvade: 'feather', attackKind: 'rain' }],
      },
      {
        phase: 3,
        description: 'Executes blistering spatial dashes across center deck.',
        vulnerabilityTrigger: 'Sidestep his blitz and strike his exposed core!',
        attacks: [{ name: 'Dimensional Blitz', warningDuration: 0.9, duration: 1.2, description: 'High-speed spatial dash.', requiredAbilityToEvade: 'rubber', attackKind: 'charge' }],
      },
      {
        phase: 4,
        description: 'Final Singularity Collapse vortex!',
        vulnerabilityTrigger: 'Deliver the final core slam with any evolved form!',
        attacks: [{ name: 'Singularity Collapse', warningDuration: 1.2, duration: 1.6, description: 'Cyclonic gravity distortion.', requiredAbilityToEvade: 'cosmic_apex', attackKind: 'cyclone' }],
      },
    ],
  },
};

export function buildBossArenaLevel(bossDef: BossDef): LevelDef {
  const sx = bossDef.arenaSize.x;
  const sz = bossDef.arenaSize.z;

  const matMap: Record<string, LevelDef['platforms'][number]['materialType']> = {
    cryo_goliath: 'ice',
    ferro_dreadnought: 'metal',
    ignis_rex: 'stone',
    aetherion: 'rubber',
    void_chronarch: 'void',
  };

  const absMap: Record<string, ('fire' | 'electric' | 'spring' | 'metal' | 'rubber' | 'ice' | 'feather' | 'magnetic')[]> = {
    cryo_goliath: ['fire', 'electric', 'spring', 'metal'],
    ferro_dreadnought: ['electric', 'metal', 'rubber', 'spring'],
    ignis_rex: ['fire', 'rubber', 'metal', 'spring'],
    aetherion: ['feather', 'spring', 'magnetic', 'electric'],
    void_chronarch: ['fire', 'electric', 'spring', 'magnetic', 'metal', 'feather'],
  };

  const absTypes = absMap[bossDef.id] || ['spring', 'metal', 'fire', 'electric'];
  const absorbables = absTypes.map((type, idx) => {
    const a = (idx / absTypes.length) * Math.PI * 2 + Math.PI / 4;
    const r = Math.min(sx, sz) * 0.34;
    return { id: `boss_abs_${idx}`, type, position: { x: Math.cos(a) * r, y: 1.2, z: Math.sin(a) * r } };
  });

  return {
    id: `boss_arena_${bossDef.id}`,
    worldId: bossDef.worldId,
    levelNumber: 99,
    title: bossDef.name,
    subtitle: bossDef.title,
    hint: bossDef.weaknessHint,
    playerStart: { x: 0, y: 1.5, z: sz * 0.34 },
    portalPosition: { x: 0, y: -999, z: -999 },
    timePar: 90,
    isBossArena: true,
    platforms: [
      { id: 'boss_main_deck', position: { x: 0, y: 0, z: 0 }, size: { x: sx, y: 1.6, z: sz }, materialType: matMap[bossDef.id] || 'stone' },
      { id: 'boss_pad_nw', position: { x: -sx * 0.35, y: 0.5, z: -sz * 0.35 }, size: { x: 4, y: 0.6, z: 4 }, materialType: 'squishy', isSquishy: true, squishyBounce: 1.75 },
      { id: 'boss_pad_ne', position: { x: sx * 0.35, y: 0.5, z: -sz * 0.35 }, size: { x: 4, y: 0.6, z: 4 }, materialType: 'squishy', isSquishy: true, squishyBounce: 1.75 },
      { id: 'boss_pad_sw', position: { x: -sx * 0.35, y: 0.5, z: sz * 0.35 }, size: { x: 4, y: 0.6, z: 4 }, materialType: 'squishy', isSquishy: true, squishyBounce: 1.75 },
      { id: 'boss_pad_se', position: { x: sx * 0.35, y: 0.5, z: sz * 0.35 }, size: { x: 4, y: 0.6, z: 4 }, materialType: 'squishy', isSquishy: true, squishyBounce: 1.75 },
    ],
    absorbables,
    mechanisms: [
      { id: 'boss_pylon_left', type: bossDef.id === 'cryo_goliath' ? 'heat_switch' : 'electric_switch', position: { x: -sx * 0.38, y: 0.8, z: 0 } },
      { id: 'boss_pylon_right', type: bossDef.id === 'aetherion' ? 'magnetic_switch' : 'pressure_plate', position: { x: sx * 0.38, y: 0.8, z: 0 }, requiredMass: 1.0 },
      { id: 'boss_vent_center', type: 'wind_vent', position: { x: 0, y: 0.8, z: 4 }, size: { x: 3.5, y: 9, z: 3.5 } },
    ],
    stars: [
      { id: 'boss_star_1', position: { x: -sx * 0.35, y: 3.5, z: -sz * 0.35 } },
      { id: 'boss_star_2', position: { x: sx * 0.35, y: 3.5, z: -sz * 0.35 } },
    ],
  };
}
