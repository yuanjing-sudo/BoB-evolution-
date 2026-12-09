/**
 * Blob Evolution - Non-Blocking Achievement Unlock Toast
 */

import React, { useEffect, useState } from 'react';
import { Trophy } from 'lucide-react';
import { Achievement, achievementManager } from '../gameplay/AchievementManager';
import { soundManager } from '../audio/soundManager';

export const AchievementToast: React.FC = () => {
  const [current, setCurrent] = useState<Achievement | null>(null);

  useEffect(() => {
    const checkQueue = () => {
      setCurrent((prev) => {
        if (prev) return prev;
        const next = achievementManager.consumeNextToast();
        if (next) soundManager.playAchievement();
        return next;
      });
    };

    checkQueue();
    const unsub = achievementManager.subscribe(checkQueue);
    return unsub;
  }, []);

  useEffect(() => {
    if (!current) return;
    const timer = window.setTimeout(() => {
      const next = achievementManager.consumeNextToast();
      if (next) soundManager.playAchievement();
      setCurrent(next);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [current]);

  if (!current) return null;

  const tierColors: Record<Achievement['tier'], string> = {
    bronze: 'border-amber-600/70 text-amber-400',
    silver: 'border-slate-300/70 text-slate-200',
    gold: 'border-yellow-400/80 text-yellow-300',
    platinum: 'border-cyan-400/80 text-cyan-300',
  };

  return (
    <div className="pointer-events-none fixed bottom-20 right-5 z-50 w-80 rounded-xl border bg-slate-950/95 p-4 shadow-2xl border-slate-700">
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-slate-900 ${
            tierColors[current.tier]
          }`}
        >
          <Trophy className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
            Feat Unlocked · {current.tier}
          </div>
          <div className="truncate text-sm font-bold text-white">{current.title}</div>
          <div className="mt-0.5 text-xs text-slate-400">{current.description}</div>
        </div>
      </div>
    </div>
  );
};
