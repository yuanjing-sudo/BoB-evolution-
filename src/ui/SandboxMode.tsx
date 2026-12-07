/**
 * Blob Evolution - Sandbox & Experiment Lab Overlay
 * Allows players to instantly equip any evolution or fusion combination,
 * tweak physics multipliers, and freely experiment with movement mechanics.
 */

import React from 'react';
import { X, Sparkles, RefreshCw, Zap, Sliders, ChevronDown } from 'lucide-react';
import { EVOLUTIONS, COMBINATIONS } from '../data/evolutions';
import { ActiveAbilityId, EvolutionId, CombinationId } from '../types/game';

interface SandboxModeProps {
  activeAbility: ActiveAbilityId;
  onSelectAbility: (id: ActiveAbilityId) => void;
  onRestart: () => void;
  onExit: () => void;
}

export const SandboxMode: React.FC<SandboxModeProps> = ({
  activeAbility,
  onSelectAbility,
  onRestart,
  onExit,
}) => {
  return (
    <div className="absolute top-4 left-4 z-20 pointer-events-auto flex flex-col gap-2 max-w-sm">
      {/* Sandbox Control Card */}
      <div className="p-4 rounded-3xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 shadow-2xl text-white select-none">
        <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded-lg bg-amber-500/20 text-amber-400">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-sm font-black font-display tracking-wide">
              Evolution Sandbox
            </span>
          </div>
          <button
            onClick={onExit}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            title="Exit to Menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Instant Evolution Picker */}
        <div className="space-y-3">
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-400 mb-1.5">
              Base Evolutions
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {Object.values(EVOLUTIONS).map((evo) => (
                <button
                  key={evo.id}
                  onClick={() => onSelectAbility(evo.id)}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-xs font-bold transition active:scale-95 truncate ${
                    activeAbility === evo.id
                      ? 'bg-indigo-600 text-white shadow'
                      : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: evo.color }}
                  />
                  <span className="truncate">{evo.name.replace(' Blob', '')}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-bold uppercase text-pink-400 mb-1.5">
              Fusion Combinations
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {Object.values(COMBINATIONS).map((combo) => (
                <button
                  key={combo.id}
                  onClick={() => onSelectAbility(combo.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold transition active:scale-95 truncate ${
                    activeAbility === combo.id
                      ? 'bg-pink-600 text-white shadow'
                      : 'bg-slate-800/80 hover:bg-slate-700 text-slate-300'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: combo.color }}
                  />
                  <span className="truncate">{combo.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Reset Stage Button */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={onRestart}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Arena</span>
          </button>
          <span className="text-[11px] text-slate-400 font-mono">WASD / Space</span>
        </div>
      </div>
    </div>
  );
};
