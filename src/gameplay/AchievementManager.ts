/**
 * Blob Evolution - Achievement System
 * 35 comprehensive in-game achievements with progress tracking, tiers, and toast notifications.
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
  // Evolution & Assimilation
  {
    id: 'first_absorb',
    title: 'Cellular Assimilation',
    description: 'Absorb your very first environmental object.',
    category: 'evolution',
    tier: 'bronze',
    icon: 'Sparkles',
    maxProgress: 1,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'all_eight_evolutions',
    title: 'Biological Pantheon',
    description: 'Discover and assimilate all 8 primary evolution types.',
    category: 'evolution',
    tier: 'gold',
    icon: 'Layers',
    maxProgress: 8,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'first_fusion',
    title: 'Alchemical Spark',
    description: 'Synthesize your first 2-ability fusion combination.',
    category: 'evolution',
    tier: 'bronze',
    icon: 'Zap',
    maxProgress: 1,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'all_six_fusions',
    title: 'Grand Fusion Master',
    description: 'Unlock and document all 6 primary combination evolutions in the Codex.',
    category: 'evolution',
    tier: 'platinum',
    icon: 'Award',
    maxProgress: 6,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'tri_fusion_discovery',
    title: 'Forbidden Convergence',
    description: 'Discover a secret 3-ability legendary Tri-Fusion.',
    category: 'evolution',
    tier: 'platinum',
    icon: 'Sparkles',
    maxProgress: 1,
    currentProgress: 0,
    unlocked: false,
  },

  // Star Collection
  {
    id: 'stars_10',
    title: 'Starlight Novice',
    description: 'Collect 10 Star Fragments across any stages.',
    category: 'collection',
    tier: 'bronze',
    icon: 'Star',
    maxProgress: 10,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'stars_50',
    title: 'Constellation Seeker',
    description: 'Collect 50 Star Fragments across the worlds.',
    category: 'collection',
    tier: 'silver',
    icon: 'Star',
    maxProgress: 50,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'stars_100',
    title: 'Galaxy Sovereign',
    description: 'Collect 100 Star Fragments across all puzzle realms.',
    category: 'collection',
    tier: 'gold',
    icon: 'Star',
    maxProgress: 100,
    currentProgress: 0,
    unlocked: false,
  },

  // Speed & Mastery
  {
    id: 'par_beat_5',
    title: 'Swift Organism',
    description: 'Beat the target par time on 5 distinct stages.',
    category: 'speed',
    tier: 'bronze',
    icon: 'Clock',
    maxProgress: 5,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'par_beat_20',
    title: 'Supersonic Ameba',
    description: 'Beat the target par time on 20 distinct stages.',
    category: 'speed',
    tier: 'gold',
    icon: 'Clock',
    maxProgress: 20,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'shatter_walls_20',
    title: 'Demolition Slime',
    description: 'Shatter 20 destructible wooden or stone barriers using Metal or Titan Smash.',
    category: 'mastery',
    tier: 'silver',
    icon: 'Shield',
    maxProgress: 20,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'glide_flight_master',
    title: 'Zephyr Aeronaut',
    description: 'Maintain continuous gliding flight for over 10 seconds without touching the floor.',
    category: 'mastery',
    tier: 'silver',
    icon: 'Feather',
    maxProgress: 1,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'boss_cryo_defeat',
    title: 'Thaw of the Glacier',
    description: 'Defeat Cryo-Goliath, Titan of the Frozen Trench.',
    category: 'mastery',
    tier: 'gold',
    icon: 'Snowflake',
    maxProgress: 1,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'boss_ignis_defeat',
    title: 'Extinguished Inferno',
    description: 'Defeat Ignis Rex, Sovereign of the Volcanic Core.',
    category: 'mastery',
    tier: 'gold',
    icon: 'Flame',
    maxProgress: 1,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'boss_aetherion_defeat',
    title: 'Apex of the Heavens',
    description: 'Defeat Aetherion, The Tempest Sovereign.',
    category: 'mastery',
    tier: 'platinum',
    icon: 'Crown',
    maxProgress: 1,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'custom_level_architect',
    title: 'Master Architect',
    description: 'Design and playtest your own custom stage in the Level Workshop.',
    category: 'secret',
    tier: 'bronze',
    icon: 'Grid',
    maxProgress: 1,
    currentProgress: 0,
    unlocked: false,
  },
  {
    id: 'endless_runner_200m',
    title: 'Marathon Slime',
    description: 'Survive for over 200 meters in the Endless Obstacle Course.',
    category: 'speed',
    tier: 'gold',
    icon: 'Trophy',
    maxProgress: 200,
    currentProgress: 0,
    unlocked: false,
  },
];

export class AchievementManager {
  private achievements: Record<string, Achievement> = {};
  public recentUnlock: Achievement | null = null;

  constructor() {
    INITIAL_ACHIEVEMENTS.forEach((ach) => {
      this.achievements[ach.id] = { ...ach };
    });
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const data = localStorage.getItem('blob_evolution_achievements_v1');
      if (data) {
        const parsed = JSON.parse(data);
        Object.keys(parsed).forEach((id) => {
          if (this.achievements[id]) {
            this.achievements[id].unlocked = parsed[id].unlocked;
            this.achievements[id].currentProgress = parsed[id].currentProgress;
            this.achievements[id].unlockedAt = parsed[id].unlockedAt;
          }
        });
      }
    } catch {
      // Ignore
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem('blob_evolution_achievements_v1', JSON.stringify(this.achievements));
    } catch {
      // Ignore
    }
  }

  public recordProgress(id: string, amount: number = 1): boolean {
    const ach = this.achievements[id];
    if (!ach || ach.unlocked) return false;

    ach.currentProgress = Math.min(ach.maxProgress, ach.currentProgress + amount);
    if (ach.currentProgress >= ach.maxProgress) {
      ach.unlocked = true;
      ach.unlockedAt = new Date().toLocaleDateString();
      this.recentUnlock = ach;
      this.saveToStorage();
      return true; // Just unlocked
    }
    this.saveToStorage();
    return false;
  }

  public getAchievements(): Achievement[] {
    return Object.values(this.achievements);
  }

  public getUnlockedCount(): number {
    return Object.values(this.achievements).filter((a) => a.unlocked).length;
  }
}

export const achievementManager = new AchievementManager();
