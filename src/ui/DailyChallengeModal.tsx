/**
 * Blob Evolution - Daily Seeded Mutation Challenge Modal
 */

import React from 'react';
import { X, Calendar, Flame, Play, CheckCircle2, Clock } from 'lucide-react';
import { LevelDef, WorldDef } from '../types/game';
import { dailyChallengeManager, DailyMutator } from '../gameplay/DailyChallengeManager';
import { soundManager } from '../audio/soundManager';

interface DailyChallengeModalProps {
  worlds: WorldDef[];
  onStartDaily: (world: WorldDef, level: LevelDef, mutator: DailyMutator) => void;
  onClose: () => void;
}

export const DailyChallengeModal: React.FC<DailyChallengeModalProps> = ({
  worlds,
  onStartDaily,
  onClose,
}) => {
  const allLevels = worlds.flatMap((w) => w.levels);
  const { dateKey, level, mutator } = dailyChallengeManager.getDailySeedData(allLevels);
  const targetWorld = worlds.find((w) => w.id === level.worldId) || worlds[0];
  const streak = dailyChallengeManager.getStreak();
  const completedToday = dailyChallengeManager.hasCompletedToday();
  const history = dailyChallengeManager.getHistory();
  const countdown = dailyChallengeManager.getFormattedResetCountdown();

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-4">
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="text-xl font-black text-white">Daily Mutation Trial</h2>
              <p className="text-xs text-slate-400">
                Seed {dateKey} · Resets in {countdown}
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

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Today's Card */}
          <div className="rounded-xl border border-amber-500/40 bg-slate-900 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                World {targetWorld.id}: {targetWorld.name} · Stage {level.levelNumber}
              </span>
              <div className="flex items-center gap-2 text-xs font-bold text-orange-300">
                <Flame className="h-4 w-4" />
                <span>{streak} Day Streak</span>
              </div>
            </div>

            <h3 className="mt-1.5 text-2xl font-black text-white">{level.title}</h3>
            <p className="text-xs text-slate-400">{level.subtitle}</p>

            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: mutator.badgeColor }}
                />
                <span className="text-sm font-bold text-white">Active Mutator: {mutator.name}</span>
              </div>
              <p className="mt-1 text-xs text-slate-300">{mutator.description}</p>
            </div>

            <div className="mt-5 flex items-center justify-between">
              {completedToday ? (
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Daily Trial Cleared Today</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Clock className="h-4 w-4" />
                  <span>Par Target: {level.timePar}s</span>
                </div>
              )}

              <button
                onClick={() => {
                  soundManager.playClick();
                  onStartDaily(targetWorld, level, mutator);
                }}
                className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 hover:bg-amber-300"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{completedToday ? 'Replay Trial' : 'Launch Trial'}</span>
              </button>
            </div>
          </div>

          {/* Recent Run Log */}
          <div>
            <div className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              Recent Trial History
            </div>
            {history.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-4 text-center text-xs text-slate-500">
                Complete today's daily run to begin your streak record.
              </div>
            ) : (
              <div className="space-y-2">
                {history.map((item, idx) => (
                  <div
                    key={`${item.date}_${idx}`}
                    className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-bold text-white">{item.levelTitle}</span>
                      <span className="text-slate-500"> · {item.mutatorName}</span>
                    </div>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="text-slate-400">{item.date}</span>
                      <span className="font-bold text-emerald-400">{item.timeTaken.toFixed(2)}s</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
