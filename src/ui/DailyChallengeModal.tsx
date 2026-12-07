/**
 * Blob Evolution - Daily Challenge Modal
 * Seed-based daily trial with unique mutators, streak rewards, and instant start.
 */

import React from 'react';
import { X, Calendar, Flame, Zap, Award, Play, CheckCircle2 } from 'lucide-react';
import { dailyChallengeManager } from '../gameplay/DailyChallengeManager';
import { WorldDef, LevelDef } from '../types/game';

interface DailyChallengeModalProps {
  onClose: () => void;
  onStartDaily: (world: WorldDef, level: LevelDef) => void;
}

export const DailyChallengeModal: React.FC<DailyChallengeModalProps> = ({
  onClose,
  onStartDaily,
}) => {
  const challenge = dailyChallengeManager.currentChallenge;
  const streak = dailyChallengeManager.streakCount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none">
      <div className="w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl flex flex-col items-center text-center">
        {/* Header */}
        <div className="w-full flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
            <Calendar className="w-4 h-4" />
            <span>DAILY TRIAL • {challenge.dateStr}</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Streak Counter */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-950/80 border border-orange-700/50 text-orange-400 text-xs font-bold mb-4 shadow">
          <Flame className="w-4 h-4 fill-orange-400" />
          <span>{streak} Day Streak Bonus Active!</span>
        </div>

        <h2 className="text-2xl font-black text-white font-display mb-1">
          {challenge.world.name}
        </h2>
        <div className="text-sm font-bold text-cyan-400 mb-4">
          Stage {challenge.level.levelNumber}: {challenge.level.title}
        </div>

        {/* Mutator Card */}
        <div className="w-full p-4 rounded-2xl bg-slate-800/80 border border-indigo-500/40 text-left mb-6 shadow-lg">
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400">
              <Zap className="w-4 h-4" />
            </span>
            <span className="text-sm font-bold text-white font-display">
              Mutator: {challenge.mutator.name}
            </span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed mb-3">
            {challenge.mutator.description}
          </p>

          <div className="pt-2 border-t border-slate-700/60 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>Gravity: {(challenge.mutator.gravityMult * 100).toFixed(0)}%</span>
            <span>Speed: {(challenge.mutator.speedMult * 100).toFixed(0)}%</span>
          </div>
        </div>

        {/* Completion status */}
        {challenge.completed ? (
          <div className="flex items-center gap-2 p-3 rounded-2xl bg-emerald-950/80 border border-emerald-700/50 text-emerald-400 text-xs font-bold w-full justify-center mb-4">
            <CheckCircle2 className="w-4 h-4" />
            <span>Completed Today! Best Time: {challenge.bestTime?.toFixed(1)}s</span>
          </div>
        ) : null}

        {/* Action Button */}
        <button
          onClick={() => onStartDaily(challenge.world, challenge.level)}
          className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-pink-500 hover:from-amber-400 hover:to-pink-400 text-white font-black text-sm shadow-xl shadow-pink-500/25 active:scale-95 transition font-display cursor-pointer"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>{challenge.completed ? 'PLAY AGAIN' : 'START DAILY RUN'}</span>
        </button>
      </div>
    </div>
  );
};
