/**
 * Blob Evolution - Level and World Selection Modal
 * Carousel of 6 diverse worlds, 8 levels per world (48 stages),
 * star ratings, par times, best times, and instant stage navigation.
 */

import React, { useState } from 'react';
import { X, Star, Clock, Lock, Play, ChevronRight, ChevronLeft } from 'lucide-react';
import { WORLDS } from '../data/levels';
import { WorldDef, LevelDef, LevelProgress } from '../types/game';

interface LevelSelectModalProps {
  onSelectLevel: (world: WorldDef, level: LevelDef) => void;
  onClose: () => void;
  levelProgress: Record<string, LevelProgress>;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  onSelectLevel,
  onClose,
  levelProgress,
}) => {
  const [selectedWorldId, setSelectedWorldId] = useState<number>(1);
  const activeWorld = WORLDS.find((w) => w.id === selectedWorldId) || WORLDS[0];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div>
            <h2 className="text-xl md:text-2xl font-black text-white font-display">
              World & Stage Selection
            </h2>
            <p className="text-xs text-slate-400">
              Choose a realm and jump directly into any unlocked puzzle stage
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* World Tabs Navigation */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-slate-800/80 overflow-x-auto">
          {WORLDS.map((w) => {
            const isSelected = w.id === selectedWorldId;
            return (
              <button
                key={w.id}
                onClick={() => setSelectedWorldId(w.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs md:text-sm font-bold whitespace-nowrap transition active:scale-95 ${
                  isSelected
                    ? 'bg-slate-800 text-white shadow-md border-b-2'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
                style={{
                  borderBottomColor: isSelected ? w.color : 'transparent',
                }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: w.color }}
                />
                <span>
                  W{w.id}: {w.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* World Banner Info */}
        <div
          className="px-6 py-3 flex items-center justify-between border-b border-slate-800/60"
          style={{ backgroundColor: `${activeWorld.color}15` }}
        >
          <div>
            <div className="text-sm font-black font-display text-white">
              {activeWorld.name}
            </div>
            <div className="text-xs text-slate-300">{activeWorld.tagline}</div>
          </div>
          <span
            className="text-xs font-bold uppercase px-3 py-1 rounded-full text-white"
            style={{ backgroundColor: activeWorld.color }}
          >
            8 Stages
          </span>
        </div>

        {/* Level Cards Grid */}
        <div className="flex-1 p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {activeWorld.levels.map((lvl) => {
            const progress = levelProgress[lvl.id] || {
              unlocked: lvl.levelNumber === 1 || activeWorld.id === 1,
              completed: false,
              starsEarned: 0,
              bestTime: null,
            };

            const isLocked = !progress.unlocked;

            return (
              <div
                key={lvl.id}
                onClick={() => {
                  if (!isLocked) onSelectLevel(activeWorld, lvl);
                }}
                className={`flex flex-col justify-between p-4 rounded-2xl border transition ${
                  isLocked
                    ? 'bg-slate-950/40 border-slate-800/40 opacity-50 cursor-not-allowed'
                    : 'bg-slate-800/60 hover:bg-slate-800 border-slate-700/60 hover:border-cyan-500/50 cursor-pointer shadow-lg active:scale-98'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-slate-900 text-slate-300 font-mono">
                      Stage {lvl.levelNumber}
                    </span>
                    {isLocked ? (
                      <Lock className="w-4 h-4 text-slate-500" />
                    ) : (
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${
                              s <= progress.starsEarned
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-white font-display truncate">
                    {lvl.title}
                  </h3>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {lvl.subtitle}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-700/40 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-cyan-400" />
                    Par: {lvl.timePar}s
                  </span>
                  {progress.bestTime !== null && (
                    <span className="text-emerald-400 font-bold">
                      Best: {progress.bestTime.toFixed(1)}s
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
