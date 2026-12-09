/**
 * Blob Evolution - Daily Mutation Challenges & Cross-Day Streak Manager
 */

import { LevelDef, WeatherType } from '../types/game';

export interface DailyMutator {
  id: string;
  name: string;
  description: string;
  badgeColor: string;
  speedMult: number;
  gravityMult: number;
  frictionMult: number;
  bounceMult: number;
  forcedWeather?: WeatherType;
}

export interface DailyRunRecord {
  date: string;
  levelTitle: string;
  mutatorName: string;
  timeTaken: number;
}

export const DAILY_MUTATORS: DailyMutator[] = [
  {
    id: 'hyper_velocity',
    name: 'Turbo Velocity',
    description: '+40% horizontal acceleration across every surface.',
    badgeColor: '#f59e0b',
    speedMult: 1.4,
    gravityMult: 1.0,
    frictionMult: 1.0,
    bounceMult: 1.0,
  },
  {
    id: 'lunar_orbit',
    name: 'Lunar Low-Gravity',
    description: 'Gravity cut by 38% for towering arc jumps.',
    badgeColor: '#38bdf8',
    speedMult: 1.05,
    gravityMult: 0.62,
    frictionMult: 0.95,
    bounceMult: 1.1,
  },
  {
    id: 'black_ice',
    name: 'Sub-Zero Glaze',
    description: 'All decks coated in slick crystalline frost.',
    badgeColor: '#22d3ee',
    speedMult: 1.15,
    gravityMult: 1.0,
    frictionMult: 0.35,
    bounceMult: 1.05,
    forcedWeather: 'snow_flurry',
  },
  {
    id: 'super_elastic',
    name: 'Pinball Elasticity',
    description: 'Rebound coefficient amplified by +45%.',
    badgeColor: '#ec4899',
    speedMult: 1.0,
    gravityMult: 0.95,
    frictionMult: 1.0,
    bounceMult: 1.45,
  },
  {
    id: 'heavy_gravity',
    name: 'High-G Gauntlet',
    description: '+35% planetary pull rewards precise timing and springs.',
    badgeColor: '#ef4444',
    speedMult: 1.12,
    gravityMult: 1.35,
    frictionMult: 1.1,
    bounceMult: 0.9,
  },
  {
    id: 'jetstream_gale',
    name: 'Stratosphere Gale',
    description: 'Fierce crosswinds push light forms across ledges.',
    badgeColor: '#a855f7',
    speedMult: 1.1,
    gravityMult: 0.88,
    frictionMult: 0.9,
    bounceMult: 1.1,
    forcedWeather: 'wind_gust',
  },
  {
    id: 'kinetic_surge',
    name: 'Overclocked Gel',
    description: 'High speed + low friction drift for aggressive speedruns.',
    badgeColor: '#eab308',
    speedMult: 1.32,
    gravityMult: 1.02,
    frictionMult: 0.55,
    bounceMult: 1.15,
  },
  {
    id: 'amber_fog',
    name: 'Dense Meridian Haze',
    description: 'Thick visibility haze paired with gentle buoyancy.',
    badgeColor: '#94a3b8',
    speedMult: 1.05,
    gravityMult: 0.82,
    frictionMult: 1.0,
    bounceMult: 1.05,
    forcedWeather: 'heavy_fog',
  },
  {
    id: 'thermal_lift',
    name: 'Caldera Updraft',
    description: 'Warm rising currents aid high jumps across chasms.',
    badgeColor: '#f97316',
    speedMult: 1.08,
    gravityMult: 0.78,
    frictionMult: 1.0,
    bounceMult: 1.2,
    forcedWeather: 'thermal_updraft',
  },
  {
    id: 'pure_par',
    name: 'Calibrated Standard',
    description: '100% pure physics with no external distortion.',
    badgeColor: '#22c55e',
    speedMult: 1.0,
    gravityMult: 1.0,
    frictionMult: 1.0,
    bounceMult: 1.0,
    forcedWeather: 'clear',
  },
];

const DAILY_STORAGE_KEY = 'blob_evolution_daily_v1';

interface DailyState {
  streak: number;
  lastCompletedDate: string | null;
  history: DailyRunRecord[];
}

class DailyChallengeManager {
  private state: DailyState = {
    streak: 0,
    lastCompletedDate: null,
    history: [],
  };

  constructor() {
    this.load();
  }

  private getTodayKey(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private getYesterdayKey(): string {
    const d = new Date(Date.now() - 86400000);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private getSeedNumber(): number {
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }

  private load() {
    try {
      const raw = localStorage.getItem(DAILY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DailyState>;
        this.state = {
          streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
          lastCompletedDate: parsed.lastCompletedDate ?? null,
          history: Array.isArray(parsed.history) ? parsed.history : [],
        };
        const today = this.getTodayKey();
        const yesterday = this.getYesterdayKey();
        if (this.state.lastCompletedDate && this.state.lastCompletedDate !== today && this.state.lastCompletedDate !== yesterday) {
          this.state.streak = 0;
          this.save();
        }
      }
    } catch {
      // Ignore corrupt storage
    }
  }

  private save() {
    try {
      localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore quota issues
    }
  }

  public getDailySeedData(levels: LevelDef[]): {
    dateKey: string;
    level: LevelDef;
    mutator: DailyMutator;
  } {
    const seed = this.getSeedNumber();
    const mutIdx = (seed * 7 + 3) % DAILY_MUTATORS.length;
    const lvlIdx = levels.length > 0 ? (seed * 13 + 5) % levels.length : 0;
    return {
      dateKey: this.getTodayKey(),
      level: levels[lvlIdx],
      mutator: DAILY_MUTATORS[mutIdx],
    };
  }

  public hasCompletedToday(): boolean {
    return this.state.lastCompletedDate === this.getTodayKey();
  }

  public getStreak(): number {
    return this.state.streak;
  }

  public getHistory(): DailyRunRecord[] {
    return this.state.history.slice(0, 10);
  }

  public completeDaily(timeTaken: number, levelTitle = 'Daily Trial', mutatorName = 'Daily Mutator') {
    const today = this.getTodayKey();
    const yesterday = this.getYesterdayKey();

    if (this.state.lastCompletedDate !== today) {
      if (this.state.lastCompletedDate === yesterday) {
        this.state.streak += 1;
      } else {
        this.state.streak = 1;
      }
      this.state.lastCompletedDate = today;
    }

    this.state.history.unshift({
      date: today,
      levelTitle,
      mutatorName,
      timeTaken: Number(timeTaken.toFixed(2)),
    });
    if (this.state.history.length > 20) {
      this.state.history.length = 20;
    }
    this.save();
  }

  public getFormattedResetCountdown(): string {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const diffSec = Math.max(0, Math.floor((tomorrow.getTime() - now.getTime()) / 1000));
    const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
    return `${h}h ${m}m`;
  }
}

export const dailyChallengeManager = new DailyChallengeManager();
