/**
 * Blob Evolution - Cosmetics Wardrobe (12 Skins, 8 3D Hats, 8 Auras, 7 Titles)
 */

import React, { useState } from 'react';
import { X, Lock, Check, Star, Sparkles } from 'lucide-react';
import { cosmeticsManager, SKINS, HATS, AURAS, TITLES } from '../gameplay/CosmeticsManager';
import { soundManager } from '../audio/soundManager';

interface SkinsWardrobeProps {
  totalStars: number;
  onCosmeticEquipped: () => void;
  onClose: () => void;
}

type WardrobeTab = 'skins' | 'hats' | 'auras' | 'titles';

export const SkinsWardrobe: React.FC<SkinsWardrobeProps> = ({
  totalStars,
  onCosmeticEquipped,
  onClose,
}) => {
  const [tab, setTab] = useState<WardrobeTab>('skins');
  const [, setVersion] = useState(0);

  const forceUpdate = () => {
    setVersion((v) => v + 1);
    onCosmeticEquipped();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/92 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Sparkles className="h-5 w-5 text-pink-400" />
            <div>
              <h2 className="text-xl font-black text-white">Blob Wardrobe</h2>
              <p className="text-xs text-slate-400">
                Earned {totalStars} Stars to unlock 3D Hats, Surface Skins & Auras
              </p>
            </div>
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

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-800 bg-slate-900/60 px-6 py-3">
          {(
            [
              ['skins', `Skins (${SKINS.length})`],
              ['hats', `3D Hats (${HATS.length})`],
              ['auras', `Auras (${AURAS.length})`],
              ['titles', `Titles (${TITLES.length})`],
            ] as [WardrobeTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => {
                soundManager.playClick();
                setTab(id);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === id
                  ? 'bg-pink-500 text-white'
                  : 'border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'skins' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {SKINS.map((s) => {
                const unlocked = totalStars >= s.requiredStars || s.unlockedByDefault;
                const equipped = cosmeticsManager.equippedSkin === s.id;
                return (
                  <button
                    key={s.id}
                    disabled={!unlocked}
                    onClick={() => {
                      soundManager.playActivate();
                      cosmeticsManager.equipSkin(s.id);
                      forceUpdate();
                    }}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                      equipped
                        ? 'border-pink-400 bg-slate-800'
                        : unlocked
                        ? 'border-slate-800 bg-slate-900 hover:border-slate-600'
                        : 'border-slate-900 bg-slate-950 opacity-55'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span
                            className="h-5 w-5 rounded-full border border-white/25"
                            style={{ backgroundColor: s.color }}
                          />
                          <span className="text-sm font-bold text-white">{s.name}</span>
                        </div>
                        {equipped ? (
                          <Check className="h-4 w-4 text-emerald-400" />
                        ) : !unlocked ? (
                          <Lock className="h-4 w-4 text-slate-500" />
                        ) : null}
                      </div>
                      <p className="mt-1.5 text-xs text-slate-400">{s.description}</p>
                    </div>
                    <div className="mt-3 flex items-center gap-1 text-xs font-bold text-amber-400">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <span>{s.requiredStars === 0 ? 'Unlocked' : `${s.requiredStars} Stars`}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'hats' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {HATS.map((h) => {
                const unlocked = totalStars >= h.requiredStars;
                const equipped = cosmeticsManager.equippedHat === h.id;
                return (
                  <button
                    key={h.id}
                    disabled={!unlocked}
                    onClick={() => {
                      soundManager.playActivate();
                      cosmeticsManager.equipHat(h.id);
                      forceUpdate();
                    }}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                      equipped
                        ? 'border-pink-400 bg-slate-800'
                        : unlocked
                        ? 'border-slate-800 bg-slate-900 hover:border-slate-600'
                        : 'border-slate-900 bg-slate-950 opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{h.name}</span>
                      {equipped ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : !unlocked ? (
                        <Lock className="h-4 w-4 text-slate-500" />
                      ) : null}
                    </div>
                    <div className="mt-4 flex items-center gap-1 text-xs font-bold text-amber-400">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <span>{h.requiredStars === 0 ? 'Default' : `${h.requiredStars} Stars`}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'auras' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {AURAS.map((a) => {
                const unlocked = totalStars >= a.requiredStars;
                const equipped = cosmeticsManager.equippedAura === a.id;
                return (
                  <button
                    key={a.id}
                    disabled={!unlocked}
                    onClick={() => {
                      soundManager.playActivate();
                      cosmeticsManager.equipAura(a.id);
                      forceUpdate();
                    }}
                    className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                      equipped
                        ? 'border-pink-400 bg-slate-800'
                        : unlocked
                        ? 'border-slate-800 bg-slate-900 hover:border-slate-600'
                        : 'border-slate-900 bg-slate-950 opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-white">{a.name}</span>
                      {equipped ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : !unlocked ? (
                        <Lock className="h-4 w-4 text-slate-500" />
                      ) : null}
                    </div>
                    <div className="mt-4 flex items-center gap-1 text-xs font-bold text-amber-400">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      <span>{a.requiredStars === 0 ? 'Default' : `${a.requiredStars} Stars`}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'titles' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {TITLES.map((t) => {
                const unlocked = totalStars >= t.requiredStars;
                const equipped = cosmeticsManager.equippedTitle === t.id;
                return (
                  <button
                    key={t.id}
                    disabled={!unlocked}
                    onClick={() => {
                      soundManager.playActivate();
                      cosmeticsManager.equipTitle(t.id);
                      forceUpdate();
                    }}
                    className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                      equipped
                        ? 'border-pink-400 bg-slate-800'
                        : unlocked
                        ? 'border-slate-800 bg-slate-900 hover:border-slate-600'
                        : 'border-slate-900 bg-slate-950 opacity-55'
                    }`}
                  >
                    <span className="text-sm font-bold text-white">{t.label}</span>
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                      <span>{t.requiredStars === 0 ? 'Starter' : `${t.requiredStars} Stars`}</span>
                      {equipped && <Check className="h-4 w-4 text-emerald-400" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
