/**
 * Blob Evolution - 36-Feat Achievements Gallery Modal
 */

import React, { useState } from 'react';
import { X, Trophy, CheckCircle2 } from 'lucide-react';
import { achievementManager, Achievement } from '../gameplay/AchievementManager';
import { soundManager } from '../audio/soundManager';

interface AchievementsModalProps {
  onClose: () => void;
}

type FilterCat = 'all' | Achievement['category'];

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ onClose }) => {
  const [filter, setFilter] = useState<FilterCat>('all');
  const all = achievementManager.getAchievements();
  const filtered = filter === 'all' ? all : all.filter((a) => a.category === filter);
  const unlockedCount = all.filter((a) => a.unlocked).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-yellow-400" />
            <div>
              <h2 className="text-xl font-black text-white">Achievements & Feats</h2>
              <p className="text-xs text-slate-400">
                Unlocked {unlockedCount} of {all.length} Challenges
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2 border-b border-slate-800 bg-slate-900/60 px-6 py-3">
          {(['all', 'evolution', 'collection', 'speed', 'mastery', 'secret'] as FilterCat[]).map((cat) => (
            <button
              key={cat}
              onClick={() => {
                soundManager.playClick();
                setFilter(cat);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition-colors ${
                filter === cat
                  ? 'bg-yellow-400 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filtered.map((ach) => {
            const pct = Math.min(100, (ach.currentProgress / Math.max(1, ach.maxProgress)) * 100);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 ${
                  ach.unlocked ? 'border-emerald-500/40 bg-slate-900' : 'border-slate-800 bg-slate-900/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {ach.tier} · {ach.category}
                    </div>
                    <div className="text-sm font-bold text-white">{ach.title}</div>
                  </div>
                  {ach.unlocked && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-slate-300">{ach.description}</p>

                <div className="mt-3">
                  <div className="flex justify-between text-[11px] text-slate-400 tabular-nums mb-1">
                    <span>
                      {ach.currentProgress} / {ach.maxProgress}
                    </span>
                    {ach.unlockedAt && <span>Unlocked {ach.unlockedAt}</span>}
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className={`h-full ${ach.unlocked ? 'bg-emerald-400' : 'bg-sky-500'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
