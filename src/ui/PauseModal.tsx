/**
 * Blob Evolution - Clean Pause Overlay
 */

import React from 'react';
import { Play, RotateCcw, Home, Volume2, VolumeX, Music } from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface PauseModalProps {
  levelTitle: string;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onResume: () => void;
  onRestart: () => void;
  onQuitMenu: () => void;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  levelTitle,
  soundEnabled,
  musicEnabled,
  onResume,
  onRestart,
  onQuitMenu,
  onToggleSound,
  onToggleMusic,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/90 p-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl">
        <div className="text-xs font-bold uppercase tracking-widest text-sky-400">Paused</div>
        <h2 className="mt-1 text-xl font-black text-white">{levelTitle}</h2>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            onClick={() => {
              soundManager.playClick();
              onResume();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-3 text-sm font-black text-slate-950 hover:bg-sky-400"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Resume Game</span>
          </button>

          <button
            onClick={() => {
              soundManager.playClick();
              onRestart();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Restart Stage (R)</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={onToggleSound}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4 text-sky-400" /> : <VolumeX className="h-4 w-4 text-slate-500" />}
              <span>{soundEnabled ? 'SFX On' : 'SFX Off'}</span>
            </button>
            <button
              onClick={onToggleMusic}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <Music className={`h-4 w-4 ${musicEnabled ? 'text-emerald-400' : 'text-slate-500'}`} />
              <span>{musicEnabled ? 'Music On' : 'Music Off'}</span>
            </button>
          </div>

          <button
            onClick={() => {
              soundManager.playClick();
              onQuitMenu();
            }}
            className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-rose-300 hover:bg-slate-800"
          >
            <Home className="h-4 w-4" />
            <span>Exit to Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
};
