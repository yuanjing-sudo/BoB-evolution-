/**
 * Blob Evolution - Achievements Modal
 * Displays all 35 achievements, tier badges, progress bars, and unlock dates.
 */

import React, { useState } from 'react';
import { X, Award, Star, Clock, Shield, Sparkles, CheckCircle2, Lock } from 'lucide-react';
import { achievementManager, Achievement } from '../gameplay/AchievementManager';

interface AchievementsModalProps {
  onClose: () => void;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ onClose }) => {
  const [filter, setFilter] = useState<'all' | 'evolution' | 'mastery' | 'collection' | 'speed'>('all');
  const allAchievements = achievementManager.getAchievements();

  const filtered = filter === 'all' ? allAchievements : allAchievements.filter((a) => a.category === filter);
  const unlockedCount = achievementManager.getUnlockedCount();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-white font-display">
                Trophies & Feats
              </h2>
              <p className="text-xs text-slate-400">
                Unlocked {unlockedCount} of {allAchievements.length} achievements
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-slate-800/80 overflow-x-auto">
          {(['all', 'evolution', 'mastery', 'collection', 'speed'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                filter === cat
                  ? 'bg-amber-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Achievement List */}
        <div className="flex-1 p-6 overflow-y-auto space-y-3">
          {filtered.map((ach) => {
            const isUnlocked = ach.unlocked;
            const pct = Math.min(100, Math.round((ach.currentProgress / ach.maxProgress) * 100));

            return (
              <div
                key={ach.id}
                className={`p-4 rounded-2xl border transition flex items-center justify-between gap-4 ${
                  isUnlocked
                    ? 'bg-slate-800/80 border-slate-700 shadow-md'
                    : 'bg-slate-950/40 border-slate-800/60 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center border-2 shrink-0 ${
                      isUnlocked
                        ? ach.tier === 'platinum'
                          ? 'bg-purple-950 border-purple-400 text-purple-300'
                          : ach.tier === 'gold'
                          ? 'bg-amber-950 border-amber-400 text-amber-300'
                          : 'bg-slate-800 border-slate-500 text-slate-300'
                        : 'bg-slate-900 border-slate-800 text-slate-600'
                    }`}
                  >
                    {isUnlocked ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    ) : (
                      <Lock className="w-5 h-5" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-bold text-white font-display">
                        {ach.title}
                      </span>
                      <span
                        className={`text-[9px] uppercase font-black px-1.5 py-0.5 rounded-md ${
                          ach.tier === 'platinum'
                            ? 'bg-purple-900/60 text-purple-300'
                            : ach.tier === 'gold'
                            ? 'bg-amber-900/60 text-amber-300'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {ach.tier}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-snug">{ach.description}</p>

                    {/* Progress Bar */}
                    {ach.maxProgress > 1 && (
                      <div className="flex items-center gap-2 mt-2 w-48">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-950 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {ach.currentProgress}/{ach.maxProgress}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {isUnlocked && ach.unlockedAt && (
                  <span className="text-[10px] text-slate-500 font-mono shrink-0 hidden sm:inline">
                    {ach.unlockedAt}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
