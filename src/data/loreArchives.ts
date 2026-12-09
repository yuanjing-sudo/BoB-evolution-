/**
 * Blob Evolution - Deep Field Lore Archives, Enemy Dossier, & Physics Field Manual
 */

export interface WorldChronicle {
  worldId: number;
  name: string;
  classification: string;
  ambientHazard: string;
  dominantForms: string[];
  summary: string;
  fieldNote: string;
}

export interface EnemyDossierEntry {
  id: string;
  name: string;
  threatLevel: 'Low' | 'Moderate' | 'High' | 'Apex';
  primaryRealm: string;
  behavior: string;
  counters: string[];
  lore: string;
}

export interface PhysicsPrincipleDoc {
  id: string;
  title: string;
  category: 'Movement' | 'Evolution' | 'Surfaces' | 'Puzzles';
  summary: string;
  tacticalTip: string;
}

export const WORLD_CHRONICLES: WorldChronicle[] = [
  { worldId: 1, name: 'Green Meadows', classification: 'Biosphere Horizon Sector I', ambientHazard: 'Crosswind breezes & morning meadow fog', dominantForms: ['Spring', 'Feather', 'Rubber'], summary: 'Sunlit rolling grass plateaus where early proto-blobs first learned kinetic assimilation from coil springs.', fieldNote: 'Squishy magenta cushions embedded in clearings amplify bounce velocity when Jump is held.' },
  { worldId: 2, name: 'Frozen Valley', classification: 'Sub-Zero Cryo Shelf', ambientHazard: 'Blizzard flurries that glaze surfaces', dominantForms: ['Ice', 'Fire', 'Superconductor'], summary: 'Glacial crystalline spans hovering above freezing depths where low friction carries fast momentum.', fieldNote: 'Ice form skims safely over liquid water pools; Fire melts frozen ice barricades.' },
  { worldId: 3, name: 'Industrial Factory', classification: 'Automated Foundry Grid', ambientHazard: 'Turbine exhaust drafts & smog haze', dominantForms: ['Metal', 'Electric', 'Titan Smash'], summary: 'Heavy girder catwalks, conveyor rails, and steel security vaults powered by capacitor relays.', fieldNote: 'Standard forms are too buoyant for floor plates — assimilate Metal or drag Iron Crates.' },
  { worldId: 4, name: 'Volcanic Kingdom', classification: 'Caldera Magma Mantle', ambientHazard: 'Magma thermal updrafts & ash blasts', dominantForms: ['Fire', 'Rubber', 'Magma Bounce'], summary: 'Obsidian spires towering above molten lava pools where rising thermal plumes buoy aerial forms.', fieldNote: 'Heat Switches along fortress walls respond exclusively to Fire or Magma-infused contact.' },
  { worldId: 5, name: 'Magnetic Dimension', classification: 'Neodymium Flux Anomaly', ambientHazard: 'Polar electromagnetic storms', dominantForms: ['Magnetic', 'Graviton', 'Antigravity'], summary: 'Suspended ferrite monoliths orbiting attractor rings. Distant star fragments gravitate straight toward magnetized blobs.', fieldNote: 'Magnetic pulses pull heavy Iron Crates horizontally onto distant pressure plates.' },
  { worldId: 6, name: 'Sky Kingdom', classification: 'Cumulus Archipelago', ambientHazard: 'Jetstream gusts & stratospheric mist', dominantForms: ['Feather', 'Sky Glider', 'Chrono Seraph'], summary: 'High-altitude marble temples connected solely by vertical wind geysers and fragile floating islands.', fieldNote: 'Hold Space while airborne in Feather or Sky Glider form to enter low-descent glide.' },
  { worldId: 7, name: 'Quantum Nexus', classification: 'Tachyon Simulation Lattice', ambientHazard: 'Static squalls & conveyor speed rails', dominantForms: ['Superconductor', 'Chrono', 'Solarflare'], summary: 'Digital crystalline circuit boards linking warp teleporter chambers, conveyances, and reinforced bulkheads.', fieldNote: 'Combine three distinct elemental strands inside Nexus stages to awaken Tri-Fusions.' },
  { worldId: 8, name: 'Cosmic Void Citadel', classification: 'Singularity Core Domain', ambientHazard: 'Dark-matter static & void distortions', dominantForms: ['Shadow Phase', 'Prism Crystal', 'Cosmic Apex'], summary: 'The obsidian seat of Void Chronarch, where gravity elevators and elite sentinels guard the final portal.', fieldNote: 'Shadow Phase slips cleanly through locked barrier gates without needing switches.' },
];

