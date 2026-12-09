/**
 * Blob Evolution - Persistent Save Progress & Campaign / Trial Tracker
 */

import { ActiveAbilityId, SaveProgress } from '../types/game';

const SAVE_STORAGE_KEY = 'blob_evolution_save_v2';

export interface ExtendedSaveProgress extends SaveProgress {
  completedTrials: Record<string, { stars: number; bestTime: number }>;
  defeatedBosses: string[];
}

const DEFAULT_PROGRESS: ExtendedSaveProgress = {
  completedLevels: {},
  completedTrials: {},
  unlockedEvolutions: ['normal'],
  defeatedBosses: [],
  totalStars: 0,
  soundEnabled: true,
  musicEnabled: true,
};

class SaveManager {
  public loadProgress(): ExtendedSaveProgress {
    try {
      const raw = localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return { ...DEFAULT_PROGRESS, unlockedEvolutions: ['normal'], defeatedBosses: [] };
      const parsed = JSON.parse(raw) as Partial<ExtendedSaveProgress>;
      const completedLevels = parsed.completedLevels ?? {};
      const completedTrials = parsed.completedTrials ?? {};
      const unlockedEvolutions: ActiveAbilityId[] = Array.isArray(parsed.unlockedEvolutions)
        ? parsed.unlockedEvolutions
        : ['normal'];
      if (!unlockedEvolutions.includes('normal')) unlockedEvolutions.unshift('normal');

      const totalStars = this.computeTotalStars(completedLevels, completedTrials);
      return {
        completedLevels,
        completedTrials,
        unlockedEvolutions,
        defeatedBosses: Array.isArray(parsed.defeatedBosses) ? parsed.defeatedBosses : [],
        totalStars,
        soundEnabled: parsed.soundEnabled !== false,
        musicEnabled: parsed.musicEnabled !== false,
      };
    } catch {
      return { ...DEFAULT_PROGRESS, unlockedEvolutions: ['normal'], defeatedBosses: [] };
    }
  }

  private computeTotalStars(
    completedLevels: Record<string, { stars: number; bestTime: number }>,
    completedTrials: Record<string, { stars: number; bestTime: number }>
  ): number {
    let total = 0;
    Object.values(completedLevels).forEach((entry) => {
      total += entry.stars || 0;
    });
    Object.values(completedTrials).forEach((entry) => {
      total += entry.stars || 0;
    });
    return total;
  }

  private save(progress: ExtendedSaveProgress): ExtendedSaveProgress {
    progress.totalStars = this.computeTotalStars(progress.completedLevels, progress.completedTrials);
    try {
      localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota failures
    }
    return progress;
  }

  public completeLevel(levelId: string, stars: number, time: number, isTrial = false): ExtendedSaveProgress {
    const progress = this.loadProgress();
    const targetMap = isTrial ? progress.completedTrials : progress.completedLevels;
    const prev = targetMap[levelId];
    const cleanTime = Number(time.toFixed(2));
    if (!prev) {
      targetMap[levelId] = { stars: Math.max(1, stars), bestTime: cleanTime };
    } else {
      targetMap[levelId] = {
        stars: Math.max(prev.stars, stars),
        bestTime: Math.min(prev.bestTime, cleanTime),
      };
    }
    return this.save(progress);
  }

  public unlockEvolution(id: ActiveAbilityId): ExtendedSaveProgress {
    const progress = this.loadProgress();
    if (!progress.unlockedEvolutions.includes(id)) {
      progress.unlockedEvolutions.push(id);
    }
    return this.save(progress);
  }

  public recordBossDefeated(bossId: string): ExtendedSaveProgress {
    const progress = this.loadProgress();
    if (!progress.defeatedBosses.includes(bossId)) {
      progress.defeatedBosses.push(bossId);
    }
    return this.save(progress);
  }

  public setSoundEnabled(enabled: boolean): ExtendedSaveProgress {
    const progress = this.loadProgress();
    progress.soundEnabled = enabled;
    return this.save(progress);
  }

  public setMusicEnabled(enabled: boolean): ExtendedSaveProgress {
    const progress = this.loadProgress();
    progress.musicEnabled = enabled;
    return this.save(progress);
  }

  public resetProgress(): ExtendedSaveProgress {
    const fresh: ExtendedSaveProgress = {
      completedLevels: {},
      completedTrials: {},
      unlockedEvolutions: ['normal'],
      defeatedBosses: [],
      totalStars: 0,
      soundEnabled: true,
      musicEnabled: true,
    };
    return this.save(fresh);
  }
}

export const saveManager = new SaveManager();
