/**
 * Blob Evolution - Endless Runner HUD & Game Over Overlay
 * Real-time distance meter, score ticker, combo multipliers, and game-over leaderboard summary.
 */

import React from 'react';
import { RotateCcw, Home, Trophy, Zap, Compass } from 'lucide-react';

interface EndlessRunnerUIProps {
  distance: number;
  score: number;
  comboMultiplier: number;
  highScore: number;
  isGameOver: boolean;
  onRestart: () => void;
  onExit: () => void;
}

export const EndlessRunnerUI: React.FC<EndlessRunnerUIProps> = ({
  distance,
  score,
  comboMultiplier,
  highScore,
  isGameOver,
  onRestart,
  onExit,
}) => {
  return (
    <div className="absolute inset-0 z-30 pointer-events-none flex flex-col justify-between p-4 md:p-6 select-none">
      {/* Top Endless Stats Bar */}
      <div className="flex items-center justify-between w-full pointer-events-auto">
        <div className="flex items-center gap-3 p-2 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 shadow-xl">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-600 font-black text-white text-xs font-display">
            <Compass className="w-3.5 h-3.5" />
            <span>ENDLESS RUN</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <span className="font-mono text-cyan-400 font-bold text-sm">
              {Math.floor(distance)}m
            </span>
          </div>
        </div>

        {/* Score & Combo */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 shadow-xl">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-slate-400">Score:</span>
            <span className="text-sm font-mono font-bold text-white">{score}</span>
          </div>

          {comboMultiplier > 1.0 && (
            <div className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-pink-500 to-amber-500 text-white font-black text-xs animate-bounce shadow">
              {comboMultiplier.toFixed(1)}x
            </div>
          )}

          <button
            onClick={onExit}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition active:scale-95 border border-slate-700"
            title="Exit to Menu"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Game Over Modal */}
      {isGameOver && (
        <div className="self-center my-auto pointer-events-auto w-full max-w-sm p-6 rounded-3xl bg-slate-900/95 border-2 border-slate-700 shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
          <div className="w-14 h-14 rounded-2xl bg-purple-900/50 border border-purple-500/50 flex items-center justify-center text-purple-400 mb-3 shadow">
            <Trophy className="w-8 h-8" />
          </div>

          <h2 className="text-2xl font-black text-white font-display mb-1">
            RUN FINISHED!
          </h2>
          <p className="text-xs text-slate-400 mb-6">
            The gauntlet claimed the blob. Can you surpass your record?
          </p>

          <div className="w-full space-y-2 p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700 mb-6 text-xs text-left">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Distance Reached:</span>
              <span className="text-cyan-400 font-bold font-mono text-sm">{Math.floor(distance)}m</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Final Score:</span>
              <span className="text-amber-400 font-bold font-mono text-sm">{score}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Personal Best:</span>
              <span className="text-emerald-400 font-bold font-mono text-sm">{Math.max(score, highScore)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full">
            <button
              onClick={onRestart}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-sm shadow-lg shadow-purple-500/25 transition active:scale-95 font-display"
            >
              <RotateCcw className="w-4 h-4" />
              <span>TRY AGAIN</span>
            </button>

            <button
              onClick={onExit}
              className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition active:scale-95 border border-slate-700"
            >
              <Home className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
