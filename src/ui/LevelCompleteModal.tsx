/**
 * Blob Evolution - Level Complete Modal
 * Poki-style victory screen with animated stars, confetti celebration,
 * par time comparison, and seamless transition to the next level.
 */

import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { Star, Clock, RotateCcw, ArrowRight, Grid } from 'lucide-react';
import { LevelDef, WorldDef } from '../types/game';

interface LevelCompleteModalProps {
  world: WorldDef;
  level: LevelDef;
  timeTaken: number;
  starsEarned: number;
  collectedCount: number;
  totalStars: number;
  onNextLevel: () => void;
  onReplay: () => void;
  onWorldSelect: () => void;
  hasNextLevel: boolean;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  world,
  level,
  timeTaken,
  starsEarned,
  collectedCount,
  totalStars,
  onNextLevel,
  onReplay,
  onWorldSelect,
  hasNextLevel,
}) => {
  useEffect(() => {
    // Fire confetti celebration
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#38bdf8', '#ec4899', '#facc15', '#4ade80', '#c084fc'],
      });
    } catch {
      // Ignore if unavailable
    }
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none animate-in fade-in duration-300">
      <div className="w-full max-w-md p-6 rounded-3xl bg-slate-900 border-2 border-slate-700/80 shadow-2xl flex flex-col items-center text-center">
        {/* World / Level Tag */}
        <div className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-1">
          {world.name} • Stage {level.levelNumber}
        </div>
        <h2 className="text-2xl md:text-3xl font-black text-white font-display">
          STAGE COMPLETED!
        </h2>
        <div className="text-xs text-cyan-400 font-semibold mb-6">
          {level.title}
        </div>

        {/* 3-Star Rating Graphic */}
        <div className="flex items-center justify-center gap-3 mb-6">
          {[1, 2, 3].map((starNum) => {
            const isEarned = starNum <= starsEarned;
            return (
              <div
                key={starNum}
                className={`transform transition duration-500 ${
                  isEarned ? 'scale-110' : 'scale-90 opacity-40'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg border-2 ${
                    isEarned
                      ? 'bg-gradient-to-tr from-amber-400 to-yellow-300 border-yellow-100 text-slate-950'
                      : 'bg-slate-800 border-slate-700 text-slate-500'
                  }`}
                >
                  <Star className={`w-8 h-8 ${isEarned ? 'fill-slate-950' : 'fill-none'}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Objective Checklist */}
        <div className="w-full space-y-2 p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 mb-6 text-xs text-left">
          <div className="flex items-center justify-between">
            <span className="text-slate-300">Stage Cleared:</span>
            <span className="text-emerald-400 font-bold">★ Earned</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-300">Star Fragments Found:</span>
            <span className={collectedCount >= totalStars ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
              {collectedCount}/{totalStars} {collectedCount >= totalStars && '★'}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-300">Time / Par:</span>
            <span className={timeTaken <= level.timePar ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
              {timeTaken.toFixed(1)}s / {level.timePar}s {timeTaken <= level.timePar && '★'}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 w-full">
          <button
            onClick={onReplay}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm transition active:scale-95 border border-slate-700"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay</span>
          </button>

          <button
            onClick={onWorldSelect}
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition active:scale-95 border border-slate-700"
            title="World Selection"
          >
            <Grid className="w-4 h-4" />
          </button>

          {hasNextLevel && (
            <button
              onClick={onNextLevel}
              className="flex-2 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white font-black text-sm shadow-lg shadow-emerald-500/25 transition active:scale-95 font-display"
            >
              <span>NEXT STAGE</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
