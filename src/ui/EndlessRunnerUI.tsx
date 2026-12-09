/**
 * Blob Evolution - Infinite Endless Gauntlet Telemetry HUD & Game Over Overlay
 */

import React from 'react';
import { Flame, RotateCcw, Home, Trophy, Zap } from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface EndlessRunnerUIProps {
  distance: number;
  score: number;
  comboMultiplier: number;
  highScore: number;
  isGameOver: boolean;
  onRetry: () => void;
  onExitMenu: () => void;
}

export const EndlessRunnerUI: React.FC<EndlessRunnerUIProps> = ({
  distance,
  score,
  comboMultiplier,
  highScore,
  isGameOver,
  onRetry,
  onExitMenu,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4">
      {/* Live Telemetry Bar */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 rounded-xl border border-emerald-500/40 bg-slate-950/92 px-4 py-2.5 shadow-xl">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              Distance
            </div>
            <div className="text-xl font-black text-white tabular-nums">{distance}m</div>
          </div>
          <span className="text-slate-700">|</span>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-sky-400">Score</div>
            <div className="text-xl font-black text-white tabular-nums">{score.toLocaleString()}</div>
          </div>
          <span className="text-slate-700">|</span>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Combo</div>
            <div className="flex items-center gap-1 text-xl font-black text-amber-300 tabular-nums">
              <Zap className="h-4 w-4" />
              <span>{comboMultiplier.toFixed(1)}x</span>
            </div>
          </div>
          <span className="text-slate-700 hidden sm:inline">|</span>
          <div className="hidden sm:block">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Best</div>
            <div className="flex items-center gap-1 text-base font-bold text-slate-200 tabular-nums">
              <Trophy className="h-3.5 w-3.5 text-yellow-400" />
              <span>{highScore.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            soundManager.playClick();
            onExitMenu();
          }}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/92 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
        >
          <Home className="h-4 w-4" /> Exit Run
        </button>
      </div>

      {/* Game Over Summary Card */}
      {isGameOver && (
        <div className="pointer-events-auto fixed inset-0 flex items-center justify-center bg-slate-950/88 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-950 p-6 text-center shadow-2xl">
            <Flame className="mx-auto h-10 w-10 text-rose-400" />
            <h2 className="mt-2 text-2xl font-black text-white">Gauntlet Run Ended</h2>
            <p className="text-xs text-slate-400">Every star collected boosts your combo multiplier up to 5.0x</p>

            <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div>
                <div className="text-[11px] text-slate-400">Distance</div>
                <div className="text-lg font-black text-emerald-400 tabular-nums">{distance}m</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Final Score</div>
                <div className="text-lg font-black text-white tabular-nums">{score.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">High Score</div>
                <div className="text-lg font-black text-amber-400 tabular-nums">{highScore.toLocaleString()}</div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  soundManager.playClick();
                  onRetry();
                }}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-black text-slate-950 hover:bg-emerald-400"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Run Again</span>
              </button>
              <button
                onClick={() => {
                  soundManager.playClick();
                  onExitMenu();
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm font-bold text-slate-200 hover:bg-slate-800"
              >
                <Home className="h-4 w-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
