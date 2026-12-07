/**
 * Blob Evolution - Daily Challenge & Mutators Manager
 * Generates seed-based daily puzzle trials with unique gameplay mutators and streak bonuses.
 */

import { WORLDS } from '../data/levels';
import { WorldDef, LevelDef } from '../types/game';

export interface DailyMutator {
  id: string;
  name: string;
  description: string;
  icon: string;
  gravityMult: number;
  speedMult: number;
  frictionMult: number;
  bounceMult: number;
  specialCondition?: string;
}

export const MUTATORS: DailyMutator[] = [
  {
    id: 'moon_bounce',
    name: 'Moon Bounce',
    description: 'Lunar gravity field. Jumps reach twice as high and descent is prolonged.',
    icon: 'Compass',
    gravityMult: 0.45,
    speedMult: 1.1,
    frictionMult: 0.9,
    bounceMult: 1.4,
  },
  {
    id: 'speed_demon',
    name: 'Speed Surge',
    description: 'Slime velocity accelerated by 180%. Precision steering required.',
    icon: 'Zap',
    gravityMult: 1.0,
    speedMult: 1.8,
    frictionMult: 0.95,
    bounceMult: 1.1,
  },
  {
    id: 'super_frictionless',
    name: 'Glacial Drift',
    description: 'All ground surfaces stripped of friction. Counter-steering is your only brake.',
    icon: 'Snowflake',
    gravityMult: 1.0,
    speedMult: 1.3,
    frictionMult: 0.05,
    bounceMult: 1.0,
  },
  {
    id: 'titan_gravity',
    name: 'Heavy Atmosphere',
    description: 'Crushing gravity. High jumps require Spring or Titan Smash.',
    icon: 'Shield',
    gravityMult: 1.7,
    speedMult: 0.85,
    frictionMult: 1.1,
    bounceMult: 0.8,
  },
  {
    id: 'hyper_elastic',
    name: 'Polymer Chaos',
    description: 'Every surface bounces the blob vigorously.',
    icon: 'Maximize2',
    gravityMult: 0.9,
    speedMult: 1.2,
    frictionMult: 0.8,
    bounceMult: 1.9,
  },
];

export interface DailyChallenge {
  dateStr: string;
  world: WorldDef;
  level: LevelDef;
  mutator: DailyMutator;
  rewardStars: number;
  completed: boolean;
  bestTime: number | null;
}

export class DailyChallengeManager {
  public currentChallenge: DailyChallenge;
  public streakCount: number = 0;

  constructor() {
    this.currentChallenge = this.generateTodayChallenge();
    this.loadStorage();
  }

  private getDateKey(): string {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  }

  private pseudoRandom(seed: number): number {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  }

  private generateTodayChallenge(): DailyChallenge {
    const dateKey = this.getDateKey();
    let numHash = 0;
    for (let i = 0; i < dateKey.length; i++) {
      numHash = (numHash << 5) - numHash + dateKey.charCodeAt(i);
      numHash |= 0;
    }
    numHash = Math.abs(numHash);

    // Pick World and Level
    const worldIdx = Math.floor(this.pseudoRandom(numHash) * WORLDS.length);
    const world = WORLDS[worldIdx];
    const levelIdx = Math.floor(this.pseudoRandom(numHash + 1) * world.levels.length);
    const level = world.levels[levelIdx];

    // Pick Mutator
    const mutatorIdx = Math.floor(this.pseudoRandom(numHash + 2) * MUTATORS.length);
    const mutator = MUTATORS[mutatorIdx];

    return {
      dateStr: dateKey,
      world,
      level,
      mutator,
      rewardStars: 5,
      completed: false,
      bestTime: null,
    };
  }

  private loadStorage() {
    try {
      const data = localStorage.getItem('blob_evolution_daily_v1');
      if (data) {
        const parsed = JSON.parse(data);
        if (parsed.lastDate === this.currentChallenge.dateStr) {
          this.currentChallenge.completed = parsed.completed;
          this.currentChallenge.bestTime = parsed.bestTime;
          this.streakCount = parsed.streak || 0;
        }
      }
    } catch {
      // Ignore
    }
  }

  public completeDaily(timeTaken: number) {
    this.currentChallenge.completed = true;
    this.currentChallenge.bestTime = this.currentChallenge.bestTime
      ? Math.min(this.currentChallenge.bestTime, timeTaken)
      : timeTaken;
    this.streakCount++;

    try {
      localStorage.setItem('blob_evolution_daily_v1', JSON.stringify({
        lastDate: this.currentChallenge.dateStr,
        completed: true,
        bestTime: this.currentChallenge.bestTime,
        streak: this.streakCount,
      }));
    } catch {
      // Ignore
    }
  }
}

export const dailyChallengeManager = new DailyChallengeManager();