export const ENEMY_DOSSIER: EnemyDossierEntry[] = [
  { id: 'patrol_slime', name: 'Crimson Patrol Slime', threatLevel: 'Low', primaryRealm: 'Green Meadows & Gauntlets', behavior: 'Paces briskly along bridges, knocking unarmored blobs backward.', counters: ['Stomp from above', 'Crush horizontally with Metal or Titan Smash'], lore: 'Wild territorial slimes energized by stray crystal shards.' },
  { id: 'frost_turret', name: 'Cryo Shard Turret', threatLevel: 'Moderate', primaryRealm: 'Frozen Valley & Reactors', behavior: 'Anchored crystal spire guarding icy choke points.', counters: ['Melt with Fire or Solarflare', 'Downward aerial stomp'], lore: 'Ancient permafrost defense pylons tuned to repel cold intruders.' },
  { id: 'ember_wisp', name: 'Caldera Ember Wisp', threatLevel: 'Moderate', primaryRealm: 'Volcanic Kingdom & Ferries', behavior: 'Orbits magma bridges in sinusoidal vertical arcs.', counters: ['Douse with Ice / Glacial Colossus', 'Pass unscathed while Fire-immune', 'Stomp'], lore: 'Condensed plasma spirits spawned above active caldera fissures.' },
  { id: 'volt_drone', name: 'Arc Volt Drone', threatLevel: 'High', primaryRealm: 'Factory & Quantum Nexus', behavior: 'Hovering gyroscope wrapped in a live high-voltage ring.', counters: ['Short-circuit with Electric or Superconductor', 'Crush with Metal'], lore: 'Factory security spheres patrolling conductive corridors.' },
  { id: 'void_sentinel', name: 'Citadel Void Sentinel', threatLevel: 'Apex', primaryRealm: 'Cosmic Void Citadel', behavior: 'Monolithic dark-matter construct guarding Boss vaults and final portals.', counters: ['Shadow Phase slip-through', 'Heavy Metal or Tri-Fusion smash', 'Top stomp'], lore: 'Forged from compressed event-horizon alloys loyal to Void Chronarch.' },
];

export const PHYSICS_FIELD_MANUAL: PhysicsPrincipleDoc[] = [
  { id: 'momentum_coyote', title: 'Coyote Time & Jump Buffering', category: 'Movement', summary: 'You retain a 150ms forgiveness window after rolling off ledges, and pressing Space just before landing queues an instant rebound jump.', tacticalTip: 'Time Space right at touchdown on magenta squishy cushions for super-jumps.' },
  { id: 'absorption_order', title: 'Multi-Element Assimilation & Auto-Fusion', category: 'Evolution', summary: 'Press Q to cycle any previously absorbed ability in the level. Absorbing compatible pairs or triples automatically fuses higher tiers.', tacticalTip: 'Swap back to Heavy Metal before iron plates even after learning agile forms.' },
  { id: 'surface_behavior', title: 'Deck Materials & Squishy Cushions', category: 'Surfaces', summary: 'Ice strips traction to 8%; Rubber bounces off vertical walls; Conveyors apply belt thrust; Water requires Ice; Lava requires Fire.', tacticalTip: 'Use Superconductor on backward conveyor tracks over water trenches.' },
  { id: 'puzzle_devices', title: 'Switches, Crates & Boss Pylons', category: 'Puzzles', summary: 'Heavy Plates need mass >= 2.0 or a Magnetic-dragged Iron Crate. Electric/Heat/Magnetic switches unlock gates or overload Boss shields.', tacticalTip: 'Trigger lit corner pylons in boss arenas whenever dodging feels tight.' },
];
