/**
 * Blob Evolution - Controls, Evolution Matrix & Field Guide Modal
 */

import React from 'react';
import { X, Keyboard, Smartphone, Zap, Layers } from 'lucide-react';
import { PHYSICS_FIELD_MANUAL } from '../data/loreArchives';
import { COMBINATIONS } from '../data/evolutions';
import { soundManager } from '../audio/soundManager';

interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h2 className="text-xl font-black text-white">Controls & Evolution Field Guide</h2>
            <p className="text-xs text-slate-400">
              Explore → Absorb → Evolve → Fuse → Conquer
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

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Controls Split */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-sky-400 mb-3">
                <Keyboard className="h-4 w-4" />
                <span>Desktop Controls</span>
              </div>
              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex justify-between"><span>Move Blob</span><strong className="text-white">WASD / Arrows</strong></div>
                <div className="flex justify-between"><span>Jump / Hold to Glide</span><strong className="text-white">Space</strong></div>
                <div className="flex justify-between"><span>Absorb Nearby Element</span><strong className="text-white">E</strong></div>
                <div className="flex justify-between"><span>Switch Unlocked Ability</span><strong className="text-white">Q</strong></div>
                <div className="flex justify-between"><span>Restart Current Stage</span><strong className="text-white">R</strong></div>
                <div className="flex justify-between"><span>Pause Menu</span><strong className="text-white">ESC</strong></div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-emerald-400 mb-3">
                <Smartphone className="h-4 w-4" />
                <span>Mobile & Touch Controls</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                On touch devices (or using the top-right <strong className="text-white">Touch</strong> button in the HUD), a virtual directional thumbstick appears on the left alongside large <strong className="text-white">Jump</strong>, <strong className="text-white">Absorb (E)</strong>, and <strong className="text-white">Switch (Q)</strong> buttons on the right.
              </p>
            </div>
          </div>

          {/* Fusion Matrix */}
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-amber-400 mb-3">
              <Layers className="h-4 w-4" />
              <span>Core Dual-Element Fusion Matrix</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {Object.values(COMBINATIONS).map((c) => (
                <div key={c.id} className="rounded-xl border border-slate-800 bg-slate-900 p-3">
                  <div className="text-xs font-bold text-white">{c.name}</div>
                  <div className="text-[11px] font-semibold text-amber-300 capitalize">
                    {c.requires[0]} + {c.requires[1]}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">{c.specialAbility}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Physics Rules */}
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-violet-400 mb-3">
              <Zap className="h-4 w-4" />
              <span>Mechanics & Weather Tips</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PHYSICS_FIELD_MANUAL.map((doc) => (
                <div key={doc.id} className="rounded-xl border border-slate-800 bg-slate-900 p-3.5">
                  <div className="text-xs font-bold text-white">{doc.title}</div>
                  <p className="mt-1 text-xs text-slate-300">{doc.summary}</p>
                  <div className="mt-1.5 text-[11px] text-sky-400">{doc.tacticalTip}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
