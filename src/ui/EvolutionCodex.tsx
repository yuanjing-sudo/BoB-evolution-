/**
 * Blob Evolution - Evolution Codex and Fusion Lab
 * Comprehensive encyclopedia of all 8 evolutions + 6 fusion combinations,
 * with lore, stat meters, and an interactive Fusion Crafting Workbench.
 */

import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Zap,
  Shield,
  Layers,
  ArrowRight,
  Flame,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { EVOLUTIONS, COMBINATIONS, findCombination } from '../data/evolutions';
import { EvolutionId, CombinationId } from '../types/game';
import { soundManager } from '../audio/soundManager';

interface EvolutionCodexProps {
  onClose: () => void;
  discoveredAbilities: string[];
  onSelectFormForSandbox?: (abilityId: string) => void;
}

export const EvolutionCodex: React.FC<EvolutionCodexProps> = ({
  onClose,
  discoveredAbilities,
  onSelectFormForSandbox,
}) => {
  const [activeTab, setActiveTab] = useState<'evolutions' | 'combinations' | 'lab'>('evolutions');

  // Fusion Lab state
  const [slotA, setSlotA] = useState<EvolutionId>('spring');
  const [slotB, setSlotB] = useState<EvolutionId>('metal');
  const [fusionResult, setFusionResult] = useState<string | null>('titan_smash');

  const handleFuse = () => {
    const combo = findCombination(slotA, slotB);
    if (combo) {
      setFusionResult(combo.id);
      soundManager.playCombine();
    } else {
      setFusionResult(null);
      soundManager.playBreak();
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-gradient-to-tr from-pink-500 to-indigo-500 text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-white font-display">
                Evolution Codex & Fusion Lab
              </h2>
              <p className="text-xs text-slate-400">
                Biological assimilation archives and combination crafting
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-3 px-6 py-3 border-b border-slate-800">
          <button
            onClick={() => setActiveTab('evolutions')}
            className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-bold transition active:scale-95 ${
              activeTab === 'evolutions'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            Base Evolutions (8)
          </button>

          <button
            onClick={() => setActiveTab('combinations')}
            className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-bold transition active:scale-95 ${
              activeTab === 'combinations'
                ? 'bg-pink-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            Fusion Combinations (6)
          </button>

          <button
            onClick={() => setActiveTab('lab')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs md:text-sm font-bold transition active:scale-95 ${
              activeTab === 'lab'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Zap className="w-4 h-4 text-yellow-300" />
            <span>Fusion Crafting Lab</span>
          </button>
        </div>

        {/* Tab 1: Base Evolutions */}
        {activeTab === 'evolutions' && (
          <div className="flex-1 p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.values(EVOLUTIONS).map((evo) => {
              const isDiscovered = true; // Codex is an encyclopedia

              return (
                <div
                  key={evo.id}
                  className="flex flex-col justify-between p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow-lg hover:border-slate-600 transition"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full shadow"
                          style={{ backgroundColor: evo.color }}
                        />
                        <span className="text-base font-bold text-white font-display">
                          {evo.name}
                        </span>
                      </div>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-slate-900 text-slate-300">
                        {evo.badge}
                      </span>
                    </div>

                    <div className="text-xs text-indigo-300 font-semibold mb-2">
                      {evo.title}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-3">
                      {evo.description}
                    </p>

                    {/* Key Strengths */}
                    <div className="space-y-1 mb-3">
                      {evo.keyStrengths.map((str, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>{str}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-700/40 flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      Absorb: <span className="text-slate-200 font-semibold">{evo.absorbItemName}</span>
                    </span>
                    {onSelectFormForSandbox && (
                      <button
                        onClick={() => onSelectFormForSandbox(evo.id)}
                        className="px-2.5 py-1 rounded-lg bg-indigo-600/80 hover:bg-indigo-500 text-white font-bold transition active:scale-95"
                      >
                        Try Form
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2: Fusion Combinations */}
        {activeTab === 'combinations' && (
          <div className="flex-1 p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.values(COMBINATIONS).map((combo) => {
              const reqA = EVOLUTIONS[combo.requires[0]];
              const reqB = EVOLUTIONS[combo.requires[1]];

              return (
                <div
                  key={combo.id}
                  className="flex flex-col justify-between p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow-lg hover:border-pink-500/50 transition"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-3.5 rounded-full shadow"
                          style={{ backgroundColor: combo.color }}
                        />
                        <span className="text-base font-bold text-white font-display">
                          {combo.name}
                        </span>
                      </div>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-pink-950/80 text-pink-300 border border-pink-700/50">
                        Fusion
                      </span>
                    </div>

                    <div className="text-xs text-pink-300 font-semibold mb-2">
                      {combo.title}
                    </div>

                    {/* Fusion Formula Badge */}
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 mb-3 text-xs">
                      <span className="font-bold text-slate-300">{reqA?.name}</span>
                      <span className="text-pink-400 font-bold">+</span>
                      <span className="font-bold text-slate-300">{reqB?.name}</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mb-3">
                      {combo.description}
                    </p>

                    <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-amber-300/90">
                      <span className="font-bold text-amber-400">Power:</span> {combo.specialAbility}
                    </div>
                  </div>

                  {onSelectFormForSandbox && (
                    <div className="mt-4 pt-3 border-t border-slate-700/40 flex justify-end">
                      <button
                        onClick={() => onSelectFormForSandbox(combo.id)}
                        className="px-3 py-1 rounded-lg bg-pink-600/80 hover:bg-pink-500 text-white text-xs font-bold transition active:scale-95"
                      >
                        Try Fusion
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 3: Interactive Fusion Lab */}
        {activeTab === 'lab' && (
          <div className="flex-1 p-6 overflow-y-auto flex flex-col items-center justify-center">
            <div className="w-full max-w-xl p-6 rounded-3xl bg-slate-800/60 border border-slate-700 shadow-xl flex flex-col items-center text-center">
              <h3 className="text-lg md:text-xl font-black text-white font-display mb-1">
                Fusion Synthesis Workbench
              </h3>
              <p className="text-xs text-slate-400 mb-6">
                Pick two cellular properties to test biological fusion compatibility
              </p>

              {/* Slots A and B */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full mb-6">
                {/* Slot A Select */}
                <div className="flex flex-col items-center gap-2">
                  <label className="text-xs font-bold text-slate-300">Ability A</label>
                  <select
                    value={slotA}
                    onChange={(e) => setSlotA(e.target.value as EvolutionId)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-bold text-white focus:outline-none focus:border-amber-400"
                  >
                    {Object.values(EVOLUTIONS).filter((e) => e.id !== 'normal').map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="text-2xl font-black text-amber-400 pt-5">+</div>

                {/* Slot B Select */}
                <div className="flex flex-col items-center gap-2">
                  <label className="text-xs font-bold text-slate-300">Ability B</label>
                  <select
                    value={slotB}
                    onChange={(e) => setSlotB(e.target.value as EvolutionId)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-bold text-white focus:outline-none focus:border-amber-400"
                  >
                    {Object.values(EVOLUTIONS).filter((e) => e.id !== 'normal').map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fuse Button */}
              <button
                onClick={handleFuse}
                className="flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-pink-500 hover:from-amber-400 hover:to-pink-400 text-white font-black text-base shadow-lg shadow-pink-500/25 active:scale-95 transition cursor-pointer font-display"
              >
                <Zap className="w-5 h-5 fill-white" />
                <span>SYNTHESIZE FUSION</span>
              </button>

              {/* Result Preview Box */}
              <div className="w-full mt-6 p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 min-h-[100px] flex flex-col items-center justify-center">
                {fusionResult ? (
                  (() => {
                    const combo = COMBINATIONS[fusionResult as CombinationId];
                    if (!combo) return null;
                    return (
                      <div className="flex flex-col items-center text-center">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="w-3 h-3 rounded-full shadow"
                            style={{ backgroundColor: combo.color }}
                          />
                          <span className="text-base font-bold text-emerald-400 font-display">
                            Fusion Success: {combo.name}!
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 max-w-md">{combo.description}</p>
                        <div className="mt-2 text-xs font-bold text-amber-400">
                          {combo.specialAbility}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="flex items-center gap-2 text-slate-400 text-xs">
                    <AlertCircle className="w-4 h-4 text-amber-400" />
                    <span>Incompatible biological combination. Try mixing different properties!</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
