/**
 * Blob Evolution - Comprehensive Achievement System (36 Feats)
 */

export interface Achievement {
  id: string;
  title: string;
  description: string;
  category: 'evolution' | 'mastery' | 'collection' | 'speed' | 'secret';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  icon: string;
  maxProgress: number;
  currentProgress: number;
  unlocked: boolean;
  unlockedAt?: string;
}

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  { id: 'first_absorb', title: 'Cellular Assimilation', description: 'Absorb your very first environmental element.', category: 'evolution', tier: 'bronze', icon: 'Sparkles', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'all_eight_evolutions', title: 'Biological Pantheon', description: 'Assimilate all 8 distinct primary evolution forms.', category: 'evolution', tier: 'gold', icon: 'Layers', maxProgress: 8, currentProgress: 0, unlocked: false },
  { id: 'first_fusion', title: 'Alchemical Spark', description: 'Synthesize your first 2-element combination fusion.', category: 'evolution', tier: 'bronze', icon: 'Zap', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'all_six_fusions', title: 'Grand Fusion Master', description: 'Discover all 6 core dual-element evolutions.', category: 'evolution', tier: 'platinum', icon: 'Award', maxProgress: 6, currentProgress: 0, unlocked: false },
  { id: 'first_legendary', title: 'Mythic Catalyst', description: 'Unlock any hidden Legendary evolution form.', category: 'evolution', tier: 'silver', icon: 'Crown', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'all_six_legendaries', title: 'Archive of Legends', description: 'Discover all 6 hidden Legendary evolutions.', category: 'evolution', tier: 'platinum', icon: 'Crown', maxProgress: 6, currentProgress: 0, unlocked: false },
  { id: 'tri_fusion_discovery', title: 'Forbidden Convergence', description: 'Unlock a secret 3-ability apex Tri-Fusion.', category: 'evolution', tier: 'gold', icon: 'Sparkles', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'all_tri_fusions', title: 'Omega Synthesizer', description: 'Master 4 distinct secret Tri-Fusions across Worlds 7–8.', category: 'evolution', tier: 'platinum', icon: 'Sparkles', maxProgress: 4, currentProgress: 0, unlocked: false },

  { id: 'stars_10', title: 'Starlight Novice', description: 'Collect 10 Star Fragments across stages.', category: 'collection', tier: 'bronze', icon: 'Star', maxProgress: 10, currentProgress: 0, unlocked: false },
  { id: 'stars_30', title: 'Nebula Collector', description: 'Accumulate 30 Star Fragments total.', category: 'collection', tier: 'silver', icon: 'Star', maxProgress: 30, currentProgress: 0, unlocked: false },
  { id: 'stars_60', title: 'Constellation Seeker', description: 'Collect 60 Star Fragments across realms.', category: 'collection', tier: 'gold', icon: 'Star', maxProgress: 60, currentProgress: 0, unlocked: false },
  { id: 'stars_120', title: 'Galaxy Sovereign', description: 'Collect 120 Star Fragments across campaign & trials.', category: 'collection', tier: 'platinum', icon: 'Star', maxProgress: 120, currentProgress: 0, unlocked: false },
  { id: 'absorb_25_items', title: 'Voracious Nucleus', description: 'Absorb 25 environmental orbs across runs.', category: 'collection', tier: 'bronze', icon: 'Sparkles', maxProgress: 25, currentProgress: 0, unlocked: false },
  { id: 'absorb_100_items', title: 'Matter Singularity', description: 'Absorb 100 elemental objects across realms.', category: 'collection', tier: 'gold', icon: 'Layers', maxProgress: 100, currentProgress: 0, unlocked: false },
  { id: 'wardrobe_stylist', title: 'Blob Fashionista', description: 'Equip a new Skin, Hat, or Aura in the Wardrobe.', category: 'collection', tier: 'bronze', icon: 'Sparkles', maxProgress: 1, currentProgress: 0, unlocked: false },

  { id: 'par_beat_1', title: 'Quickstep Gel', description: 'Beat par time on any stage.', category: 'speed', tier: 'bronze', icon: 'Clock', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'par_beat_5', title: 'Swift Organism', description: 'Beat par time on 5 stages.', category: 'speed', tier: 'silver', icon: 'Clock', maxProgress: 5, currentProgress: 0, unlocked: false },
  { id: 'par_beat_20', title: 'Supersonic Amoeba', description: 'Beat par time on 20 stages.', category: 'speed', tier: 'gold', icon: 'Clock', maxProgress: 20, currentProgress: 0, unlocked: false },
  { id: 'par_beat_40', title: 'Warp-Speed Champion', description: 'Beat par time on 40 distinct stages.', category: 'speed', tier: 'platinum', icon: 'Clock', maxProgress: 40, currentProgress: 0, unlocked: false },
  { id: 'endless_runner_100m', title: 'Gauntlet Sprinter', description: 'Reach 100m in a single Endless Runner run.', category: 'speed', tier: 'bronze', icon: 'Trophy', maxProgress: 100, currentProgress: 0, unlocked: false },
  { id: 'endless_runner_250m', title: 'Marathon Slime', description: 'Survive beyond 250m in Endless Runner.', category: 'speed', tier: 'gold', icon: 'Trophy', maxProgress: 250, currentProgress: 0, unlocked: false },
  { id: 'endless_runner_500m', title: 'Infinite Voyager', description: 'Travel 500m in the Endless Obstacle Course.', category: 'speed', tier: 'platinum', icon: 'Trophy', maxProgress: 500, currentProgress: 0, unlocked: false },
  { id: 'daily_challenger', title: 'Daily Anomaly', description: 'Complete any Daily Mutation Trial.', category: 'speed', tier: 'silver', icon: 'Zap', maxProgress: 1, currentProgress: 0, unlocked: false },

  { id: 'shatter_walls_10', title: 'Battering Ram', description: 'Smash 10 destructible crates, ice walls, or barriers.', category: 'mastery', tier: 'bronze', icon: 'Shield', maxProgress: 10, currentProgress: 0, unlocked: false },
  { id: 'shatter_walls_35', title: 'Demolition Titan', description: 'Obliterate 35 destructible barriers.', category: 'mastery', tier: 'gold', icon: 'Shield', maxProgress: 35, currentProgress: 0, unlocked: false },
  { id: 'defeat_enemies_10', title: 'Apex Predator', description: 'Defeat 10 arena enemies via stomp or elemental counter.', category: 'mastery', tier: 'silver', icon: 'Zap', maxProgress: 10, currentProgress: 0, unlocked: false },
  { id: 'glide_flight_master', title: 'Zephyr Aeronaut', description: 'Glide continuously for 10+ seconds in mid-air.', category: 'mastery', tier: 'silver', icon: 'Feather', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'boss_cryo_defeat', title: 'Thaw of the Glacier', description: 'Defeat Cryo-Goliath, Titan of the Frozen Trench.', category: 'mastery', tier: 'gold', icon: 'Snowflake', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'boss_ferro_defeat', title: 'Short Circuit', description: 'Defeat Ferro-Dreadnought, Forge Sentinel.', category: 'mastery', tier: 'gold', icon: 'Shield', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'boss_ignis_defeat', title: 'Extinguished Inferno', description: 'Defeat Ignis Rex, Sovereign of the Volcanic Core.', category: 'mastery', tier: 'gold', icon: 'Flame', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'boss_aetherion_defeat', title: 'Apex of the Heavens', description: 'Defeat Aetherion, The Tempest Sovereign.', category: 'mastery', tier: 'platinum', icon: 'Crown', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'boss_chronarch_defeat', title: 'Singularity Vanquished', description: 'Defeat Void Chronarch in the Cosmic Citadel.', category: 'mastery', tier: 'platinum', icon: 'Crown', maxProgress: 1, currentProgress: 0, unlocked: false },

  { id: 'custom_level_architect', title: 'Master Architect', description: 'Design and playtest a custom realm in Workshop 3D.', category: 'secret', tier: 'bronze', icon: 'Grid', maxProgress: 1, currentProgress: 0, unlocked: false },
  { id: 'trial_conqueror_3', title: 'Crucible Initiate', description: 'Clear 3 Bonus Master Trials.', category: 'secret', tier: 'silver', icon: 'Award', maxProgress: 3, currentProgress: 0, unlocked: false },
  { id: 'trial_conqueror_12', title: 'Crucible Sovereign', description: 'Clear all 12 Bonus Master Trials.', category: 'secret', tier: 'platinum', icon: 'Crown', maxProgress: 12, currentProgress: 0, unlocked: false },
  { id: 'campaign_64_clear', title: 'Complete Evolution', description: 'Clear 32+ levels across Worlds 1 through 8.', category: 'secret', tier: 'gold', icon: 'Award', maxProgress: 32, currentProgress: 0, unlocked: false },
];

