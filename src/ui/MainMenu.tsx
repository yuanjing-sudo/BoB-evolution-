/**
 * Blob Evolution - Showcase Arcade Title Screen & Game Mode Hub
 */

import React from 'react';
import {
  Play,
  Map,
  Flame,
  Infinity as InfinityIcon,
  Hammer,
  FlaskConical,
  Calendar,
  BookOpen,
  Sparkles,
  Trophy,
  HelpCircle,
  Volume2,
  VolumeX,
  Music,
  Star,
} from 'lucide-react';
import { GameView } from '../types/game';
import { soundManager } from '../audio/soundManager';

interface MainMenuProps {
  onStartPlay: () => void;
  onNavigate: (view: GameView) => void;
  onStartEndless: () => void;
  onStartSandbox: () => void;
  onOpenWorkshop: () => void;
  totalStars: number;
  completedCount: number;
  trialCount: number;
  unlockedCount: number;
  achievementCount: number;
  dailyCompleted: boolean;
  dailyStreak: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartPlay,
  onNavigate,
  onStartEndless,
  onStartSandbox,
  onOpenWorkshop,
  totalStars,
  completedCount,
  trialCount,
  unlockedCount,
  achievementCount,
  dailyCompleted,
  dailyStreak,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
}) => {
  const clickNav = (fn: () => void) => {
    soundManager.playClick();
    fn();
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/90 p-4 overflow-y-auto">
      <div className="w-full max-w-5xl rounded-2xl border border-slate-800 bg-slate-950 p-6 md:p-8 shadow-2xl">
        {/* Top Brand Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-sky-400">
              Physics Evolution Platformer
            </div>
            <h1 className="mt-1 text-3xl md:text-5xl font-black tracking-tight text-white">
              BLOB EVOLUTION
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Explore · Absorb · Fuse 29 Forms · Conquer 8 Realms & 5 Titan Bosses
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold tabular-nums">
                <Star className="h-4 w-4 fill-amber-400" />
                <span>{totalStars}</span>
              </div>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300 tabular-nums">{completedCount}/64 Stages</span>
              <span className="text-slate-600">·</span>
              <span className="text-slate-300 tabular-nums">{trialCount}/12 Trials</span>
            </div>

            <button
              onClick={() => clickNav(onToggleSound)}
              title={soundEnabled ? 'Mute SFX' : 'Unmute SFX'}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                soundEnabled
                  ? 'border-slate-700 bg-slate-900 text-sky-400 hover:bg-slate-800'
                  : 'border-slate-800 bg-slate-900 text-slate-500 hover:bg-slate-800'
              }`}
            >
              {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </button>

            <button
              onClick={() => clickNav(onToggleMusic)}
              title={musicEnabled ? 'Mute Music' : 'Unmute Music'}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                musicEnabled
                  ? 'border-slate-700 bg-slate-900 text-emerald-400 hover:bg-slate-800'
                  : 'border-slate-800 bg-slate-900 text-slate-500 hover:bg-slate-800'
              }`}
            >
              <Music className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Primary Play Call-To-Action Row */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => clickNav(onStartPlay)}
            className="md:col-span-2 group flex items-center justify-between rounded-xl bg-sky-500 px-6 py-5 text-left text-slate-950 transition-all hover:bg-sky-400 active:scale-[0.99]"
          >
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-900/80">
                Main Adventure
              </div>
              <div className="mt-0.5 text-2xl font-black tracking-tight">
                {completedCount > 0 ? 'Continue Campaign' : 'Play World 1'}
              </div>
              <div className="mt-1 text-sm font-medium text-slate-900/80">
                64 Handcrafted Levels · 8 Worlds · Dynamic Weather
              </div>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-950 text-sky-400 transition-transform group-hover:scale-105">
              <Play className="h-6 w-6 fill-current ml-0.5" />
            </div>
          </button>

          <button
            onClick={() => clickNav(() => onNavigate('daily_challenge'))}
            className="flex flex-col justify-between rounded-xl border border-amber-500/40 bg-slate-900 p-5 text-left transition-colors hover:border-amber-400 hover:bg-slate-800/80"
          >
            <div className="flex items-center justify-between">
              <Calendar className="h-5 w-5 text-amber-400" />
              <span className="text-xs font-semibold text-amber-300 tabular-nums">
                Streak {dailyStreak}d
              </span>
            </div>
            <div className="mt-3">
              <div className="text-base font-bold text-white">Daily Mutation</div>
              <div className="text-xs text-slate-400 mt-0.5">
                {dailyCompleted ? 'Completed today · Replay anytime' : 'Fresh seeded modifier ready'}
              </div>
            </div>
          </button>
        </div>

        {/* Arcade & Creation Mode Grid */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => clickNav(() => onNavigate('level_select'))}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition-colors hover:border-sky-500/60 hover:bg-slate-800"
          >
            <Map className="h-5 w-5 text-sky-400" />
            <div className="mt-3">
              <div className="text-sm font-bold text-white">Realms & Trials</div>
              <div className="text-xs text-slate-400">64 Stages + 12 Trials</div>
            </div>
          </button>

          <button
            onClick={() => clickNav(() => onNavigate('boss_select'))}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition-colors hover:border-rose-500/60 hover:bg-slate-800"
          >
            <Flame className="h-5 w-5 text-rose-400" />
            <div className="mt-3">
              <div className="text-sm font-bold text-white">Titan Bosses</div>
              <div className="text-xs text-slate-400">5 Multi-Phase Arena Fights</div>
            </div>
          </button>

          <button
            onClick={() => clickNav(onStartEndless)}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition-colors hover:border-emerald-500/60 hover:bg-slate-800"
          >
            <InfinityIcon className="h-5 w-5 text-emerald-400" />
            <div className="mt-3">
              <div className="text-sm font-bold text-white">Infinite Gauntlet</div>
              <div className="text-xs text-slate-400">Endless Combo Runner</div>
            </div>
          </button>

          <button
            onClick={() => clickNav(onOpenWorkshop)}
            className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition-colors hover:border-violet-500/60 hover:bg-slate-800"
          >
            <Hammer className="h-5 w-5 text-violet-400" />
            <div className="mt-3">
              <div className="text-sm font-bold text-white">Workshop 3D</div>
              <div className="text-xs text-slate-400">Build & Share Realms</div>
            </div>
          </button>
        </div>

        {/* Bottom Utility & Collection Strip */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-3 border-t border-slate-800 pt-4">
          <button
            onClick={() => clickNav(onStartSandbox)}
            className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-left text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            <FlaskConical className="h-4 w-4 text-cyan-400 shrink-0" />
            <span>Sandbox Lab</span>
          </button>

          <button
            onClick={() => clickNav(() => onNavigate('codex'))}
            className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-left text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            <BookOpen className="h-4 w-4 text-amber-400 shrink-0" />
            <span>Codex ({unlockedCount}/29)</span>
          </button>

          <button
            onClick={() => clickNav(() => onNavigate('wardrobe'))}
            className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-left text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            <Sparkles className="h-4 w-4 text-pink-400 shrink-0" />
            <span>Wardrobe</span>
          </button>

          <button
            onClick={() => clickNav(() => onNavigate('achievements'))}
            className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-left text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            <Trophy className="h-4 w-4 text-yellow-400 shrink-0" />
            <span>Feats ({achievementCount}/36)</span>
          </button>

          <button
            onClick={() => clickNav(() => onNavigate('how_to_play'))}
            className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-left text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            <HelpCircle className="h-4 w-4 text-slate-300 shrink-0" />
            <span>Manual & Keys</span>
          </button>
        </div>
      </div>
    </div>
  );
};
