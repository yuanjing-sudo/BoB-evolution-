/**
 * Blob Evolution - Comprehensive Evolution Codex & Lore / Physics / Enemy Archives
 */

import React, { useState } from 'react';
import { X, Lock, CheckCircle2, BookOpen, Shield, Compass, Sparkles } from 'lucide-react';
import { ActiveAbilityId } from '../types/game';
import { EVOLUTIONS, COMBINATIONS } from '../data/evolutions';
import { LEGENDARY_EVOLUTIONS, TRI_FUSIONS } from '../data/legendaryEvolutions';
import { WORLD_CHRONICLES, ENEMY_DOSSIER, PHYSICS_FIELD_MANUAL } from '../data/loreArchives';
import { soundManager } from '../audio/soundManager';

interface EvolutionCodexProps {
  unlockedEvolutions: ActiveAbilityId[];
  onClose: () => void;
}

type CodexTab = 'primary' | 'fusions' | 'legendaries' | 'trifusions' | 'archives';

export const EvolutionCodex: React.FC<EvolutionCodexProps> = ({ unlockedEvolutions, onClose }) => {
  const [tab, setTab] = useState<CodexTab>('primary');

  const primaries = Object.values(EVOLUTIONS).filter((e) => e.id !== 'normal');
  const combos = Object.values(COMBINATIONS);
  const legendaries = Object.values(LEGENDARY_EVOLUTIONS);
  const triFusions = Object.values(TRI_FUSIONS);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-4">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-xl font-black text-white">Evolution Codex & Field Archives</h2>
            <p className="text-xs text-slate-400">
              Discovered {unlockedEvolutions.length} of 29 Total Biological Forms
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

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 bg-slate-900/60 px-6 py-3">
          {(
            [
              ['primary', 'Primary Forms (8)'],
              ['fusions', 'Dual Fusions (6)'],
              ['legendaries', 'Legendaries (6)'],
              ['trifusions', 'Secret Tri-Fusions (8)'],
              ['archives', 'Lore & Enemy Dossier'],
            ] as [CodexTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => {
                soundManager.playClick();
                setTab(id);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === id
                  ? 'bg-sky-500 text-slate-950'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'primary' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {primaries.map((evo) => {
                const isUnlocked = unlockedEvolutions.includes(evo.id);
                return (
                  <div
                    key={evo.id}
                    className="rounded-xl border border-slate-800 bg-slate-900 p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-4 w-4 rounded-full border border-white/25"
                            style={{ backgroundColor: evo.color }}
                          />
                          <h3 className="text-base font-bold text-white">{evo.name}</h3>
                        </div>
                        {isUnlocked ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        ) : (
                          <Lock className="h-4 w-4 text-slate-600" />
                        )}
                      </div>
                      <div className="mt-1 text-xs font-medium text-sky-400">
                        Absorbs: {evo.absorbItemName} · {evo.badge}
                      </div>
                      <p className="mt-2 text-xs text-slate-300 leading-relaxed">{evo.description}</p>
                      <div className="mt-3 text-xs text-slate-400">
                        <strong className="text-emerald-400">Strengths:</strong> {evo.keyStrengths.join(' · ')}
                      </div>
                      <div className="mt-1 text-xs text-slate-400">
                        <strong className="text-rose-400">Trade-off:</strong> {evo.weakness}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'fusions' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {combos.map((c) => {
                const isUnlocked = unlockedEvolutions.includes(c.id);
                return (
                  <div key={c.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-4 w-4 rounded-full border border-white/25"
                          style={{ backgroundColor: c.color }}
                        />
                        <h3 className="text-base font-bold text-white">{c.name}</h3>
                      </div>
                      {isUnlocked ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Lock className="h-4 w-4 text-slate-600" />
                      )}
                    </div>
                    <div className="mt-1 text-xs font-bold text-amber-300 uppercase tracking-wide">
                      Formula: {c.requires[0]} + {c.requires[1]}
                    </div>
                    <p className="mt-2 text-xs text-slate-300 leading-relaxed">{c.description}</p>
                    <div className="mt-2.5 text-xs text-sky-300 font-medium">{c.specialAbility}</div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'legendaries' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {legendaries.map((leg) => {
                const isUnlocked = unlockedEvolutions.includes(leg.id);
                return (
                  <div key={leg.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-4 w-4 rounded-full border border-white/25"
                          style={{ backgroundColor: leg.color }}
                        />
                        <h3 className="text-base font-bold text-white">{leg.name}</h3>
                      </div>
                      {isUnlocked ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Lock className="h-4 w-4 text-slate-600" />
                      )}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-violet-400">
                      {leg.rarity} · {leg.requiresPair[0]} + {leg.requiresPair[1]}
                    </div>
                    <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                      {isUnlocked ? leg.description : `Hint: ${leg.recipeHint}`}
                    </p>
                    <div className="mt-2 text-xs font-medium text-amber-300">{leg.specialSkill}</div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'trifusions' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {triFusions.map((tri) => {
                const isUnlocked = unlockedEvolutions.includes(tri.id);
                return (
                  <div key={tri.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Sparkles className="h-4 w-4" style={{ color: tri.color }} />
                        <h3 className="text-base font-bold text-white">{tri.name}</h3>
                      </div>
                      {isUnlocked ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Lock className="h-4 w-4 text-slate-600" />
                      )}
                    </div>
                    <div className="mt-1 text-xs font-bold uppercase text-pink-400">
                      Triple Synthesis: {tri.components.join(' + ')}
                    </div>
                    <p className="mt-2 text-xs text-slate-300 leading-relaxed">{tri.description}</p>
                    <div className="mt-2 text-xs font-semibold text-amber-300">{tri.apexPower}</div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'archives' && (
            <div className="space-y-6">
              <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-sky-400">
                  <Compass className="h-4 w-4" />
                  <span>Eight Realms Field Chronicles</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {WORLD_CHRONICLES.map((w) => (
                    <div key={w.worldId} className="rounded-xl border border-slate-800 bg-slate-900 p-3.5">
                      <div className="text-xs font-bold text-sky-300">
                        World {w.worldId} · {w.name}
                      </div>
                      <div className="text-[11px] text-slate-400">{w.classification} · {w.ambientHazard}</div>
                      <p className="mt-1.5 text-xs text-slate-300">{w.summary}</p>
                      <div className="mt-1.5 text-[11px] text-amber-300">Field Note: {w.fieldNote}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-rose-400">
                  <Shield className="h-4 w-4" />
                  <span>Enemy Tactical Dossier</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ENEMY_DOSSIER.map((e) => (
                    <div key={e.id} className="rounded-xl border border-slate-800 bg-slate-900 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-white">{e.name}</span>
                        <span className="text-xs font-bold text-rose-400">{e.threatLevel}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">{e.primaryRealm}</div>
                      <p className="mt-1.5 text-xs text-slate-300">{e.behavior}</p>
                      <div className="mt-1.5 text-[11px] text-emerald-400">
                        Counters: {e.counters.join(' · ')}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-amber-400">
                  <BookOpen className="h-4 w-4" />
                  <span>Physics Engine Manual</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {PHYSICS_FIELD_MANUAL.map((doc) => (
                    <div key={doc.id} className="rounded-xl border border-slate-800 bg-slate-900 p-3.5">
                      <div className="text-xs font-bold text-amber-300">
                        {doc.category} · {doc.title}
                      </div>
                      <p className="mt-1 text-xs text-slate-300">{doc.summary}</p>
                      <div className="mt-1.5 text-[11px] text-sky-300">Tip: {doc.tacticalTip}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
