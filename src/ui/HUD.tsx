/**
 * Blob Evolution - Live In-Game Telemetry HUD & Mobile Touch Controls
 */

import React, { useRef, useState } from 'react';
import {
  Pause,
  RotateCcw,
  Star,
  Clock,
  Wind,
  Sun,
  Snowflake,
  CloudFog,
  Flame,
  Zap,
  Sparkles,
  Repeat,
  ArrowUp,
} from 'lucide-react';
import { LevelDef, WeatherInfo } from '../types/game';
import { HudSnapshot } from '../core/GameEngine';
import { getAbilityMeta } from '../data/evolutions';
import { DailyMutator } from '../gameplay/DailyChallengeManager';

interface HUDProps {
  level: LevelDef;
  hud: HudSnapshot;
  dailyMutator: DailyMutator | null;
  discoveryBanner: { name: string; tier: string; color: string } | null;
  onPause: () => void;
  onRestart: () => void;
  onTouchMove: (x: number, z: number) => void;
  onTouchJump: (held: boolean) => void;
  onTouchAbsorb: () => void;
  onTouchSwitch: () => void;
}

const WeatherIcon: React.FC<{ weather: WeatherInfo }> = ({ weather }) => {
  switch (weather.type) {
    case 'snow_flurry':
      return <Snowflake className="h-4 w-4 text-cyan-300" />;
    case 'wind_gust':
      return <Wind className="h-4 w-4 text-sky-300" />;
    case 'heavy_fog':
      return <CloudFog className="h-4 w-4 text-slate-300" />;
    case 'thermal_updraft':
      return <Flame className="h-4 w-4 text-orange-400" />;
    default:
      return <Sun className="h-4 w-4 text-amber-300" />;
  }
};

