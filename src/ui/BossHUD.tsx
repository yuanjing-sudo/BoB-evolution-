/**
 * Blob Evolution - Multi-Phase Boss Fight HUD Overlay
 */

import React from 'react';
import { ShieldAlert, Zap } from 'lucide-react';
import { BossHudStatus } from '../core/BossFightController';

interface BossHUDProps {
  status: BossHudStatus;
}

export const BossHUD: React.FC<BossHUDProps> = ({ status }) => {
  const hpPct = Math.max(0, (status.currentHealth / Math.max(1, status.maxHealth)) * 100);

  return (
    <div className="pointer-events-none fixed top-20 left-1/2 z-20 w-full max-w-lg -translate-x-1/2 px-4">
      <div className="rounded-xl border border-rose-500/40 bg-slate-950/94 p-3.5 shadow-2xl">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
          <div className="flex items-center gap-2 text-rose-400">
            <ShieldAlert className="h-4 w-4" />
            <span>
              {status.name} · Phase {status.phase}
            </span>
          </div>
          <span
            className={
              status.state === 'vulnerable'
                ? 'text-emerald-400 font-black'
                : status.state === 'warning' || status.state === 'attacking'
                ? 'text-amber-300'
                : 'text-slate-400'
            }
          >
            {status.state === 'vulnerable'
              ? 'STUNNED — STRIKE CORE!'
              : status.state === 'warning'
              ? `INCOMING: ${status.activeAttackName}`
              : status.state === 'attacking'
              ? status.activeAttackName
              : `${status.currentHealth} / ${status.maxHealth} HP`}
          </span>
        </div>

        <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${hpPct}%`,
              backgroundColor: status.state === 'vulnerable' ? '#22c55e' : '#f43f5e',
            }}
          />
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-300">
          <Zap className="h-3.5 w-3.5 text-amber-400 shrink-0" />
          <span>{status.hint}</span>
        </div>
      </div>
    </div>
  );
};
