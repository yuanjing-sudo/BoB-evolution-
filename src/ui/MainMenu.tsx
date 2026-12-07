/**
 * Blob Evolution - Main Menu
 * Poki-style arcade title screen with glowing logo, 6 game modes,
 * progression overview, and direct access to Bosses, Workshop, Endless, Codex, and Wardrobe.
 */

import React from 'react';
import {
  Play,
  Grid,
  BookOpen,
  FlaskConical,
  Volume2,
  VolumeX,
  Star,
  Award,
  Sparkles,
  Skull,
  Compass,
  Calendar,
  Shirt,
  Hammer,
} from 'lucide-react';
import { PlayerStats } from '../types/game';

interface MainMenuProps {
  onStartGame: () => void;
  onOpenLevelSelect: () => void;
  onOpenCodex: () => void;
  onOpenSandbox: () => void;
  onOpenBossBattles: () => void;
  onOpenLevelEditor: () => void;
  onOpenEndless: () => void;
  onOpenDaily: () => void;
  onOpenAchievements: () => void;
  onOpenWardrobe: () => void;
  stats: PlayerStats;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onStartGame,
  onOpenLevelSelect,
  onOpenCodex,
  onOpenSandbox,
  onOpenBossBattles,
  onOpenLevelEditor,
  onOpenEndless,
  onOpenDaily,
  onOpenAchievements,
  onOpenWardrobe,
  stats,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
}) => {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-between p-4 md:p-6 bg-radial from-slate-900/95 via-slate-950/95 to-slate-950 select-none overflow-y-auto">
      {/* Top Audio Toggles & Stats Bar */}
      <div className="w-full max-w-4xl flex items-center justify-between">
        <div className="flex items-center gap-2 md:gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/60 shadow">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-xs font-bold text-white font-display">
              {stats.starsCollected} Stars
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/60 shadow">
            <Award className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-white font-display">
              {stats.levelsCompleted}/48 Stages
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Wardrobe Quick Button */}
          <button
            onClick={onOpenWardrobe}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-pink-300 hover:text-white border border-slate-700 transition active:scale-95 text-xs font-bold"
            title="Slime Wardrobe"
          >
            <Shirt className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Wardrobe</span>
          </button>

          {/* Achievements Button */}
          <button
            onClick={onOpenAchievements}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-white border border-slate-700 transition active:scale-95 text-xs font-bold"
            title="Trophies & Feats"
          >
            <Award className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Trophies</span>
          </button>

          <button
            onClick={onToggleSound}
            className={`p-2 rounded-xl border transition active:scale-95 ${
              soundEnabled
                ? 'bg-slate-800 text-cyan-400 border-slate-700'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
            title="Toggle Sound Effects"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={onToggleMusic}
            className={`p-2 rounded-xl border transition active:scale-95 ${
              musicEnabled
                ? 'bg-slate-800 text-pink-400 border-slate-700'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
            title="Toggle Background Music"
          >
            <Sparkles className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Hero Title Section */}
      <div className="flex flex-col items-center text-center my-auto py-4">
        {/* Animated Cute Blob Mascot Badge */}
        <div className="relative mb-3">
          <div className="w-20 h-20 md:w-28 md:h-28 rounded-full bg-gradient-to-tr from-cyan-400 via-indigo-500 to-pink-500 flex items-center justify-center shadow-2xl border-4 border-white/30 animate-pulse">
            <div className="flex items-center gap-2.5">
              <div className="w-3.5 h-4.5 rounded-full bg-slate-950 relative">
                <div className="w-1.5 h-1.5 rounded-full bg-white absolute top-1 right-1" />
              </div>
              <div className="w-3.5 h-4.5 rounded-full bg-slate-950 relative">
                <div className="w-1.5 h-1.5 rounded-full bg-white absolute top-1 right-1" />
              </div>
            </div>
          </div>
          <div className="absolute -bottom-2 px-3 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-md">
            Physics Evolution
          </div>
        </div>

        <h1 className="text-3xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300 font-display drop-shadow-lg tracking-tight">
          BLOB EVOLUTION
        </h1>
        <p className="mt-2 text-xs md:text-sm text-slate-300 max-w-md font-medium leading-relaxed">
          Absorb objects, evolve unique abilities, craft fusions, and conquer 48 puzzle stages!
        </p>

        {/* Big Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mt-6 w-full max-w-md">
          {/* Main Campaign Play Button */}
          <button
            onClick={onStartGame}
            className="w-full sm:flex-1 flex items-center justify-center gap-3 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white font-black text-base shadow-xl shadow-emerald-500/25 border border-white/30 transition transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer font-display"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>PLAY CAMPAIGN</span>
          </button>
        </div>

        {/* Sub-Menu Nav Grid (6 Distinct Game Modes) */}
        <div className="grid grid-cols-3 gap-2.5 mt-4 w-full max-w-lg">
          <button
            onClick={onOpenLevelSelect}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 transition active:scale-95 group shadow"
          >
            <Grid className="w-4 h-4 mb-1 text-cyan-400 group-hover:scale-110 transition" />
            <span className="text-xs font-bold font-display">Worlds</span>
            <span className="text-[10px] text-slate-400">48 Stages</span>
          </button>

          <button
            onClick={onOpenBossBattles}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 transition active:scale-95 group shadow"
          >
            <Skull className="w-4 h-4 mb-1 text-rose-400 group-hover:scale-110 transition" />
            <span className="text-xs font-bold font-display">Bosses</span>
            <span className="text-[10px] text-slate-400">3 Titans</span>
          </button>

          <button
            onClick={onOpenCodex}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 transition active:scale-95 group shadow"
          >
            <BookOpen className="w-4 h-4 mb-1 text-pink-400 group-hover:scale-110 transition" />
            <span className="text-xs font-bold font-display">Codex</span>
            <span className="text-[10px] text-slate-400">14+ Forms</span>
          </button>

          <button
            onClick={onOpenLevelEditor}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 transition active:scale-95 group shadow"
          >
            <Hammer className="w-4 h-4 mb-1 text-amber-400 group-hover:scale-110 transition" />
            <span className="text-xs font-bold font-display">Workshop</span>
            <span className="text-[10px] text-slate-400">3D Editor</span>
          </button>

          <button
            onClick={onOpenEndless}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 transition active:scale-95 group shadow"
          >
            <Compass className="w-4 h-4 mb-1 text-purple-400 group-hover:scale-110 transition" />
            <span className="text-xs font-bold font-display">Endless</span>
            <span className="text-[10px] text-slate-400">Survival</span>
          </button>

          <button
            onClick={onOpenDaily}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 transition active:scale-95 group shadow"
          >
            <Calendar className="w-4 h-4 mb-1 text-emerald-400 group-hover:scale-110 transition" />
            <span className="text-xs font-bold font-display">Daily Trial</span>
            <span className="text-[10px] text-slate-400">Mutators</span>
          </button>
        </div>
      </div>

      {/* Footer Controls Overview */}
      <div className="w-full max-w-2xl flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-400 border-t border-slate-800/80 pt-3">
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-300">WASD</kbd> Move
        </span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-300">Space</kbd> Jump
        </span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-300">E</kbd> Absorb
        </span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-300">Q</kbd> Switch
        </span>
        <span className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-slate-300">R</kbd> Restart
        </span>
      </div>
    </div>
  );
};
