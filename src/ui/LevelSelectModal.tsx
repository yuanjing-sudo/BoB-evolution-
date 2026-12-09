/**
 * Blob Evolution - Tabbed Campaign Realms (Worlds 1-8) & 12 Bonus Master Trials Selector
 */

import React, { useState } from 'react';
import { X, Star, Clock, Sparkles, Play } from 'lucide-react';
import { LevelDef, WorldDef } from '../types/game';
import { BONUS_MASTER_TRIALS } from '../data/levels';
import { ExtendedSaveProgress } from '../gameplay/SaveManager';
import { soundManager } from '../audio/soundManager';

interface LevelSelectModalProps {
  worlds: WorldDef[];
  progress: ExtendedSaveProgress;
  onSelectCampaignLevel: (world: WorldDef, level: LevelDef) => void;
  onSelectBonusTrial: (world: WorldDef, level: LevelDef) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  worlds,
  progress,
  onSelectCampaignLevel,
  onSelectBonusTrial,
  onClose,
}) => {
  const [selectedWorldId, setSelectedWorldId] = useState<number | 'trials'>(1);

  const activeWorld = worlds.find((w) => w.id === selectedWorldId) || worlds[0];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-4">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-xl font-black text-white">Realms & Master Trials</h2>
            <p className="text-xs text-slate-400">
              64 Campaign Stages across 8 Realms · 12 Bonus Master Trials
            </p>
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

        {/* World / Trial Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 bg-slate-900/60 px-6 py-3">
          {worlds.map((w) => {
            const isSelected = selectedWorldId === w.id;
            return (
              <button
                key={w.id}
                onClick={() => {
                  soundManager.playClick();
                  setSelectedWorldId(w.id);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  isSelected
                    ? 'bg-sky-500 text-slate-950'
                    : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                W{w.id} · {w.name}
              </button>
            );
          })}

          <button
            onClick={() => {
              soundManager.playClick();
              setSelectedWorldId('trials');
            }}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              selectedWorldId === 'trials'
                ? 'bg-amber-400 text-slate-950'
                : 'border border-amber-500/40 bg-slate-900 text-amber-300 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Master Trials (12)</span>
          </button>
        </div>

        {/* Stage Grid */}
        <div className="flex-1 overflow-y-auto p-6">
          {selectedWorldId === 'trials' ? (
            <div>
              <div className="mb-4 rounded-xl border border-amber-500/30 bg-slate-900 p-4">
                <div className="text-sm font-bold text-amber-300">Crucible Bonus Master Trials</div>
                <p className="mt-0.5 text-xs text-slate-400">
                  Self-contained challenge stages testing advanced fusion mechanics, wall bounces, and tri-elemental traversal.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {BONUS_MASTER_TRIALS.map((trial) => {
                  const rec = progress.completedTrials[trial.id];
                  const targetWorld = worlds.find((w) => w.id === trial.worldId) || worlds[0];
                  return (
                    <button
                      key={trial.id}
                      onClick={() => {
                        soundManager.playClick();
                        onSelectBonusTrial(targetWorld, trial);
                      }}
                      className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition-colors hover:border-amber-400/70 hover:bg-slate-800/80"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-amber-400">
                            Trial #{trial.levelNumber} · {targetWorld.name}
                          </span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`h-3.5 w-3.5 ${
                                  rec && s <= rec.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="mt-1.5 text-sm font-bold text-white">{trial.title}</div>
                        <div className="mt-0.5 text-xs text-slate-400">{trial.subtitle}</div>
                      </div>

                      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                        <span className="flex items-center gap-1 tabular-nums">
                          <Clock className="h-3.5 w-3.5" />
                          {rec ? `Best ${rec.bestTime.toFixed(1)}s` : `Par ${trial.timePar}s`}
                        </span>
                        <span className="flex items-center gap-1 font-bold text-amber-300 group-hover:translate-x-0.5 transition-transform">
                          Launch <Play className="h-3 w-3 fill-current" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 p-4">
                <div>
                  <div className="text-base font-black text-white">
                    World {activeWorld.id}: {activeWorld.name}
                  </div>
                  <div className="text-xs text-slate-400">{activeWorld.description}</div>
                </div>
                <div className="text-xs font-semibold text-sky-400">
                  {activeWorld.levels.filter((l) => progress.completedLevels[l.id]).length}/{activeWorld.levels.length} Cleared
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {activeWorld.levels.map((lvl) => {
                  const rec = progress.completedLevels[lvl.id];
                  return (
                    <button
                      key={lvl.id}
                      onClick={() => {
                        soundManager.playClick();
                        onSelectCampaignLevel(activeWorld, lvl);
                      }}
                      className="group flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900 p-4 text-left transition-colors hover:border-sky-400/70 hover:bg-slate-800/80"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-sky-400">Stage {lvl.levelNumber}</span>
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`h-3.5 w-3.5 ${
                                  rec && s <= rec.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <div className="mt-1.5 text-sm font-bold text-white">{lvl.title}</div>
                        <div className="mt-0.5 text-xs text-slate-400">{lvl.subtitle}</div>
                      </div>

                      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                        <span className="flex items-center gap-1 tabular-nums">
                          <Clock className="h-3.5 w-3.5" />
                          {rec ? `${rec.bestTime.toFixed(1)}s` : `Par ${lvl.timePar}s`}
                        </span>
                        <span className="flex items-center gap-1 font-bold text-sky-400">
                          Play <Play className="h-3 w-3 fill-current" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