const ACHIEVEMENTS_STORAGE_KEY = 'blob_evolution_achievements_v2';

export class AchievementManager {
  private achievements: Record<string, Achievement> = {};
  private seenEvolutions = new Set<string>();
  private seenFusions = new Set<string>();
  private seenLegendaries = new Set<string>();
  private seenTriFusions = new Set<string>();
  private seenParLevels = new Set<string>();
  private toastQueue: Achievement[] = [];
  private listeners: Set<() => void> = new Set();

  constructor() {
    INITIAL_ACHIEVEMENTS.forEach((ach) => {
      this.achievements[ach.id] = { ...ach };
    });
    this.loadFromStorage();
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  public consumeNextToast(): Achievement | null {
    return this.toastQueue.shift() || null;
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.achievements) {
          Object.keys(parsed.achievements).forEach((id) => {
            if (this.achievements[id]) {
              this.achievements[id].unlocked = Boolean(parsed.achievements[id].unlocked);
              this.achievements[id].currentProgress = Number(parsed.achievements[id].currentProgress || 0);
              this.achievements[id].unlockedAt = parsed.achievements[id].unlockedAt;
            }
          });
        }
        if (Array.isArray(parsed.seenEvolutions)) parsed.seenEvolutions.forEach((x: string) => this.seenEvolutions.add(x));
        if (Array.isArray(parsed.seenFusions)) parsed.seenFusions.forEach((x: string) => this.seenFusions.add(x));
        if (Array.isArray(parsed.seenLegendaries)) parsed.seenLegendaries.forEach((x: string) => this.seenLegendaries.add(x));
        if (Array.isArray(parsed.seenTriFusions)) parsed.seenTriFusions.forEach((x: string) => this.seenTriFusions.add(x));
        if (Array.isArray(parsed.seenParLevels)) parsed.seenParLevels.forEach((x: string) => this.seenParLevels.add(x));
      }
    } catch {
      // Ignore
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(
        ACHIEVEMENTS_STORAGE_KEY,
        JSON.stringify({
          achievements: this.achievements,
          seenEvolutions: Array.from(this.seenEvolutions),
          seenFusions: Array.from(this.seenFusions),
          seenLegendaries: Array.from(this.seenLegendaries),
          seenTriFusions: Array.from(this.seenTriFusions),
          seenParLevels: Array.from(this.seenParLevels),
        })
      );
    } catch {
      // Ignore
    }
  }

  private setAbsoluteProgress(id: string, value: number): boolean {
    const ach = this.achievements[id];
    if (!ach || ach.unlocked) return false;
    ach.currentProgress = Math.min(ach.maxProgress, Math.max(ach.currentProgress, value));
    if (ach.currentProgress >= ach.maxProgress) {
      ach.unlocked = true;
      ach.unlockedAt = new Date().toLocaleDateString();
      this.toastQueue.push({ ...ach });
      this.saveToStorage();
      this.notify();
      return true;
    }
    this.saveToStorage();
    return false;
  }

  public recordProgress(id: string, amount: number = 1): boolean {
    const ach = this.achievements[id];
    if (!ach || ach.unlocked) return false;
    return this.setAbsoluteProgress(id, ach.currentProgress + amount);
  }

  public recordUniqueEvolution(evoId: string) {
    if (evoId === 'normal') return;
    this.recordProgress('first_absorb', 1);
    this.recordProgress('absorb_25_items', 1);
    this.recordProgress('absorb_100_items', 1);
    if (!this.seenEvolutions.has(evoId)) {
      this.seenEvolutions.add(evoId);
      this.setAbsoluteProgress('all_eight_evolutions', this.seenEvolutions.size);
      this.saveToStorage();
    }
  }

  public recordUniqueFusion(comboId: string) {
    this.recordProgress('first_fusion', 1);
    if (!this.seenFusions.has(comboId)) {
      this.seenFusions.add(comboId);
      this.setAbsoluteProgress('all_six_fusions', this.seenFusions.size);
      this.saveToStorage();
    }
  }

  public recordUniqueLegendary(legId: string) {
    this.recordProgress('first_legendary', 1);
    if (!this.seenLegendaries.has(legId)) {
      this.seenLegendaries.add(legId);
      this.setAbsoluteProgress('all_six_legendaries', this.seenLegendaries.size);
      this.saveToStorage();
    }
  }

  public recordUniqueTriFusion(triId: string) {
    this.recordProgress('tri_fusion_discovery', 1);
    if (!this.seenTriFusions.has(triId)) {
      this.seenTriFusions.add(triId);
      this.setAbsoluteProgress('all_tri_fusions', this.seenTriFusions.size);
      this.saveToStorage();
    }
  }

  public recordParTimeBeat(levelId: string) {
    if (!this.seenParLevels.has(levelId)) {
      this.seenParLevels.add(levelId);
      this.setAbsoluteProgress('par_beat_1', this.seenParLevels.size);
      this.setAbsoluteProgress('par_beat_5', this.seenParLevels.size);
      this.setAbsoluteProgress('par_beat_20', this.seenParLevels.size);
      this.setAbsoluteProgress('par_beat_40', this.seenParLevels.size);
      this.saveToStorage();
    }
  }

  public recordTotalStars(totalStars: number) {
    this.setAbsoluteProgress('stars_10', totalStars);
    this.setAbsoluteProgress('stars_30', totalStars);
    this.setAbsoluteProgress('stars_60', totalStars);
    this.setAbsoluteProgress('stars_120', totalStars);
  }

  public recordEndlessDistance(meters: number) {
    this.setAbsoluteProgress('endless_runner_100m', meters);
    this.setAbsoluteProgress('endless_runner_250m', meters);
    this.setAbsoluteProgress('endless_runner_500m', meters);
  }

  public getAchievements(): Achievement[] {
    return Object.values(this.achievements);
  }

  public getUnlockedCount(): number {
    return Object.values(this.achievements).filter((a) => a.unlocked).length;
  }
}

export const achievementManager = new AchievementManager();
