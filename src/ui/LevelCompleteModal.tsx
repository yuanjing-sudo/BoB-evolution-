/**
 * Blob Evolution - Level / Boss Complete Modal
 */

import React from 'react';
import { Star, ArrowRight, RotateCcw, Home, Clock } from 'lucide-react';
import { LevelDef } from '../types/game';
import { soundManager } from '../audio/soundManager';

interface LevelCompleteModalProps {
  level: LevelDef;
  starsEarned: number;
  timeTaken: number;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRetry: () => void;
  onExitMenu: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  level,
  starsEarned,
  timeTaken,
  hasNextLevel,
  onNextLevel,
  onRetry,
  onExitMenu,
}) => {
  const beatPar = timeTaken <= level.timePar;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/90 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 text-center shadow-2xl">
        <div className="text-xs font-bold uppercase tracking-widest text-emerald-400">
          Stage Clear
        </div>
        <h2 className="mt-1 text-2xl font-black text-white">{level.title}</h2>
        <p className="text-sm text-slate-400">{level.subtitle}</p>

        {/* Stars Earned */}
        <div className="mt-5 flex items-center justify-center gap-3">
          {[1, 2, 3].map((idx) => (
            <Star
              key={idx}
              className={`h-10 w-10 ${
                idx <= starsEarned ? 'fill-amber-400 text-amber-400' : 'text-slate-700'
              }`}
            />
          ))}
        </div>

        {/* Metrics */}
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-900 p-3.5 text-sm">
          <div>
            <div className="text-xs text-slate-400">Clear Time</div>
            <div className="mt-0.5 flex items-center justify-center gap-1 font-bold text-white tabular-nums">
              <Clock className="h-3.5 w-3.5 text-sky-400" />
              <span>{timeTaken.toFixed(2)}s</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-400">Par Target</div>
            <div
              className={`mt-0.5 font-bold tabular-nums ${
                beatPar ? 'text-emerald-400' : 'text-slate-300'
              }`}
            >
              {level.timePar}s {beatPar ? '· Beaten' : ''}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          {hasNextLevel && (
            <button
              onClick={() => {
                soundManager.playClick();
                onNextLevel();
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-black text-slate-950 hover:bg-sky-400"
            >
              <span>Next Stage</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={() => {
                soundManager.playClick();
                onRetry();
              }}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Replay</span>
            </button>

            <button
              onClick={() => {
                soundManager.playClick();
                onExitMenu();
              }}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
            >
              <Home className="h-4 w-4" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
