/**
 * Blob Evolution - Wardrobe & Cosmetics Customizer
 * Allows players to equip unlocked skins, hats, and auras using their collected stars.
 */

import React, { useState } from 'react';
import { X, Star, Lock, Sparkles, Check } from 'lucide-react';
import { SKINS, HATS, AURAS, cosmeticsManager, BlobSkin, BlobHat, BlobAura } from '../gameplay/CosmeticsManager';

interface SkinsWardrobeProps {
  onClose: () => void;
  starsCollected: number;
  onEquipChange: () => void;
}

export const SkinsWardrobe: React.FC<SkinsWardrobeProps> = ({
  onClose,
  starsCollected,
  onEquipChange,
}) => {
  const [tab, setTab] = useState<'skins' | 'hats' | 'auras'>('skins');
  const [selectedSkin, setSelectedSkin] = useState(cosmeticsManager.equippedSkin);
  const [selectedHat, setSelectedHat] = useState(cosmeticsManager.equippedHat);
  const [selectedAura, setSelectedAura] = useState(cosmeticsManager.equippedAura);

  const handleEquipSkin = (id: string) => {
    setSelectedSkin(id);
    cosmeticsManager.equipSkin(id);
    onEquipChange();
  };

  const handleEquipHat = (id: string) => {
    setSelectedHat(id);
    cosmeticsManager.equipHat(id);
    onEquipChange();
  };

  const handleEquipAura = (id: string) => {
    setSelectedAura(id);
    cosmeticsManager.equipAura(id);
    onEquipChange();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md select-none">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-2xl bg-pink-500/20 text-pink-400 border border-pink-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black text-white font-display">
                Slime Wardrobe & Flair
              </h2>
              <div className="flex items-center gap-1.5 text-xs text-amber-400 font-bold">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span>{starsCollected} Total Stars Collected</span>
              </div>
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
        <div className="flex items-center gap-2 px-6 py-3 border-b border-slate-800/80">
          <button
            onClick={() => setTab('skins')}
            className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-bold transition ${
              tab === 'skins'
                ? 'bg-pink-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            Blob Skins ({SKINS.length})
          </button>

          <button
            onClick={() => setTab('hats')}
            className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-bold transition ${
              tab === 'hats'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            Hats & Accessories ({HATS.length})
          </button>

          <button
            onClick={() => setTab('auras')}
            className={`px-4 py-2 rounded-2xl text-xs md:text-sm font-bold transition ${
              tab === 'auras'
                ? 'bg-amber-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            Particle Auras ({AURAS.length})
          </button>
        </div>

        {/* Content Grid */}
        <div className="flex-1 p-6 overflow-y-auto">
          {tab === 'skins' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {SKINS.map((skin) => {
                const isUnlocked = starsCollected >= skin.requiredStars;
                const isEquipped = selectedSkin === skin.id;

                return (
                  <div
                    key={skin.id}
                    onClick={() => {
                      if (isUnlocked) handleEquipSkin(skin.id);
                    }}
                    className={`p-4 rounded-2xl border transition flex flex-col justify-between ${
                      isUnlocked
                        ? isEquipped
                          ? 'bg-slate-800 border-pink-500 shadow-lg cursor-pointer ring-2 ring-pink-500/40'
                          : 'bg-slate-800/50 hover:bg-slate-800 border-slate-700 cursor-pointer'
                        : 'bg-slate-950/40 border-slate-800/60 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      {/* Color Preview Swatch */}
                      <div className="w-full h-16 rounded-xl mb-3 flex items-center justify-center relative overflow-hidden shadow-inner" style={{ backgroundColor: skin.color }}>
                        <div
                          className="w-8 h-8 rounded-full shadow-lg"
                          style={{ backgroundColor: skin.secondaryColor }}
                        />
                        {isEquipped && (
                          <div className="absolute top-2 right-2 p-1 rounded-full bg-slate-900/80 text-emerald-400 shadow">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>

                      <div className="text-sm font-bold text-white font-display mb-1 truncate">
                        {skin.name}
                      </div>
                      <p className="text-[11px] text-slate-300 leading-snug line-clamp-2">
                        {skin.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-700/50 flex items-center justify-between text-[11px]">
                      {isUnlocked ? (
                        <span className="text-emerald-400 font-bold">
                          {isEquipped ? 'Equipped' : 'Unlocked'}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-amber-400 font-bold">
                          <Lock className="w-3 h-3" /> {skin.requiredStars} Stars
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'hats' && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {HATS.map((hat) => {
                const isUnlocked = starsCollected >= hat.requiredStars;
                const isEquipped = selectedHat === hat.id;

                return (
                  <div
                    key={hat.id}
                    onClick={() => {
                      if (isUnlocked) handleEquipHat(hat.id);
                    }}
                    className={`p-4 rounded-2xl border transition flex flex-col justify-between ${
                      isUnlocked
                        ? isEquipped
                          ? 'bg-slate-800 border-indigo-500 shadow-lg cursor-pointer ring-2 ring-indigo-500/40'
                          : 'bg-slate-800/50 hover:bg-slate-800 border-slate-700 cursor-pointer'
                        : 'bg-slate-950/40 border-slate-800/60 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="w-full h-16 rounded-xl bg-slate-950 mb-3 flex items-center justify-center relative">
                        <span className="text-sm font-bold text-indigo-400 font-display">
                          {hat.name}
                        </span>
                        {isEquipped && (
                          <div className="absolute top-2 right-2 p-1 rounded-full bg-slate-900/80 text-emerald-400 shadow">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-700/50 flex items-center justify-between text-[11px]">
                      {isUnlocked ? (
                        <span className="text-emerald-400 font-bold">
                          {isEquipped ? 'Equipped' : 'Unlocked'}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-amber-400 font-bold">
                          <Lock className="w-3 h-3" /> {hat.requiredStars} Stars
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'auras' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {AURAS.map((aura) => {
                const isUnlocked = starsCollected >= aura.requiredStars;
                const isEquipped = selectedAura === aura.id;

                return (
                  <div
                    key={aura.id}
                    onClick={() => {
                      if (isUnlocked) handleEquipAura(aura.id);
                    }}
                    className={`p-4 rounded-2xl border transition flex flex-col justify-between ${
                      isUnlocked
                        ? isEquipped
                          ? 'bg-slate-800 border-amber-500 shadow-lg cursor-pointer ring-2 ring-amber-500/40'
                          : 'bg-slate-800/50 hover:bg-slate-800 border-slate-700 cursor-pointer'
                        : 'bg-slate-950/40 border-slate-800/60 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-white font-display mb-1">
                        {aura.name}
                      </div>
                      <div className="text-xs text-slate-400">
                        Visual trail effect
                      </div>
                    </div>

                    <div className="mt-4 pt-2 border-t border-slate-700/50 flex items-center justify-between text-[11px]">
                      {isUnlocked ? (
                        <span className="text-emerald-400 font-bold">
                          {isEquipped ? 'Equipped' : 'Unlocked'}
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-amber-400 font-bold">
                          <Lock className="w-3 h-3" /> {aura.requiredStars} Stars
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
