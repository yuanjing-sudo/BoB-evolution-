/**
 * Blob Evolution - Pause Menu
 * Quick menu to resume, restart stage, toggle audio, and view keybindings.
 */

import React from 'react';
import { Play, RotateCcw, Home, Volume2, VolumeX, Sparkles, X } from 'lucide-react';
import { soundManager } from '../audio/soundManager';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onExitToMenu: () => void;
  soundEnabled: boolean;
  musicEnabled: boolean;
  onToggleSound: () => void;
  onToggleMusic: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onExitToMenu,
  soundEnabled,
  musicEnabled,
  onToggleSound,
  onToggleMusic,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md select-none animate-in fade-in duration-200">
      <div className="w-full max-w-sm p-6 rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl flex flex-col items-center text-center">
        <h2 className="text-2xl font-black text-white font-display mb-1">
          GAME PAUSED
        </h2>
        <p className="text-xs text-slate-400 mb-6">
          Take a breath or tweak your settings
        </p>

        {/* Action Buttons */}
        <div className="space-y-2.5 w-full mb-6">
          <button
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-sm shadow-lg shadow-cyan-500/25 transition active:scale-95 font-display"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>RESUME</span>
          </button>

          <button
            onClick={onRestart}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition active:scale-95 border border-slate-700"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restart Stage</span>
          </button>

          <button
            onClick={onExitToMenu}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white font-bold text-xs transition active:scale-95 border border-slate-700/80"
          >
            <Home className="w-4 h-4" />
            <span>Return to Main Menu</span>
          </button>
        </div>

        {/* Audio Toggles */}
        <div className="flex items-center justify-between w-full p-3 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300">
          <span>Audio Settings</span>
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleSound}
              className={`p-2 rounded-xl border transition active:scale-95 ${
                soundEnabled
                  ? 'bg-slate-700 text-cyan-400 border-slate-600'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
              title="Toggle Sound Effects"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onToggleMusic}
              className={`p-2 rounded-xl border transition active:scale-95 ${
                musicEnabled
                  ? 'bg-slate-700 text-pink-400 border-slate-600'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
              title="Toggle Music"
            >
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
