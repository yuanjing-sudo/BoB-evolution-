/**
 * Blob Evolution - Complete Worlds and Levels Database
 * 6 Diverse Worlds, 8 Playable Levels each (48 stages) with progressive puzzles,
 * absorbable evolution objects, mechanisms, and collectibles.
 */

import { WorldDef, LevelDef } from '../types/game';

// Helper to generate levels for each world
function createLevelsForWorld1(): LevelDef[] {
  return [
    {
      id: 'w1_l1',
      worldId: 1,
      levelNumber: 1,
      title: 'First Steps',
      subtitle: 'Awakening in the Meadow',
      hint: 'Use [W,A,S,D] or Arrow keys to move, and [SPACE] to jump!',
      playerStart: { x: 0, y: 1.2, z: 8 },
      portalPosition: { x: 0, y: 1.2, z: -12 },
      timePar: 12,
      platforms: [
        { id: 'ground', position: { x: 0, y: 0, z: 0 }, size: { x: 12, y: 1, z: 28 }, materialType: 'grass' },
        { id: 'step1', position: { x: 0, y: 0.8, z: -2 }, size: { x: 6, y: 0.8, z: 4 }, materialType: 'stone' },
        { id: 'squish1', position: { x: 4.0, y: 0.2, z: -6 }, size: { x: 3.5, y: 0.6, z: 3.5 }, materialType: 'bouncy', isSquishy: true, squishyColor: '#d946ef', squishyBounce: 1.85 },
      ],
      absorbables: [],
      stars: [
        { id: 's1', position: { x: 2.5, y: 1.5, z: 4 } },
        { id: 's2', position: { x: -2.5, y: 1.5, z: -1 } },
        { id: 's3', position: { x: 4.0, y: 4.6, z: -6 } },
      ],
    },
    {
      id: 'w1_l2',
      worldId: 1,
      levelNumber: 2,
      title: 'The Golden Coil',
      subtitle: 'Discovering Absorption',
      hint: 'Roll near the Coiled Spring and press [E] to absorb its jumping power!',
      playerStart: { x: 0, y: 1.2, z: 9 },
      portalPosition: { x: 0, y: 4.8, z: -12 },
      timePar: 18,
      platforms: [
        { id: 'ground', position: { x: 0, y: 0, z: 4 }, size: { x: 12, y: 1, z: 14 }, materialType: 'grass' },
        { id: 'high_cliff', position: { x: 0, y: 3.5, z: -10 }, size: { x: 10, y: 1, z: 10 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'sp1', type: 'spring', position: { x: 0, y: 1.2, z: 2 }, scale: 1.1 },
      ],
      stars: [
        { id: 's1', position: { x: -2.5, y: 1.5, z: 5 } },
        { id: 's2', position: { x: 0, y: 6.2, z: -3 } },
        { id: 's3', position: { x: 2.5, y: 5.0, z: -10 } },
      ],
    },
    {
      id: 'w1_l3',
      worldId: 1,
      levelNumber: 3,
      title: 'Springing Across',
      subtitle: 'Long Distance Gaps',
      hint: 'Hold [SPACE] for maximum jump trajectory to cross chasm gaps.',
      playerStart: { x: -6, y: 1.2, z: 6 },
      portalPosition: { x: 6, y: 2.2, z: -6 },
      timePar: 20,
      platforms: [
        { id: 'p1', position: { x: -6, y: 0, z: 6 }, size: { x: 6, y: 1, z: 6 }, materialType: 'grass' },
        { id: 'p2', position: { x: -1, y: 1, z: 1 }, size: { x: 4, y: 1, z: 4 }, materialType: 'stone', isSquishy: true, squishyColor: '#ec4899', squishyBounce: 1.9 },
        { id: 'p3', position: { x: 6, y: 1.8, z: -6 }, size: { x: 6, y: 1, z: 6 }, materialType: 'grass' },
      ],
      absorbables: [
        { id: 'sp1', type: 'spring', position: { x: -6, y: 1.2, z: 4 } },
      ],
      stars: [
        { id: 's1', position: { x: -6, y: 1.5, z: 7.5 } },
        { id: 's2', position: { x: -1, y: 3.2, z: 1 } },
        { id: 's3', position: { x: 6, y: 3.5, z: -4 } },
      ],
    },
    {
      id: 'w1_l4',
      worldId: 1,
      levelNumber: 4,
      title: 'Bouncy Walls',
      subtitle: 'Elastic Ricochet',
      hint: 'Absorb the Rubber Ball and bounce off the high side walls!',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 6.2, z: -10 },
      timePar: 22,
      platforms: [
        { id: 'start_plat', position: { x: 0, y: 0, z: 8 }, size: { x: 8, y: 1, z: 8 }, materialType: 'grass' },
        { id: 'wall_left', position: { x: -4, y: 4, z: 0 }, size: { x: 1, y: 8, z: 8 }, materialType: 'rubber' },
        { id: 'wall_right', position: { x: 4, y: 4, z: -2 }, size: { x: 1, y: 8, z: 8 }, materialType: 'rubber' },
        { id: 'goal_plat', position: { x: 0, y: 5.5, z: -10 }, size: { x: 8, y: 1, z: 8 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'rb1', type: 'rubber', position: { x: 0, y: 1.2, z: 6 } },
      ],
      stars: [
        { id: 's1', position: { x: 0, y: 1.5, z: 9 } },
        { id: 's2', position: { x: -2.8, y: 4.8, z: 0 } },
        { id: 's3', position: { x: 0, y: 7.2, z: -9 } },
      ],
    },
    {
      id: 'w1_l5',
      worldId: 1,
      levelNumber: 5,
      title: 'Weight & Measure',
      subtitle: 'Heavy Pressure Plate',
      hint: 'Absorb Metal to become heavy enough to trigger the bronze pressure plate.',
      playerStart: { x: -5, y: 1.2, z: 8 },
      portalPosition: { x: 5, y: 1.2, z: -8 },
      timePar: 25,
      platforms: [
        { id: 'base', position: { x: 0, y: 0, z: 0 }, size: { x: 16, y: 1, z: 22 }, materialType: 'grass' },
      ],
      absorbables: [
        { id: 'met1', type: 'metal', position: { x: -4, y: 1.2, z: 5 } },
        { id: 'sp1', type: 'spring', position: { x: 4, y: 1.2, z: 5 } },
      ],
      mechanisms: [
        { id: 'p_plate', type: 'pressure_plate', position: { x: -4, y: 0.6, z: -2 }, size: { x: 2.5, y: 0.2, z: 2.5 }, requiredMass: 2.5, targetMechanismId: 'door1' },
      ],
      doors: [
        { id: 'door1', position: { x: 2, y: 2.5, z: -2 }, size: { x: 6, y: 5, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -4, y: 1.5, z: 8 } },
        { id: 's2', position: { x: -4, y: 1.5, z: -2 } },
        { id: 's3', position: { x: 5, y: 2.0, z: -6 } },
      ],
    },
    {
      id: 'w1_l6',
      worldId: 1,
      levelNumber: 6,
      title: 'Wooden Barrier',
      subtitle: 'Shatter and Break',
      hint: 'The cracked wooden barricade can only be smashed by a heavy Metal Blob!',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 1.2, z: -10 },
      timePar: 20,
      platforms: [
        { id: 'floor', position: { x: 0, y: 0, z: 0 }, size: { x: 10, y: 1, z: 24 }, materialType: 'grass' },
      ],
      absorbables: [
        { id: 'met1', type: 'metal', position: { x: 0, y: 1.2, z: 4 } },
      ],
      destructibles: [
        { id: 'wood1', position: { x: 0, y: 1.5, z: -2 }, size: { x: 7, y: 3, z: 1 }, type: 'wood' },
      ],
      stars: [
        { id: 's1', position: { x: -3, y: 1.5, z: 6 } },
        { id: 's2', position: { x: 0, y: 2.0, z: -2 } },
        { id: 's3', position: { x: 3, y: 1.5, z: -8 } },
      ],
    },
    {
      id: 'w1_l7',
      worldId: 1,
      levelNumber: 7,
      title: 'First Fusion: Titan Smash',
      subtitle: 'Combining Spring and Metal',
      hint: 'Absorb BOTH Spring and Metal to unlock the Titan Smash combination evolution!',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 5.2, z: -12 },
      timePar: 28,
      platforms: [
        { id: 'start', position: { x: 0, y: 0, z: 8 }, size: { x: 10, y: 1, z: 12 }, materialType: 'grass' },
        { id: 'high_gate', position: { x: 0, y: 4, z: -10 }, size: { x: 10, y: 1, z: 12 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'sp1', type: 'spring', position: { x: -2.5, y: 1.2, z: 6 } },
        { id: 'met1', type: 'metal', position: { x: 2.5, y: 1.2, z: 6 } },
      ],
      destructibles: [
        { id: 'stone1', position: { x: 0, y: 5.5, z: -5 }, size: { x: 6, y: 3, z: 1 }, type: 'cracked_stone' },
      ],
      stars: [
        { id: 's1', position: { x: -3, y: 1.5, z: 10 } },
        { id: 's2', position: { x: 0, y: 6.5, z: 0 } },
        { id: 's3', position: { x: 0, y: 5.8, z: -10 } },
      ],
    },
    {
      id: 'w1_l8',
      worldId: 1,
      levelNumber: 8,
      title: 'Meadow Peak Challenge',
      subtitle: 'World 1 Master Trial',
      hint: 'Combine your abilities to cross the high stepped platforms and reach the portal!',
      playerStart: { x: -8, y: 1.2, z: 8 },
      portalPosition: { x: 8, y: 7.2, z: -10 },
      timePar: 35,
      platforms: [
        { id: 'p1', position: { x: -8, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'grass' },
        { id: 'p2', position: { x: -3, y: 1.8, z: 3 }, size: { x: 5, y: 1, z: 5 }, materialType: 'stone' },
        { id: 'p3', position: { x: 2, y: 3.8, z: -2 }, size: { x: 5, y: 1, z: 5 }, materialType: 'rubber' },
        { id: 'p4', position: { x: 8, y: 6.2, z: -8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'sp1', type: 'spring', position: { x: -8, y: 1.2, z: 6 } },
        { id: 'rb1', type: 'rubber', position: { x: -3, y: 3.0, z: 3 } },
      ],
      stars: [
        { id: 's1', position: { x: -8, y: 2.0, z: 9 } },
        { id: 's2', position: { x: 2, y: 5.5, z: -2 } },
        { id: 's3', position: { x: 8, y: 8.0, z: -7 } },
      ],
    },
  ];
}

function createLevelsForWorld2(): LevelDef[] {
  return [
    {
      id: 'w2_l1',
      worldId: 2,
      levelNumber: 1,
      title: 'The Glacial Pass',
      subtitle: 'Zero Friction Slide',
      hint: 'Absorb the Glacial Crystal to glide effortlessly at high speeds!',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 1.2, z: -14 },
      timePar: 15,
      platforms: [
        { id: 'ice_road', position: { x: 0, y: 0, z: 0 }, size: { x: 10, y: 1, z: 32 }, materialType: 'ice', friction: 0.03 },
      ],
      absorbables: [
        { id: 'ice1', type: 'ice', position: { x: 0, y: 1.2, z: 8 } },
      ],
      stars: [
        { id: 's1', position: { x: -3, y: 1.5, z: 4 } },
        { id: 's2', position: { x: 3, y: 1.5, z: -4 } },
        { id: 's3', position: { x: 0, y: 2.0, z: -11 } },
      ],
    },
    {
      id: 'w2_l2',
      worldId: 2,
      levelNumber: 2,
      title: 'Frozen Lake Crossing',
      subtitle: 'Water Hazards',
      hint: 'Normal blobs sink in deep water. As an Ice Blob, skate safely across the frozen surface!',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 1.2, z: -12 },
      timePar: 18,
      platforms: [
        { id: 'shore1', position: { x: 0, y: 0, z: 8 }, size: { x: 10, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'water_lake', position: { x: 0, y: -0.2, z: -1 }, size: { x: 12, y: 0.6, z: 12 }, materialType: 'ice', isHazard: false },
        { id: 'shore2', position: { x: 0, y: 0, z: -10 }, size: { x: 10, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'ice1', type: 'ice', position: { x: 0, y: 1.2, z: 7 } },
      ],
      stars: [
        { id: 's1', position: { x: -3, y: 1.5, z: 7 } },
        { id: 's2', position: { x: 0, y: 1.5, z: -1 } },
        { id: 's3', position: { x: 3, y: 1.5, z: -9 } },
      ],
    },
    {
      id: 'w2_l3',
      worldId: 2,
      levelNumber: 3,
      title: 'The Electric Spark',
      subtitle: 'Powering Up Frozen Circuits',
      hint: 'Absorb the Battery to electrify the power conduit and unseal the ice gate.',
      playerStart: { x: -5, y: 1.2, z: 8 },
      portalPosition: { x: 5, y: 1.2, z: -8 },
      timePar: 22,
      platforms: [
        { id: 'base', position: { x: 0, y: 0, z: 0 }, size: { x: 16, y: 1, z: 20 }, materialType: 'ice' },
      ],
      absorbables: [
        { id: 'el1', type: 'electric', position: { x: -5, y: 1.2, z: 4 } },
      ],
      mechanisms: [
        { id: 'el_switch', type: 'electric_switch', position: { x: -4, y: 1.0, z: -2 }, size: { x: 2, y: 2, z: 2 }, requiredAbility: 'electric', targetMechanismId: 'door2' },
      ],
      doors: [
        { id: 'door2', position: { x: 2, y: 2.5, z: -2 }, size: { x: 6, y: 5, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -5, y: 1.5, z: 7 } },
        { id: 's2', position: { x: -4, y: 2.2, z: -2 } },
        { id: 's3', position: { x: 5, y: 1.5, z: -6 } },
      ],
    },
    {
      id: 'w2_l4',
      worldId: 2,
      levelNumber: 4,
      title: 'Fusion: Superconductor',
      subtitle: 'Ice + Electric Hyper-Surge',
      hint: 'Combine Ice and Electric to zoom at hyper-velocity and power all switches instantly!',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 1.2, z: -14 },
      timePar: 20,
      platforms: [
        { id: 'track', position: { x: 0, y: 0, z: 0 }, size: { x: 12, y: 1, z: 32 }, materialType: 'ice', friction: 0.02 },
      ],
      absorbables: [
        { id: 'ice1', type: 'ice', position: { x: -2.5, y: 1.2, z: 8 } },
        { id: 'el1', type: 'electric', position: { x: 2.5, y: 1.2, z: 8 } },
      ],
      mechanisms: [
        { id: 'sw1', type: 'electric_switch', position: { x: 0, y: 1.0, z: -4 }, size: { x: 2, y: 2, z: 2 }, requiredAbility: 'electric', targetMechanismId: 'door3' },
      ],
      doors: [
        { id: 'door3', position: { x: 0, y: 2.5, z: -8 }, size: { x: 8, y: 5, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: 0, y: 1.5, z: 5 } },
        { id: 's2', position: { x: -3.5, y: 1.5, z: -2 } },
        { id: 's3', position: { x: 3.5, y: 1.5, z: -12 } },
      ],
    },
    {
      id: 'w2_l5',
      worldId: 2,
      levelNumber: 5,
      title: 'Glacial Ramp Launch',
      subtitle: 'Momentum Mastery',
      hint: 'Gain top speed on the ice ramp to leap across the deep icy chasm.',
      playerStart: { x: 0, y: 3.2, z: 12 },
      portalPosition: { x: 0, y: 1.2, z: -14 },
      timePar: 16,
      platforms: [
        { id: 'high_ramp', position: { x: 0, y: 2.0, z: 8 }, size: { x: 8, y: 1, z: 12 }, materialType: 'ice' },
        { id: 'chasm_squish', position: { x: 0, y: -1.5, z: -2 }, size: { x: 6, y: 0.8, z: 6 }, materialType: 'bouncy', isSquishy: true, squishyColor: '#06b6d4', squishyBounce: 2.2 },
        { id: 'island', position: { x: 0, y: 0, z: -12 }, size: { x: 8, y: 1, z: 8 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'ice1', type: 'ice', position: { x: 0, y: 3.2, z: 10 } },
        { id: 'sp1', type: 'spring', position: { x: 0, y: 3.2, z: 6 } },
      ],
      stars: [
        { id: 's1', position: { x: 2, y: 3.5, z: 9 } },
        { id: 's2', position: { x: 0, y: 4.5, z: -2 } },
        { id: 's3', position: { x: 0, y: 2.0, z: -13 } },
      ],
    },
    {
      id: 'w2_l6',
      worldId: 2,
      levelNumber: 6,
      title: 'Frozen Pillars',
      subtitle: 'Precision Ice Bouncing',
      hint: 'Switch between Ice and Spring using [Q] to navigate slippery pillar tops.',
      playerStart: { x: -6, y: 1.2, z: 8 },
      portalPosition: { x: 6, y: 4.2, z: -8 },
      timePar: 26,
      platforms: [
        { id: 'p1', position: { x: -6, y: 0, z: 8 }, size: { x: 5, y: 1, z: 5 }, materialType: 'stone' },
        { id: 'p2', position: { x: -2, y: 1.5, z: 3 }, size: { x: 4, y: 1, z: 4 }, materialType: 'ice' },
        { id: 'p3', position: { x: 2, y: 2.5, z: -2 }, size: { x: 4, y: 1, z: 4 }, materialType: 'ice' },
        { id: 'p4', position: { x: 6, y: 3.5, z: -8 }, size: { x: 5, y: 1, z: 5 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'ice1', type: 'ice', position: { x: -6, y: 1.2, z: 6 } },
        { id: 'sp1', type: 'spring', position: { x: -2, y: 2.7, z: 3 } },
      ],
      stars: [
        { id: 's1', position: { x: -6, y: 2.0, z: 9 } },
        { id: 's2', position: { x: 0, y: 3.5, z: 0 } },
        { id: 's3', position: { x: 6, y: 5.0, z: -7 } },
      ],
    },
    {
      id: 'w2_l7',
      worldId: 2,
      levelNumber: 7,
      title: 'Ice Shatter Vault',
      subtitle: 'Heavy Breaking in the Cold',
      hint: 'Smash through the cracked ice wall using Metal or Titan Smash!',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 1.2, z: -12 },
      timePar: 24,
      platforms: [
        { id: 'floor', position: { x: 0, y: 0, z: 0 }, size: { x: 12, y: 1, z: 26 }, materialType: 'ice' },
      ],
      absorbables: [
        { id: 'met1', type: 'metal', position: { x: -3, y: 1.2, z: 6 } },
        { id: 'ice1', type: 'ice', position: { x: 3, y: 1.2, z: 6 } },
      ],
      destructibles: [
        { id: 'icewall1', position: { x: 0, y: 1.5, z: -1 }, size: { x: 8, y: 3, z: 1 }, type: 'ice' },
      ],
      stars: [
        { id: 's1', position: { x: -3, y: 1.5, z: 8 } },
        { id: 's2', position: { x: 0, y: 2.0, z: -1 } },
        { id: 's3', position: { x: 3, y: 1.5, z: -10 } },
      ],
    },
    {
      id: 'w2_l8',
      worldId: 2,
      levelNumber: 8,
      title: 'Blizzard Peak Finale',
      subtitle: 'World 2 Master Trial',
      hint: 'Glide, power circuits, and break obstacles in this multi-stage frozen gauntlet!',
      playerStart: { x: -8, y: 1.2, z: 10 },
      portalPosition: { x: 8, y: 6.2, z: -12 },
      timePar: 38,
      platforms: [
        { id: 'stage1', position: { x: -8, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'ice_slide', position: { x: -2, y: 1.5, z: 2 }, size: { x: 6, y: 1, z: 8 }, materialType: 'ice' },
        { id: 'circuit_pad', position: { x: 4, y: 3.5, z: -4 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'goal_peak', position: { x: 8, y: 5.2, z: -12 }, size: { x: 6, y: 1, z: 6 }, materialType: 'ice' },
      ],
      absorbables: [
        { id: 'ice1', type: 'ice', position: { x: -8, y: 1.2, z: 6 } },
        { id: 'el1', type: 'electric', position: { x: -2, y: 2.7, z: 2 } },
        { id: 'sp1', type: 'spring', position: { x: 4, y: 4.7, z: -4 } },
      ],
      mechanisms: [
        { id: 'sw_peak', type: 'electric_switch', position: { x: 4, y: 4.5, z: -6 }, size: { x: 2, y: 2, z: 2 }, requiredAbility: 'electric', targetMechanismId: 'door_peak' },
      ],
      doors: [
        { id: 'door_peak', position: { x: 6, y: 5.5, z: -8 }, size: { x: 4, y: 4, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -8, y: 2.0, z: 10 } },
        { id: 's2', position: { x: 4, y: 5.0, z: -2 } },
        { id: 's3', position: { x: 8, y: 7.0, z: -11 } },
      ],
    },
  ];
}

function createLevelsForWorld3(): LevelDef[] {
  return [
    {
      id: 'w3_l1',
      worldId: 3,
      levelNumber: 1,
      title: 'Assembly Floor',
      subtitle: 'Industrial Factory Gates',
      hint: 'Absorb the Battery cell to energize the conveyor switch!',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 1.2, z: -12 },
      timePar: 16,
      platforms: [
        { id: 'factory_floor', position: { x: 0, y: 0, z: 0 }, size: { x: 12, y: 1, z: 26 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'el1', type: 'electric', position: { x: 0, y: 1.2, z: 5 } },
      ],
      mechanisms: [
        { id: 'sw1', type: 'electric_switch', position: { x: 0, y: 1.0, z: -2 }, size: { x: 2, y: 2, z: 2 }, requiredAbility: 'electric', targetMechanismId: 'door_f1' },
      ],
      doors: [
        { id: 'door_f1', position: { x: 0, y: 2.5, z: -5 }, size: { x: 8, y: 5, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -3.5, y: 1.5, z: 6 } },
        { id: 's2', position: { x: 3.5, y: 1.5, z: -1 } },
        { id: 's3', position: { x: 0, y: 2.0, z: -10 } },
      ],
    },
    {
      id: 'w3_l2',
      worldId: 3,
      levelNumber: 2,
      title: 'The Steel Crusher',
      subtitle: 'Reinforced Metal Smash',
      hint: 'Break through the reinforced stone blocks by absorbing heavy Iron.',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 1.2, z: -12 },
      timePar: 20,
      platforms: [
        { id: 'floor', position: { x: 0, y: 0, z: 0 }, size: { x: 10, y: 1, z: 26 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'met1', type: 'metal', position: { x: 0, y: 1.2, z: 6 } },
      ],
      destructibles: [
        { id: 'rock1', position: { x: 0, y: 1.5, z: -1 }, size: { x: 8, y: 3, z: 1 }, type: 'cracked_stone' },
      ],
      stars: [
        { id: 's1', position: { x: -3, y: 1.5, z: 8 } },
        { id: 's2', position: { x: 0, y: 2.0, z: -1 } },
        { id: 's3', position: { x: 3, y: 1.5, z: -9 } },
      ],
    },
    {
      id: 'w3_l3',
      worldId: 3,
      levelNumber: 3,
      title: 'Dual Power Grid',
      subtitle: 'Two Electric Cores',
      hint: 'Charge both electric relays to release the master vault lock.',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 1.2, z: -14 },
      timePar: 25,
      platforms: [
        { id: 'floor', position: { x: 0, y: 0, z: 0 }, size: { x: 16, y: 1, z: 30 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'el1', type: 'electric', position: { x: 0, y: 1.2, z: 7 } },
      ],
      mechanisms: [
        { id: 'sw_left', type: 'electric_switch', position: { x: -4, y: 1.0, z: -2 }, size: { x: 2, y: 2, z: 2 }, requiredAbility: 'electric', targetMechanismId: 'door_grid' },
      ],
      doors: [
        { id: 'door_grid', position: { x: 0, y: 2.5, z: -6 }, size: { x: 8, y: 5, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -5, y: 1.5, z: 6 } },
        { id: 's2', position: { x: 5, y: 1.5, z: 0 } },
        { id: 's3', position: { x: 0, y: 2.0, z: -11 } },
      ],
    },
    {
      id: 'w3_l4',
      worldId: 3,
      levelNumber: 4,
      title: 'Smash & Leap',
      subtitle: 'Titan Smash Gauntlet',
      hint: 'Absorb Spring + Metal to perform Titan Smash, crushing barriers while soaring over gaps.',
      playerStart: { x: -6, y: 1.2, z: 8 },
      portalPosition: { x: 6, y: 4.2, z: -8 },
      timePar: 28,
      platforms: [
        { id: 'p1', position: { x: -6, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
        { id: 'p2', position: { x: 0, y: 2.0, z: 0 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'p3', position: { x: 6, y: 3.5, z: -8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'sp1', type: 'spring', position: { x: -7, y: 1.2, z: 6 } },
        { id: 'met1', type: 'metal', position: { x: -5, y: 1.2, z: 6 } },
      ],
      destructibles: [
        { id: 'wall_mid', position: { x: 0, y: 3.5, z: 0 }, size: { x: 4, y: 3, z: 1 }, type: 'cracked_stone' },
      ],
      stars: [
        { id: 's1', position: { x: -6, y: 1.5, z: 9 } },
        { id: 's2', position: { x: 0, y: 4.5, z: 0 } },
        { id: 's3', position: { x: 6, y: 5.0, z: -7 } },
      ],
    },
    {
      id: 'w3_l5',
      worldId: 3,
      levelNumber: 5,
      title: 'Conveyor Bounce',
      subtitle: 'Rubber High-Speed Trampoline',
      hint: 'Bounce against rubber pads to climb the factory ventilation stacks.',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 7.2, z: -10 },
      timePar: 24,
      platforms: [
        { id: 'base', position: { x: 0, y: 0, z: 8 }, size: { x: 8, y: 1, z: 8 }, materialType: 'metal' },
        { id: 'squish_launch', position: { x: 0, y: 0.2, z: 2 }, size: { x: 5, y: 0.6, z: 5 }, materialType: 'bouncy', isSquishy: true, squishyColor: '#f43f5e', squishyBounce: 2.0 },
        { id: 'wall_l', position: { x: -4, y: 5, z: 0 }, size: { x: 1, y: 10, z: 6 }, materialType: 'rubber' },
        { id: 'wall_r', position: { x: 4, y: 5, z: -3 }, size: { x: 1, y: 10, z: 6 }, materialType: 'rubber' },
        { id: 'high_tier', position: { x: 0, y: 6.5, z: -10 }, size: { x: 8, y: 1, z: 8 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'rb1', type: 'rubber', position: { x: 0, y: 1.2, z: 6 } },
      ],
      stars: [
        { id: 's1', position: { x: 0, y: 1.5, z: 9 } },
        { id: 's2', position: { x: -2.5, y: 5.5, z: 0 } },
        { id: 's3', position: { x: 0, y: 8.0, z: -9 } },
      ],
    },
    {
      id: 'w3_l6',
      worldId: 3,
      levelNumber: 6,
      title: 'Hydraulic Pressure',
      subtitle: 'Triple Pressure Switches',
      hint: 'Heavy metal mass is required to compress the hydraulic switches.',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 1.2, z: -14 },
      timePar: 28,
      platforms: [
        { id: 'floor', position: { x: 0, y: 0, z: 0 }, size: { x: 14, y: 1, z: 30 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'met1', type: 'metal', position: { x: 0, y: 1.2, z: 8 } },
      ],
      mechanisms: [
        { id: 'plate1', type: 'pressure_plate', position: { x: -3.5, y: 0.6, z: 0 }, size: { x: 2.5, y: 0.2, z: 2.5 }, requiredMass: 2.5, targetMechanismId: 'door_hyd' },
      ],
      doors: [
        { id: 'door_hyd', position: { x: 0, y: 2.5, z: -6 }, size: { x: 8, y: 5, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: 3.5, y: 1.5, z: 4 } },
        { id: 's2', position: { x: -3.5, y: 1.5, z: 0 } },
        { id: 's3', position: { x: 0, y: 2.0, z: -11 } },
      ],
    },
    {
      id: 'w3_l7',
      worldId: 3,
      levelNumber: 7,
      title: 'Live Wire Bridge',
      subtitle: 'Conductive Flow',
      hint: 'Electrify the conductive floor to bridge the power to the main turbine.',
      playerStart: { x: -6, y: 1.2, z: 8 },
      portalPosition: { x: 6, y: 2.2, z: -8 },
      timePar: 26,
      platforms: [
        { id: 'p1', position: { x: -6, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
        { id: 'wire', position: { x: 0, y: 0.5, z: 0 }, size: { x: 4, y: 0.5, z: 12 }, materialType: 'metal' },
        { id: 'p2', position: { x: 6, y: 1.5, z: -8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'el1', type: 'electric', position: { x: -6, y: 1.2, z: 6 } },
      ],
      mechanisms: [
        { id: 'sw_wire', type: 'electric_switch', position: { x: 6, y: 2.5, z: -6 }, size: { x: 2, y: 2, z: 2 }, requiredAbility: 'electric', targetMechanismId: 'door_wire' },
      ],
      doors: [
        { id: 'door_wire', position: { x: 6, y: 2.5, z: -10 }, size: { x: 4, y: 4, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -6, y: 1.5, z: 9 } },
        { id: 's2', position: { x: 0, y: 1.8, z: 0 } },
        { id: 's3', position: { x: 6, y: 3.0, z: -11 } },
      ],
    },
    {
      id: 'w3_l8',
      worldId: 3,
      levelNumber: 8,
      title: 'Factory Core Meltdown',
      subtitle: 'World 3 Master Trial',
      hint: 'Master electrical conduits, heavy smash, and spring hops to deactivate the core!',
      playerStart: { x: -8, y: 1.2, z: 10 },
      portalPosition: { x: 8, y: 6.2, z: -12 },
      timePar: 40,
      platforms: [
        { id: 's1', position: { x: -8, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
        { id: 's2', position: { x: -2, y: 2.0, z: 2 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 's3', position: { x: 4, y: 4.0, z: -4 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
        { id: 's4', position: { x: 8, y: 5.5, z: -12 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'met1', type: 'metal', position: { x: -8, y: 1.2, z: 6 } },
        { id: 'sp1', type: 'spring', position: { x: -2, y: 3.2, z: 2 } },
        { id: 'el1', type: 'electric', position: { x: 4, y: 5.2, z: -4 } },
      ],
      destructibles: [
        { id: 'dest_core', position: { x: -2, y: 3.5, z: -1 }, size: { x: 4, y: 3, z: 1 }, type: 'cracked_stone' },
      ],
      mechanisms: [
        { id: 'sw_core', type: 'electric_switch', position: { x: 4, y: 5.0, z: -6 }, size: { x: 2, y: 2, z: 2 }, requiredAbility: 'electric', targetMechanismId: 'door_core' },
      ],
      doors: [
        { id: 'door_core', position: { x: 6, y: 5.5, z: -8 }, size: { x: 4, y: 4, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -8, y: 2.0, z: 10 } },
        { id: 's2', position: { x: -2, y: 4.0, z: 2 } },
        { id: 's3', position: { x: 8, y: 7.0, z: -11 } },
      ],
    },
  ];
}

function createLevelsForWorld4(): LevelDef[] {
  return [
    {
      id: 'w4_l1',
      worldId: 4,
      levelNumber: 1,
      title: 'Molten Footsteps',
      subtitle: 'Fire Immunity',
      hint: 'Absorb the Magma Torch to become Fire Blob and traverse hot lava without taking damage!',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 1.2, z: -12 },
      timePar: 16,
      platforms: [
        { id: 'start', position: { x: 0, y: 0, z: 8 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'lava_pool', position: { x: 0, y: -0.3, z: 0 }, size: { x: 12, y: 0.6, z: 12 }, materialType: 'lava', isHazard: true, hazardType: 'lava' },
        { id: 'goal', position: { x: 0, y: 0, z: -10 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fire1', type: 'fire', position: { x: 0, y: 1.2, z: 7 } },
      ],
      stars: [
        { id: 's1', position: { x: -3, y: 1.5, z: 8 } },
        { id: 's2', position: { x: 0, y: 1.5, z: 0 } },
        { id: 's3', position: { x: 3, y: 1.5, z: -9 } },
      ],
    },
    {
      id: 'w4_l2',
      worldId: 4,
      levelNumber: 2,
      title: 'Melting the Glaciers',
      subtitle: 'Thermal Dissolution',
      hint: 'Your Fire aura melts thick ice blocks blocking your pathway!',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 1.2, z: -12 },
      timePar: 18,
      platforms: [
        { id: 'floor', position: { x: 0, y: 0, z: 0 }, size: { x: 10, y: 1, z: 26 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fire1', type: 'fire', position: { x: 0, y: 1.2, z: 6 } },
      ],
      destructibles: [
        { id: 'ice_block', position: { x: 0, y: 1.5, z: -1 }, size: { x: 8, y: 3, z: 1 }, type: 'ice' },
      ],
      stars: [
        { id: 's1', position: { x: -3, y: 1.5, z: 8 } },
        { id: 's2', position: { x: 0, y: 2.0, z: -1 } },
        { id: 's3', position: { x: 3, y: 1.5, z: -10 } },
      ],
    },
    {
      id: 'w4_l3',
      worldId: 4,
      levelNumber: 3,
      title: 'Fusion: Magma Bounce',
      subtitle: 'Fire + Rubber Super Bouncer',
      hint: 'Combine Fire + Rubber to bounce off molten walls and sail over lava lakes!',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 5.2, z: -10 },
      timePar: 22,
      platforms: [
        { id: 'p_start', position: { x: 0, y: 0, z: 8 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'lava_lake', position: { x: 0, y: -0.4, z: 0 }, size: { x: 12, y: 0.6, z: 12 }, materialType: 'lava', isHazard: true, hazardType: 'lava' },
        { id: 'wall_lava_l', position: { x: -4, y: 4, z: 0 }, size: { x: 1, y: 8, z: 6 }, materialType: 'rubber' },
        { id: 'p_goal', position: { x: 0, y: 4.5, z: -10 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fire1', type: 'fire', position: { x: -2, y: 1.2, z: 7 } },
        { id: 'rb1', type: 'rubber', position: { x: 2, y: 1.2, z: 7 } },
      ],
      stars: [
        { id: 's1', position: { x: 0, y: 1.5, z: 9 } },
        { id: 's2', position: { x: -2.5, y: 4.5, z: 0 } },
        { id: 's3', position: { x: 0, y: 6.0, z: -9 } },
      ],
    },
    {
      id: 'w4_l4',
      worldId: 4,
      levelNumber: 4,
      title: 'Fusion: Thermo Vapor',
      subtitle: 'Fire + Ice Steam Alchemy',
      hint: 'Combine Fire + Ice to generate pressurized steam, creating safe vapor over hazardous terrain!',
      playerStart: { x: -6, y: 1.2, z: 8 },
      portalPosition: { x: 6, y: 2.2, z: -8 },
      timePar: 25,
      platforms: [
        { id: 'p1', position: { x: -6, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'hazards', position: { x: 0, y: -0.3, z: 0 }, size: { x: 12, y: 0.6, z: 12 }, materialType: 'lava', isHazard: true, hazardType: 'lava' },
        { id: 'p2', position: { x: 6, y: 1.5, z: -8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fire1', type: 'fire', position: { x: -7, y: 1.2, z: 6 } },
        { id: 'ice1', type: 'ice', position: { x: -5, y: 1.2, z: 6 } },
      ],
      destructibles: [
        { id: 'ice_mid', position: { x: 6, y: 2.5, z: -4 }, size: { x: 4, y: 3, z: 1 }, type: 'ice' },
      ],
      stars: [
        { id: 's1', position: { x: -6, y: 1.5, z: 9 } },
        { id: 's2', position: { x: 0, y: 1.8, z: 0 } },
        { id: 's3', position: { x: 6, y: 3.0, z: -10 } },
      ],
    },
    {
      id: 'w4_l5',
      worldId: 4,
      levelNumber: 5,
      title: 'Magma Stepping Stones',
      subtitle: 'Timed Lava Geysers',
      hint: 'Leap across the volcanic pillars with high-powered Spring or Magma Bounce.',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 4.2, z: -12 },
      timePar: 26,
      platforms: [
        { id: 'p1', position: { x: 0, y: 0, z: 10 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'p2', position: { x: 0, y: 1.5, z: 3 }, size: { x: 4, y: 1, z: 4 }, materialType: 'stone' },
        { id: 'p3', position: { x: 0, y: 3.0, z: -4 }, size: { x: 4, y: 1, z: 4 }, materialType: 'stone' },
        { id: 'p4', position: { x: 0, y: 3.8, z: -12 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fire1', type: 'fire', position: { x: 0, y: 1.2, z: 8 } },
        { id: 'sp1', type: 'spring', position: { x: 0, y: 2.7, z: 3 } },
      ],
      stars: [
        { id: 's1', position: { x: 2, y: 1.5, z: 10 } },
        { id: 's2', position: { x: -2, y: 3.5, z: 0 } },
        { id: 's3', position: { x: 0, y: 5.5, z: -11 } },
      ],
    },
    {
      id: 'w4_l6',
      worldId: 4,
      levelNumber: 6,
      title: 'Obsidian Gates',
      subtitle: 'Heavy Pressure & Flame',
      hint: 'Switch between Fire (to cross lava) and Metal (to trigger the heavy switch).',
      playerStart: { x: -6, y: 1.2, z: 8 },
      portalPosition: { x: 6, y: 1.2, z: -8 },
      timePar: 32,
      platforms: [
        { id: 'p1', position: { x: -6, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'lava_bridge', position: { x: 0, y: -0.3, z: 0 }, size: { x: 12, y: 0.6, z: 12 }, materialType: 'lava', isHazard: true, hazardType: 'lava' },
        { id: 'p2', position: { x: 6, y: 0, z: -8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fire1', type: 'fire', position: { x: -6, y: 1.2, z: 6 } },
        { id: 'met1', type: 'metal', position: { x: 6, y: 1.2, z: -6 } },
      ],
      mechanisms: [
        { id: 'obs_plate', type: 'pressure_plate', position: { x: 6, y: 0.6, z: -6 }, size: { x: 2.5, y: 0.2, z: 2.5 }, requiredMass: 2.5, targetMechanismId: 'door_obs' },
      ],
      doors: [
        { id: 'door_obs', position: { x: 6, y: 2.5, z: -9 }, size: { x: 4, y: 4, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -6, y: 1.5, z: 9 } },
        { id: 's2', position: { x: 0, y: 1.8, z: 0 } },
        { id: 's3', position: { x: 6, y: 2.0, z: -10 } },
      ],
    },
    {
      id: 'w4_l7',
      worldId: 4,
      levelNumber: 7,
      title: 'The Caldera Chasm',
      subtitle: 'Aerial Thermal Leap',
      hint: 'Thermal updrafts from lava make bouncing even more explosive.',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 6.2, z: -12 },
      timePar: 26,
      platforms: [
        { id: 'p_start', position: { x: 0, y: 0, z: 10 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'p_mid', position: { x: 0, y: 3.0, z: 0 }, size: { x: 6, y: 1, z: 6 }, materialType: 'rubber' },
        { id: 'p_goal', position: { x: 0, y: 5.5, z: -10 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fire1', type: 'fire', position: { x: -2, y: 1.2, z: 8 } },
        { id: 'rb1', type: 'rubber', position: { x: 2, y: 1.2, z: 8 } },
      ],
      stars: [
        { id: 's1', position: { x: 0, y: 1.5, z: 11 } },
        { id: 's2', position: { x: 0, y: 4.8, z: 0 } },
        { id: 's3', position: { x: 0, y: 7.0, z: -9 } },
      ],
    },
    {
      id: 'w4_l8',
      worldId: 4,
      levelNumber: 8,
      title: 'Inferno Throne Trial',
      subtitle: 'World 4 Master Trial',
      hint: 'Melt barriers, bounce across lava columns, and conquer the volcano pinnacle!',
      playerStart: { x: -8, y: 1.2, z: 10 },
      portalPosition: { x: 8, y: 7.2, z: -12 },
      timePar: 42,
      platforms: [
        { id: 's1', position: { x: -8, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 's2', position: { x: -2, y: 2.5, z: 2 }, size: { x: 6, y: 1, z: 6 }, materialType: 'rubber' },
        { id: 'lava_ocean', position: { x: 0, y: -0.5, z: -2 }, size: { x: 18, y: 0.6, z: 16 }, materialType: 'lava', isHazard: true, hazardType: 'lava' },
        { id: 's3', position: { x: 4, y: 5.0, z: -6 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 's4', position: { x: 8, y: 6.5, z: -12 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fire1', type: 'fire', position: { x: -8, y: 1.2, z: 6 } },
        { id: 'rb1', type: 'rubber', position: { x: -2, y: 3.7, z: 2 } },
        { id: 'sp1', type: 'spring', position: { x: 4, y: 6.2, z: -6 } },
      ],
      destructibles: [
        { id: 'ice_throne', position: { x: 4, y: 6.5, z: -6 }, size: { x: 4, y: 3, z: 1 }, type: 'ice' },
      ],
      stars: [
        { id: 's1', position: { x: -8, y: 2.0, z: 10 } },
        { id: 's2', position: { x: -2, y: 4.5, z: 2 } },
        { id: 's3', position: { x: 8, y: 8.0, z: -11 } },
      ],
    },
  ];
}

function createLevelsForWorld5(): LevelDef[] {
  return [
    {
      id: 'w5_l1',
      worldId: 5,
      levelNumber: 1,
      title: 'Magnetic Polarity',
      subtitle: 'Attracting Ferrous Objects',
      hint: 'Absorb the Horseshoe Magnet to attract metallic stars and metal fragments from a distance!',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 1.2, z: -12 },
      timePar: 16,
      platforms: [
        { id: 'floor', position: { x: 0, y: 0, z: 0 }, size: { x: 12, y: 1, z: 26 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'mag1', type: 'magnetic', position: { x: 0, y: 1.2, z: 6 } },
      ],
      stars: [
        { id: 's1', position: { x: -4, y: 2.5, z: 2 } },
        { id: 's2', position: { x: 4, y: 2.5, z: -2 } },
        { id: 's3', position: { x: 0, y: 2.5, z: -9 } },
      ],
    },
    {
      id: 'w5_l2',
      worldId: 5,
      levelNumber: 2,
      title: 'The Magnetic Bridge',
      subtitle: 'Pulling Metal Platforms',
      hint: 'Use your Magnetic field to draw movable metal bridges toward your position.',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 1.2, z: -12 },
      timePar: 20,
      platforms: [
        { id: 'start', position: { x: 0, y: 0, z: 8 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'bridge', position: { x: 0, y: 0, z: 0 }, size: { x: 6, y: 0.8, z: 8 }, materialType: 'metal' },
        { id: 'goal', position: { x: 0, y: 0, z: -10 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'mag1', type: 'magnetic', position: { x: 0, y: 1.2, z: 6 } },
      ],
      stars: [
        { id: 's1', position: { x: -3, y: 1.5, z: 8 } },
        { id: 's2', position: { x: 0, y: 1.5, z: 0 } },
        { id: 's3', position: { x: 3, y: 1.5, z: -9 } },
      ],
    },
    {
      id: 'w5_l3',
      worldId: 5,
      levelNumber: 3,
      title: 'Fusion: Graviton Lodestone',
      subtitle: 'Magnetic + Metal Singularity',
      hint: 'Combine Magnetic + Metal to form Graviton Lodestone, creating massive gravitational pull!',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 1.2, z: -14 },
      timePar: 24,
      platforms: [
        { id: 'floor', position: { x: 0, y: 0, z: 0 }, size: { x: 14, y: 1, z: 30 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'mag1', type: 'magnetic', position: { x: -2.5, y: 1.2, z: 8 } },
        { id: 'met1', type: 'metal', position: { x: 2.5, y: 1.2, z: 8 } },
      ],
      destructibles: [
        { id: 'heavy_gate', position: { x: 0, y: 1.5, z: -2 }, size: { x: 8, y: 3, z: 1 }, type: 'cracked_stone' },
      ],
      stars: [
        { id: 's1', position: { x: -4, y: 1.5, z: 6 } },
        { id: 's2', position: { x: 0, y: 2.5, z: -2 } },
        { id: 's3', position: { x: 4, y: 1.5, z: -11 } },
      ],
    },
    {
      id: 'w5_l4',
      worldId: 5,
      levelNumber: 4,
      title: 'Polarity Jump',
      subtitle: 'Magnetic Spring Leaps',
      hint: 'Magnetically tether yourself before launching from high spring bounce pads.',
      playerStart: { x: -6, y: 1.2, z: 8 },
      portalPosition: { x: 6, y: 4.2, z: -8 },
      timePar: 26,
      platforms: [
        { id: 'p1', position: { x: -6, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'p2', position: { x: 0, y: 2.0, z: 0 }, size: { x: 5, y: 1, z: 5 }, materialType: 'metal' },
        { id: 'p3', position: { x: 6, y: 3.5, z: -8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'mag1', type: 'magnetic', position: { x: -6, y: 1.2, z: 6 } },
        { id: 'sp1', type: 'spring', position: { x: 0, y: 3.2, z: 0 } },
      ],
      stars: [
        { id: 's1', position: { x: -6, y: 1.5, z: 9 } },
        { id: 's2', position: { x: 0, y: 4.5, z: 0 } },
        { id: 's3', position: { x: 6, y: 5.0, z: -7 } },
      ],
    },
    {
      id: 'w5_l5',
      worldId: 5,
      levelNumber: 5,
      title: 'Magnetic Rails',
      subtitle: 'Zero Drag Metal Sliding',
      hint: 'Combine Ice and Magnetic to create magnetic rail gliding at blazing velocities.',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 1.2, z: -14 },
      timePar: 20,
      platforms: [
        { id: 'rail', position: { x: 0, y: 0, z: 0 }, size: { x: 8, y: 1, z: 32 }, materialType: 'metal', friction: 0.05 },
      ],
      absorbables: [
        { id: 'mag1', type: 'magnetic', position: { x: -2, y: 1.2, z: 8 } },
        { id: 'ice1', type: 'ice', position: { x: 2, y: 1.2, z: 8 } },
      ],
      stars: [
        { id: 's1', position: { x: -2.5, y: 1.5, z: 4 } },
        { id: 's2', position: { x: 2.5, y: 1.5, z: -4 } },
        { id: 's3', position: { x: 0, y: 2.0, z: -11 } },
      ],
    },
    {
      id: 'w5_l6',
      worldId: 5,
      levelNumber: 6,
      title: 'Flux Relay',
      subtitle: 'Powering Magnetic Solenoids',
      hint: 'Absorb Electric to power the magnetic coils and unlock the dimensional portal.',
      playerStart: { x: -6, y: 1.2, z: 8 },
      portalPosition: { x: 6, y: 2.2, z: -8 },
      timePar: 28,
      platforms: [
        { id: 'p1', position: { x: -6, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
        { id: 'bridge', position: { x: 0, y: 1.0, z: 0 }, size: { x: 4, y: 0.8, z: 10 }, materialType: 'metal' },
        { id: 'p2', position: { x: 6, y: 1.8, z: -8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'el1', type: 'electric', position: { x: -6, y: 1.2, z: 6 } },
        { id: 'mag1', type: 'magnetic', position: { x: 0, y: 2.2, z: 0 } },
      ],
      mechanisms: [
        { id: 'sw_flux', type: 'electric_switch', position: { x: 6, y: 2.8, z: -6 }, size: { x: 2, y: 2, z: 2 }, requiredAbility: 'electric', targetMechanismId: 'door_flux' },
      ],
      doors: [
        { id: 'door_flux', position: { x: 6, y: 2.8, z: -10 }, size: { x: 4, y: 4, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -6, y: 1.5, z: 9 } },
        { id: 's2', position: { x: 0, y: 2.5, z: 0 } },
        { id: 's3', position: { x: 6, y: 3.2, z: -11 } },
      ],
    },
    {
      id: 'w5_l7',
      worldId: 5,
      levelNumber: 7,
      title: 'Lodestone Catapult',
      subtitle: 'Magnetic Acceleration',
      hint: 'Combine Magnetic with Rubber to bounce and slingshot between magnetic pillars.',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 6.2, z: -12 },
      timePar: 28,
      platforms: [
        { id: 'start', position: { x: 0, y: 0, z: 10 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'p_mag1', position: { x: -4, y: 3.5, z: 0 }, size: { x: 1, y: 7, z: 6 }, materialType: 'rubber' },
        { id: 'p_mag2', position: { x: 4, y: 4.5, z: -4 }, size: { x: 1, y: 9, z: 6 }, materialType: 'rubber' },
        { id: 'goal', position: { x: 0, y: 5.5, z: -10 }, size: { x: 8, y: 1, z: 6 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'mag1', type: 'magnetic', position: { x: -2, y: 1.2, z: 8 } },
        { id: 'rb1', type: 'rubber', position: { x: 2, y: 1.2, z: 8 } },
      ],
      stars: [
        { id: 's1', position: { x: 0, y: 1.5, z: 11 } },
        { id: 's2', position: { x: -2.5, y: 5.0, z: 0 } },
        { id: 's3', position: { x: 0, y: 7.0, z: -9 } },
      ],
    },
    {
      id: 'w5_l8',
      worldId: 5,
      levelNumber: 8,
      title: 'Singularity Apex',
      subtitle: 'World 5 Master Trial',
      hint: 'Use Graviton Lodestone to master metal barriers, switches, and long-range magnet attraction!',
      playerStart: { x: -8, y: 1.2, z: 10 },
      portalPosition: { x: 8, y: 7.2, z: -12 },
      timePar: 45,
      platforms: [
        { id: 's1', position: { x: -8, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
        { id: 's2', position: { x: -2, y: 2.5, z: 2 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
        { id: 's3', position: { x: 4, y: 5.0, z: -4 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
        { id: 's4', position: { x: 8, y: 6.5, z: -12 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
      ],
      absorbables: [
        { id: 'mag1', type: 'magnetic', position: { x: -8, y: 1.2, z: 6 } },
        { id: 'met1', type: 'metal', position: { x: -2, y: 3.7, z: 2 } },
        { id: 'sp1', type: 'spring', position: { x: 4, y: 6.2, z: -4 } },
      ],
      destructibles: [
        { id: 'dest_apex', position: { x: 4, y: 6.5, z: -4 }, size: { x: 4, y: 3, z: 1 }, type: 'cracked_stone' },
      ],
      stars: [
        { id: 's1', position: { x: -8, y: 2.0, z: 10 } },
        { id: 's2', position: { x: -2, y: 4.5, z: 2 } },
        { id: 's3', position: { x: 8, y: 8.0, z: -11 } },
      ],
    },
  ];
}

function createLevelsForWorld6(): LevelDef[] {
  return [
    {
      id: 'w6_l1',
      worldId: 6,
      levelNumber: 1,
      title: 'Feather on the Breeze',
      subtitle: 'Gentle Glide',
      hint: 'Absorb the Golden Feather and hold [SPACE] mid-air to float gracefully across vast chasms!',
      playerStart: { x: 0, y: 4.2, z: 12 },
      portalPosition: { x: 0, y: 1.2, z: -14 },
      timePar: 16,
      platforms: [
        { id: 'high_cliff', position: { x: 0, y: 3.0, z: 10 }, size: { x: 8, y: 1, z: 8 }, materialType: 'stone' },
        { id: 'distant_island', position: { x: 0, y: 0, z: -12 }, size: { x: 8, y: 1, z: 8 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fe1', type: 'feather', position: { x: 0, y: 4.2, z: 8 } },
      ],
      stars: [
        { id: 's1', position: { x: -2.5, y: 4.5, z: 10 } },
        { id: 's2', position: { x: 0, y: 3.2, z: -1 } },
        { id: 's3', position: { x: 2.5, y: 1.5, z: -12 } },
      ],
    },
    {
      id: 'w6_l2',
      worldId: 6,
      levelNumber: 2,
      title: 'Thermal Updrafts',
      subtitle: 'Wind Current Elevator',
      hint: 'While in Feather form, wind vents will lift you high above into the sky.',
      playerStart: { x: 0, y: 1.2, z: 10 },
      portalPosition: { x: 0, y: 7.2, z: -10 },
      timePar: 20,
      platforms: [
        { id: 'start', position: { x: 0, y: 0, z: 8 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'floating_temple', position: { x: 0, y: 6.5, z: -10 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fe1', type: 'feather', position: { x: 0, y: 1.2, z: 6 } },
      ],
      mechanisms: [
        { id: 'wind1', type: 'wind_vent', position: { x: 0, y: 0.5, z: -1 }, size: { x: 4, y: 8, z: 4 } },
      ],
      stars: [
        { id: 's1', position: { x: -3, y: 1.5, z: 8 } },
        { id: 's2', position: { x: 0, y: 5.5, z: -1 } },
        { id: 's3', position: { x: 3, y: 8.0, z: -9 } },
      ],
    },
    {
      id: 'w6_l3',
      worldId: 6,
      levelNumber: 3,
      title: 'Fusion: Sky Glider',
      subtitle: 'Feather + Spring Stratosphere Flight',
      hint: 'Combine Feather + Spring to launch sky-high and glide across the entire sky archipelago!',
      playerStart: { x: -8, y: 1.2, z: 10 },
      portalPosition: { x: 8, y: 4.2, z: -12 },
      timePar: 22,
      platforms: [
        { id: 'p_start', position: { x: -8, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'cloud_squish', position: { x: 0, y: 1.0, z: -2 }, size: { x: 5, y: 0.8, z: 5 }, materialType: 'bouncy', isSquishy: true, squishyColor: '#a855f7', squishyBounce: 2.3 },
        { id: 'p_goal', position: { x: 8, y: 3.5, z: -12 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fe1', type: 'feather', position: { x: -9, y: 1.2, z: 6 } },
        { id: 'sp1', type: 'spring', position: { x: -7, y: 1.2, z: 6 } },
      ],
      stars: [
        { id: 's1', position: { x: -8, y: 1.5, z: 9 } },
        { id: 's2', position: { x: 0, y: 6.5, z: -2 } },
        { id: 's3', position: { x: 8, y: 5.0, z: -11 } },
      ],
    },
    {
      id: 'w6_l4',
      worldId: 6,
      levelNumber: 4,
      title: 'The Sky Archipelago',
      subtitle: 'Floating Islands Hop',
      hint: 'Glide between scattered floating clouds to collect all star fragments.',
      playerStart: { x: 0, y: 3.2, z: 12 },
      portalPosition: { x: 0, y: 3.2, z: -12 },
      timePar: 26,
      platforms: [
        { id: 'c1', position: { x: 0, y: 2.0, z: 10 }, size: { x: 5, y: 1, z: 5 }, materialType: 'stone' },
        { id: 'c2', position: { x: -5, y: 2.0, z: 3 }, size: { x: 4, y: 1, z: 4 }, materialType: 'stone' },
        { id: 'c3', position: { x: 5, y: 2.0, z: -3 }, size: { x: 4, y: 1, z: 4 }, materialType: 'stone' },
        { id: 'c4', position: { x: 0, y: 2.0, z: -10 }, size: { x: 5, y: 1, z: 5 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fe1', type: 'feather', position: { x: 0, y: 3.2, z: 8 } },
      ],
      stars: [
        { id: 's1', position: { x: -5, y: 3.5, z: 3 } },
        { id: 's2', position: { x: 5, y: 3.5, z: -3 } },
        { id: 's3', position: { x: 0, y: 4.0, z: -9 } },
      ],
    },
    {
      id: 'w6_l5',
      worldId: 6,
      levelNumber: 5,
      title: 'Weight vs Wind',
      subtitle: 'Feather and Metal Switching',
      hint: 'Use Feather to glide across the gap, then switch to Metal to trigger the heavy anchor plate.',
      playerStart: { x: -6, y: 3.2, z: 8 },
      portalPosition: { x: 6, y: 1.2, z: -8 },
      timePar: 30,
      platforms: [
        { id: 'p1', position: { x: -6, y: 2.0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'p2', position: { x: 6, y: 0, z: -8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fe1', type: 'feather', position: { x: -6, y: 3.2, z: 6 } },
        { id: 'met1', type: 'metal', position: { x: 6, y: 1.2, z: -6 } },
      ],
      mechanisms: [
        { id: 'anchor_plate', type: 'pressure_plate', position: { x: 6, y: 0.6, z: -6 }, size: { x: 2.5, y: 0.2, z: 2.5 }, requiredMass: 2.5, targetMechanismId: 'door_sky' },
      ],
      doors: [
        { id: 'door_sky', position: { x: 6, y: 2.5, z: -9 }, size: { x: 4, y: 4, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -6, y: 3.5, z: 9 } },
        { id: 's2', position: { x: 0, y: 3.0, z: 0 } },
        { id: 's3', position: { x: 6, y: 2.0, z: -10 } },
      ],
    },
    {
      id: 'w6_l6',
      worldId: 6,
      levelNumber: 6,
      title: 'Thundercloud Circuit',
      subtitle: 'Electric Glider',
      hint: 'Glide through thunderclouds with Electric power to charge mid-air relays.',
      playerStart: { x: -6, y: 4.2, z: 8 },
      portalPosition: { x: 6, y: 2.2, z: -8 },
      timePar: 28,
      platforms: [
        { id: 'p1', position: { x: -6, y: 3.0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'p_mid', position: { x: 0, y: 1.5, z: 0 }, size: { x: 5, y: 1, z: 5 }, materialType: 'metal' },
        { id: 'p2', position: { x: 6, y: 1.5, z: -8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fe1', type: 'feather', position: { x: -7, y: 4.2, z: 6 } },
        { id: 'el1', type: 'electric', position: { x: -5, y: 4.2, z: 6 } },
      ],
      mechanisms: [
        { id: 'sw_cloud', type: 'electric_switch', position: { x: 0, y: 2.5, z: 0 }, size: { x: 2, y: 2, z: 2 }, requiredAbility: 'electric', targetMechanismId: 'door_cloud' },
      ],
      doors: [
        { id: 'door_cloud', position: { x: 6, y: 2.5, z: -6 }, size: { x: 4, y: 4, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -6, y: 4.5, z: 9 } },
        { id: 's2', position: { x: 0, y: 3.5, z: 0 } },
        { id: 's3', position: { x: 6, y: 3.0, z: -10 } },
      ],
    },
    {
      id: 'w6_l7',
      worldId: 6,
      levelNumber: 7,
      title: 'Zephyr Spiral',
      subtitle: 'Ascending Air Geysers',
      hint: 'Chain multiple wind vents in sequence to climb to the pinnacle of the Sky Kingdom.',
      playerStart: { x: 0, y: 1.2, z: 12 },
      portalPosition: { x: 0, y: 9.2, z: -12 },
      timePar: 32,
      platforms: [
        { id: 'start', position: { x: 0, y: 0, z: 10 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'step_mid', position: { x: 0, y: 4.0, z: 0 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
        { id: 'zenith', position: { x: 0, y: 8.5, z: -10 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'fe1', type: 'feather', position: { x: 0, y: 1.2, z: 8 } },
        { id: 'sp1', type: 'spring', position: { x: 0, y: 5.2, z: 0 } },
      ],
      mechanisms: [
        { id: 'vent1', type: 'wind_vent', position: { x: 0, y: 0.5, z: 4 }, size: { x: 3, y: 6, z: 3 } },
        { id: 'vent2', type: 'wind_vent', position: { x: 0, y: 4.5, z: -4 }, size: { x: 3, y: 6, z: 3 } },
      ],
      stars: [
        { id: 's1', position: { x: 0, y: 1.5, z: 11 } },
        { id: 's2', position: { x: 0, y: 5.5, z: 0 } },
        { id: 's3', position: { x: 0, y: 10.0, z: -9 } },
      ],
    },
    {
      id: 'w6_l8',
      worldId: 6,
      levelNumber: 8,
      title: 'The Grand Evolution Pinnacle',
      subtitle: 'The Ultimate Master Trial',
      hint: 'Bring together all abilities and combinations to solve the ultimate grand trial and become the Apex Blob!',
      playerStart: { x: -10, y: 1.2, z: 10 },
      portalPosition: { x: 10, y: 10.2, z: -12 },
      timePar: 50,
      platforms: [
        { id: 's1', position: { x: -10, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'grass' },
        { id: 's2', position: { x: -4, y: 2.5, z: 2 }, size: { x: 6, y: 1, z: 6 }, materialType: 'ice' },
        { id: 's3', position: { x: 2, y: 5.5, z: -4 }, size: { x: 6, y: 1, z: 6 }, materialType: 'metal' },
        { id: 's4', position: { x: 10, y: 9.5, z: -12 }, size: { x: 8, y: 1, z: 8 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'sp1', type: 'spring', position: { x: -10, y: 1.2, z: 6 } },
        { id: 'fe1', type: 'feather', position: { x: -4, y: 3.7, z: 2 } },
        { id: 'met1', type: 'metal', position: { x: 2, y: 6.7, z: -4 } },
        { id: 'el1', type: 'electric', position: { x: 2, y: 6.7, z: -2 } },
      ],
      destructibles: [
        { id: 'dest_final', position: { x: 2, y: 7.0, z: -5 }, size: { x: 4, y: 3, z: 1 }, type: 'cracked_stone' },
      ],
      mechanisms: [
        { id: 'sw_final', type: 'electric_switch', position: { x: 10, y: 10.5, z: -10 }, size: { x: 2, y: 2, z: 2 }, requiredAbility: 'electric', targetMechanismId: 'door_final' },
      ],
      doors: [
        { id: 'door_final', position: { x: 10, y: 11.5, z: -12 }, size: { x: 4, y: 4, z: 0.8 }, openAxis: 'y' },
      ],
      stars: [
        { id: 's1', position: { x: -10, y: 2.0, z: 10 } },
        { id: 's2', position: { x: -4, y: 4.5, z: 2 } },
        { id: 's3', position: { x: 10, y: 11.5, z: -11 } },
      ],
    },
  ];
}

export const WORLDS: WorldDef[] = [
  {
    id: 1,
    name: 'Green Meadows',
    theme: 'meadows',
    tagline: 'Spring Leaps & Rolling Hills',
    color: '#22c55e', // Emerald Green
    skyColor: '#bae6fd',
    groundColor: '#4ade80',
    levels: createLevelsForWorld1(),
  },
  {
    id: 2,
    name: 'Frozen Valley',
    theme: 'frozen',
    tagline: 'Zero Friction & Glacial Slides',
    color: '#06b6d4', // Cyan
    skyColor: '#e0f2fe',
    groundColor: '#a5f3fc',
    levels: createLevelsForWorld2(),
  },
  {
    id: 3,
    name: 'Industrial Factory',
    theme: 'factory',
    tagline: 'Heavy Metal & Electric Circuits',
    color: '#f59e0b', // Amber / Orange
    skyColor: '#cbd5e1',
    groundColor: '#64748b',
    levels: createLevelsForWorld3(),
  },
  {
    id: 4,
    name: 'Volcanic Kingdom',
    theme: 'volcanic',
    tagline: 'Molten Lava & Thermal Ricochet',
    color: '#ef4444', // Red
    skyColor: '#fed7aa',
    groundColor: '#7f1d1d',
    levels: createLevelsForWorld4(),
  },
  {
    id: 5,
    name: 'Magnetic Dimension',
    theme: 'magnetic',
    tagline: 'Polar Attraction & Lodestone Singularity',
    color: '#8b5cf6', // Violet
    skyColor: '#ede9fe',
    groundColor: '#4c1d95',
    levels: createLevelsForWorld5(),
  },
  {
    id: 6,
    name: 'Sky Kingdom',
    theme: 'sky',
    tagline: 'Zephyr Gliding & Cloud Archipelago',
    color: '#38bdf8', // Sky Blue
    skyColor: '#f0f9ff',
    groundColor: '#7dd3fc',
    levels: createLevelsForWorld6(),
  },
];