export const HUD: React.FC<HUDProps> = ({
  level,
  hud,
  dailyMutator,
  discoveryBanner,
  onPause,
  onRestart,
  onTouchMove,
  onTouchJump,
  onTouchAbsorb,
  onTouchSwitch,
}) => {
  const meta = getAbilityMeta(hud.activeAbility);
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [showMobileControls, setShowMobileControls] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(pointer: coarse)').matches : false
  );

  const handleStickPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!padRef.current) return;
    const rect = padRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnobOffset({ x: dx, y: dy });
    onTouchMove(dx / maxR, dy / maxR);
  };

  const resetStick = () => {
    setKnobOffset({ x: 0, y: 0 });
    onTouchMove(0, 0);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Left: Level Info & Current Form */}
        <div className="pointer-events-auto flex flex-col gap-2">
          <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/92 px-4 py-2.5 shadow-lg">
            <div
              className="h-3.5 w-3.5 rounded-full shrink-0 border border-white/25"
              style={{ backgroundColor: meta.color }}
            />
            <div>
              <div className="text-xs font-medium text-slate-400">
                W{level.worldId} · Stage {level.levelNumber} · {level.title}
              </div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>{meta.name}</span>
                {hud.unlockedAbilities.length > 1 && (
                  <span className="text-xs font-medium text-sky-400">
                    [Q] Switch ({hud.unlockedAbilities.length})
                  </span>
                )}
              </div>
            </div>
          </div>

          {dailyMutator && (
            <div className="inline-flex items-center gap-2 self-start rounded-lg border border-amber-500/40 bg-slate-950/92 px-3 py-1 text-xs font-semibold text-amber-300">
              <Zap className="h-3.5 w-3.5" />
              <span>Daily Mutator: {dailyMutator.name}</span>
            </div>
          )}
        </div>

        {/* Center: Weather Telemetry & Discovery Toast */}
        <div className="flex flex-col items-center gap-2">
          <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-950/92 px-3.5 py-2 text-xs text-slate-200 shadow-lg">
            <WeatherIcon weather={hud.weather} />
            <span className="font-semibold">{hud.weather.name}</span>
            {(hud.weather.wind.x !== 0 || hud.weather.wind.y !== 0) && (
              <>
                <span className="text-slate-600">·</span>
                <span className="text-sky-300 tabular-nums">
                  Wind {hud.weather.wind.x !== 0 ? `${hud.weather.wind.x > 0 ? '+' : ''}${hud.weather.wind.x.toFixed(1)}X` : `${hud.weather.wind.y > 0 ? '+' : ''}${hud.weather.wind.y.toFixed(1)}Y`}
                </span>
              </>
            )}
            {hud.weather.gameplayHint && (
              <>
                <span className="text-slate-600 hidden sm:inline">·</span>
                <span className="text-slate-400 hidden sm:inline">{hud.weather.gameplayHint}</span>
              </>
            )}
          </div>

          {discoveryBanner && (
            <div
              className="rounded-xl border border-white/20 bg-slate-950/95 px-5 py-2.5 text-center shadow-xl"
              style={{ borderColor: discoveryBanner.color }}
            >
              <div className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                {discoveryBanner.tier === 'trifusion'
                  ? 'Secret Tri-Fusion Synthesized'
                  : discoveryBanner.tier === 'legendary'
                  ? 'Mythic Legendary Evolution'
                  : discoveryBanner.tier === 'fusion'
                  ? 'Dual Combination Unlocked'
                  : 'Element Assimilated'}
              </div>
              <div className="text-base font-black text-white">{discoveryBanner.name}</div>
            </div>
          )}
        </div>

        {/* Right: Stars, Par Timer, Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/92 px-3.5 py-2 text-sm shadow-lg">
            <div className="flex items-center gap-1.5 font-bold text-amber-400 tabular-nums">
              <Star className="h-4 w-4 fill-amber-400" />
              <span>
                {hud.starsCollected}/{hud.totalStars}
              </span>
            </div>
            <span className="text-slate-700">|</span>
            <div
              className={`flex items-center gap-1.5 font-semibold tabular-nums ${
                hud.elapsedTime <= level.timePar ? 'text-emerald-400' : 'text-slate-300'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{hud.elapsedTime.toFixed(1)}s</span>
              <span className="text-xs text-slate-500">/{level.timePar}s</span>
            </div>
          </div>

          <button
            onClick={() => setShowMobileControls((v) => !v)}
            title="Toggle Touch Controls"
            className="rounded-xl border border-slate-800 bg-slate-950/92 px-2.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
          >
            {showMobileControls ? 'Touch On' : 'Touch'}
          </button>

          <button
            onClick={onRestart}
            title="Restart Stage (R)"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-950/92 text-slate-200 hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            onClick={onPause}
            title="Pause (ESC)"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-800 bg-slate-950/92 text-slate-200 hover:bg-slate-800"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Bottom: Context Prompt, Level Hint & Optional Mobile Virtual Controls */}
      <div className="flex flex-col items-center gap-3">
        {hud.nearAbsorbableName && (
          <button
            onClick={onTouchAbsorb}
            className="pointer-events-auto flex items-center gap-2 rounded-xl border border-sky-400 bg-slate-950/95 px-4 py-2 text-sm font-bold text-white shadow-xl"
          >
            <Sparkles className="h-4 w-4 text-sky-400" />
            <span>Press E to Absorb {hud.nearAbsorbableName}</span>
          </button>
        )}

        {hud.isSquishySurface && (
          <div className="rounded-lg border border-fuchsia-500/40 bg-slate-950/90 px-3 py-1 text-xs font-semibold text-fuchsia-300">
            Squishy Cushion · Hold Space to Super-Bounce
          </div>
        )}

        <div className="max-w-xl rounded-xl border border-slate-800 bg-slate-950/90 px-4 py-2 text-center text-xs text-slate-300 shadow-lg">
          {level.hint}
        </div>

        {showMobileControls && (
          <div className="pointer-events-auto flex w-full items-end justify-between px-2 pb-1">
            {/* Virtual Joystick */}
            <div
              ref={padRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                handleStickPointer(e);
              }}
              onPointerMove={(e) => {
                if (e.buttons > 0) handleStickPointer(e);
              }}
              onPointerUp={resetStick}
              onPointerCancel={resetStick}
              className="relative flex h-28 w-28 touch-none items-center justify-center rounded-full border-2 border-slate-700 bg-slate-900/90"
            >
              <div
                className="h-11 w-11 rounded-full bg-sky-400 shadow-lg"
                style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={onTouchSwitch}
                className="flex h-14 w-14 flex-col items-center justify-center rounded-full border border-slate-700 bg-slate-900/95 text-xs font-bold text-slate-200 active:scale-95"
              >
                <Repeat className="h-4 w-4 mb-0.5 text-sky-400" />
                <span>Q</span>
              </button>

              <button
                onClick={onTouchAbsorb}
                className="flex h-14 w-14 flex-col items-center justify-center rounded-full border border-sky-500 bg-slate-900/95 text-xs font-bold text-sky-300 active:scale-95"
              >
                <Sparkles className="h-4 w-4 mb-0.5" />
                <span>E</span>
              </button>

              <button
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.currentTarget.setPointerCapture(e.pointerId);
                  onTouchJump(true);
                }}
                onPointerUp={(e) => {
                  onTouchJump(false);
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                    e.currentTarget.releasePointerCapture(e.pointerId);
                  }
                }}
                onPointerCancel={() => onTouchJump(false)}
                onLostPointerCapture={() => onTouchJump(false)}
                className="flex h-20 w-20 touch-none select-none flex-col items-center justify-center rounded-full border-2 border-emerald-400 bg-emerald-600 text-sm font-black text-white shadow-xl active:scale-95"
              >
                <ArrowUp className="h-6 w-6" />
                <span>JUMP</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
