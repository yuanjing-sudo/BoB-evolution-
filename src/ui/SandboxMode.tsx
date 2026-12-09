/**
 * Blob Evolution - Sandbox Laboratory Mode Overlay
 * Lets players immediately test all 29 evolutions, 5 weather systems, and physics mutators live.
 */

import React, { useState } from 'react';
import { FlaskConical, Home, RotateCcw, CloudRain } from 'lucide-react';
import { ActiveAbilityId, WeatherType } from '../types/game';
import { EVOLUTIONS, COMBINATIONS, getAbilityMeta } from '../data/evolutions';
import { LEGENDARY_EVOLUTIONS, TRI_FUSIONS } from '../data/legendaryEvolutions';
import { DAILY_MUTATORS, DailyMutator } from '../gameplay/DailyChallengeManager';
import { soundManager } from '../audio/soundManager';

interface SandboxModeProps {
  activeAbility: ActiveAbilityId;
  onSelectAbility: (id: ActiveAbilityId) => void;
  onSelectWeather: (type: WeatherType) => void;
  onSelectMutator: (mut: DailyMutator | null) => void;
  onResetSandbox: () => void;
  onExitMenu: () => void;
}

const ALL_IDS: ActiveAbilityId[] = [
  ...Object.keys(EVOLUTIONS),
  ...Object.keys(COMBINATIONS),
  ...Object.keys(LEGENDARY_EVOLUTIONS),
  ...Object.keys(TRI_FUSIONS),
] as ActiveAbilityId[];

const WEATHERS: { id: WeatherType; label: string }[] = [
  { id: 'clear', label: 'Clear' },
  { id: 'wind_gust', label: 'Wind Gust' },
  { id: 'snow_flurry', label: 'Blizzard' },
  { id: 'heavy_fog', label: 'Heavy Fog' },
  { id: 'thermal_updraft', label: 'Updraft' },
];

export const SandboxMode: React.FC<SandboxModeProps> = ({
  activeAbility,
  onSelectAbility,
  onSelectWeather,
  onSelectMutator,
  onResetSandbox,
  onExitMenu,
}) => {
  const [selectedMutId, setSelectedMutId] = useState<string>('none');
  const [drawerOpen, setDrawerOpen] = useState(true);

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4">
      {/* Top Bar */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 rounded-xl border border-cyan-500/40 bg-slate-950/94 px-4 py-2.5 shadow-xl">
          <FlaskConical className="h-5 w-5 text-cyan-400" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">Sandbox Physics Lab</div>
            <div className="text-sm font-black text-white">{getAbilityMeta(activeAbility).name}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setDrawerOpen((v) => !v)}
            className="rounded-xl border border-slate-700 bg-slate-950/94 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            {drawerOpen ? 'Hide Deck' : 'Show Forms'}
          </button>
          <button
            onClick={() => {
              soundManager.playClick();
              onResetSandbox();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/94 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            onClick={() => {
              soundManager.playClick();
              onExitMenu();
            }}
            className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-slate-950/94 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-slate-800"
          >
            <Home className="h-3.5 w-3.5" /> Menu
          </button>
        </div>
      </div>

      {/* Bottom Interactive Switcher */}
      {drawerOpen && (
        <div className="pointer-events-auto mx-auto w-full max-w-5xl rounded-2xl border border-slate-800 bg-slate-950/95 p-3.5 shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="flex items-center gap-1 font-bold text-sky-400 mr-1">
                <CloudRain className="h-3.5 w-3.5" /> Weather:
              </span>
              {WEATHERS.map((w) => (
                <button
                  key={w.id}
                  onClick={() => {
                    soundManager.playClick();
                    onSelectWeather(w.id);
                  }}
                  className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-semibold text-slate-200 hover:border-sky-400"
                >
                  {w.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-bold text-amber-400">Mutator:</span>
              <select
                value={selectedMutId}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedMutId(val);
                  if (val === 'none') onSelectMutator(null);
                  else onSelectMutator(DAILY_MUTATORS.find((m) => m.id === val) || null);
                }}
                className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-100 outline-none"
              >
                <option value="none">Standard Physics</option>
                {DAILY_MUTATORS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
            {ALL_IDS.map((id) => {
              const m = getAbilityMeta(id);
              const isSelected = activeAbility === id;
              return (
                <button
                  key={id}
                  onClick={() => {
                    soundManager.playClick();
                    onSelectAbility(id);
                  }}
                  className={`shrink-0 rounded-lg border px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? 'border-white bg-slate-800 text-white'
                      : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: m.color }} />
                    <span className="text-xs font-bold">{m.name}</span>
                  </div>
                  <div className="text-[10px] uppercase text-slate-500 mt-0.5">{m.tier}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
