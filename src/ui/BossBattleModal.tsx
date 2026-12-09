/**
 * Blob Evolution - 5 Titan Boss Arenas Selector Modal
 */

import React from 'react';
import { X, Flame, CheckCircle2, Swords } from 'lucide-react';
import { BOSSES } from '../data/bosses';
import { soundManager } from '../audio/soundManager';

interface BossBattleModalProps {
  defeatedBosses: string[];
  onStartBoss: (bossId: string) => void;
  onClose: () => void;
}

export const BossBattleModal: React.FC<BossBattleModalProps> = ({
  defeatedBosses,
  onStartBoss,
  onClose,
}) => {
  const bossList = Object.values(BOSSES);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Flame className="h-5 w-5 text-rose-400" />
            <div>
              <h2 className="text-xl font-black text-white">Titan Boss Battles</h2>
              <p className="text-xs text-slate-400">
                Defeated {defeatedBosses.length}/{bossList.length} Guardian Titans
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

        <div className="flex-1 overflow-y-auto p-6 space-y-3.5">
          {bossList.map((boss) => {
            const defeated = defeatedBosses.includes(boss.id);
            return (
              <div
                key={boss.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900 p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-4 w-4 rounded-full border border-white/20"
                      style={{ backgroundColor: boss.color }}
                    />
                    <span className="text-base font-black text-white">{boss.name}</span>
                    <span className="text-xs font-medium text-slate-400">
                      · World {boss.worldId} · {boss.maxHealth} Phases
                    </span>
                    {defeated && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Vanquished
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-rose-300">{boss.title}</div>
                  <p className="text-xs text-slate-300">{boss.weaknessHint}</p>
                </div>

                <button
                  onClick={() => {
                    soundManager.playClick();
                    onStartBoss(boss.id);
                  }}
                  className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-black text-white hover:bg-rose-400"
                >
                  <Swords className="h-4 w-4" />
                  <span>{defeated ? 'Rematch' : 'Challenge'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
