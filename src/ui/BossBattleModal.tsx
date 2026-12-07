/**
 * Blob Evolution - Boss Battle Selection & Arena Overlay
 * Multi-phase boss encounters, tactical weakness hints, and legendary rewards.
 */

import React, { useState } from 'react';
import { X, ShieldAlert, Skull, Play, Award, Flame, Snowflake, Crown } from 'lucide-react';
import { BOSSES, BossDef } from '../data/bosses';

interface BossBattleModalProps {
  onClose: () => void;
  onStartBoss: (bossDef: BossDef) => void;
}

export const BossBattleModal: React.FC<BossBattleModalProps> = ({
  onClose,
  onStartBoss,
}) => {
  const [selectedBossId, setSelectedBossId] = useState<string>('cryo_goliath');
  const activeBoss = BOSSES[selectedBossId];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <Skull className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-white font-display">
                Colossal Boss Arenas
              </h2>
              <p className="text-xs text-slate-400">
                Multi-phase titan encounters requiring evolution mastery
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

        {/* Boss Cards Navigation */}
        <div className="grid grid-cols-3 gap-3 p-6 border-b border-slate-800">
          {Object.values(BOSSES).map((boss) => {
            const isSelected = boss.id === selectedBossId;
            return (
              <button
                key={boss.id}
                onClick={() => setSelectedBossId(boss.id)}
                className={`p-3.5 rounded-2xl border text-left transition active:scale-95 ${
                  isSelected
                    ? 'bg-slate-800 border-rose-500 shadow-lg ring-2 ring-rose-500/40'
                    : 'bg-slate-950/40 hover:bg-slate-800/60 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400">
                    World {boss.worldId} Boss
                  </span>
                  {boss.id === 'cryo_goliath' && <Snowflake className="w-4 h-4 text-cyan-400" />}
                  {boss.id === 'ignis_rex' && <Flame className="w-4 h-4 text-orange-400" />}
                  {boss.id === 'aetherion' && <Crown className="w-4 h-4 text-purple-400" />}
                </div>
                <div className="text-sm font-bold text-white font-display truncate">
                  {boss.name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Boss Overview */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          <div className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700">
            <h3 className="text-lg font-black text-white font-display mb-1">
              {activeBoss.name}: {activeBoss.title}
            </h3>
            <div className="text-xs text-rose-400 font-semibold mb-3">
              {activeBoss.subtitle}
            </div>

            {/* Tactical Weakness Hint */}
            <div className="p-3 rounded-xl bg-slate-900/90 border border-amber-500/40 text-xs text-amber-300">
              <span className="font-bold text-amber-400">Tactical Strategy:</span> {activeBoss.weaknessHint}
            </div>
          </div>

          {/* 3 Phases Breakdown */}
          <div className="space-y-2.5">
            <div className="text-xs font-bold uppercase text-slate-400 tracking-wider">
              Encounter Phases (3 HP)
            </div>
            {activeBoss.phases.map((phase) => (
              <div
                key={phase.phase}
                className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 text-xs flex items-start gap-3"
              >
                <div className="px-2 py-0.5 rounded-md bg-slate-800 font-mono text-cyan-400 font-bold shrink-0">
                  Phase {phase.phase}
                </div>
                <div>
                  <p className="text-slate-300 mb-1 leading-snug">{phase.description}</p>
                  <p className="text-[11px] text-emerald-400 font-medium">
                    Trigger: {phase.vulnerabilityTrigger}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex justify-end">
          <button
            onClick={() => onStartBoss(activeBoss)}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-black text-sm shadow-xl shadow-rose-600/25 active:scale-95 transition font-display cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>ENTER BOSS ARENA</span>
          </button>
        </div>
      </div>
    </div>
  );
};
