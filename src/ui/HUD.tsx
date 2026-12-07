/**
 * Blob Evolution - In-Game Arcade HUD
 * Clean top and bottom glassmorphic dock with active evolution indicator,
 * star count, level timer, ability switch carousel, absorption prompt, and mobile touch controls.
 */

import React, { useRef, useState, useEffect } from 'react';
import {
  Star,
  Clock,
  RotateCcw,
  Pause,
  ArrowUp,
  Sparkles,
  Layers,
  Zap,
  Volume2,
  VolumeX,
  Wind,
  CloudFog,
  Snowflake,
  Sun,
  Flame,
} from 'lucide-react';
import { ActiveAbilityId, LevelDef, WorldDef, WeatherInfo } from '../types/game';
import { EVOLUTIONS, COMBINATIONS } from '../data/evolutions';
import { soundManager } from '../audio/soundManager';

interface HUDProps {
  world: WorldDef;
  level: LevelDef;
  activeAbility: ActiveAbilityId;
  unlockedAbilities: ActiveAbilityId[];
  collectedStars: number;
  totalStars: number;
  levelTimer: number;
  currentWeather?: WeatherInfo;
  absorptionTarget: { id: string; type: string; name: string } | null;
  onAbsorbClick: () => void;
  onCycleAbility: () => void;
  onSelectAbility: (id: ActiveAbilityId) => void;
  onRestart: () => void;
  onPause: () => void;
  onOpenCodex: () => void;
  onVirtualJoystickMove: (dir: { x: number; y: number }) => void;
  onVirtualJumpStart: () => void;
  onVirtualJumpEnd: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  world,
  level,
  activeAbility,
  unlockedAbilities,
  collectedStars,
  totalStars,
  levelTimer,
  currentWeather,
  absorptionTarget,
  onAbsorbClick,
  onCycleAbility,
  onSelectAbility,
  onRestart,
  onPause,
  onOpenCodex,
  onVirtualJoystickMove,
  onVirtualJumpStart,
  onVirtualJumpEnd,
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const joystickBaseRef = useRef<HTMLDivElement>(null);
  const [joystickPos, setJoystickPos] = useState({ x: 0, y: 0 });
  const [isDraggingJoystick, setIsDraggingJoystick] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const getWeatherIcon = (type?: string) => {
    switch (type) {
      case 'wind_gust':
        return <Wind className="w-4 h-4 text-cyan-400 animate-pulse" />;
      case 'snow_flurry':
        return <Snowflake className="w-4 h-4 text-blue-200 animate-spin" style={{ animationDuration: '6s' }} />;
      case 'heavy_fog':
        return <CloudFog className="w-4 h-4 text-slate-300" />;
      case 'thermal_updraft':
        return <Flame className="w-4 h-4 text-orange-400" />;
      case 'storm_flux':
        return <Zap className="w-4 h-4 text-purple-400 animate-bounce" />;
      default:
        return <Sun className="w-4 h-4 text-amber-300" />;
    }
  };

  // Joystick touch handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDraggingJoystick(true);
    updateJoystickPos(e.touches[0]);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingJoystick) return;
    updateJoystickPos(e.touches[0]);
  };

  const handleTouchEnd = () => {
    setIsDraggingJoystick(false);
    setJoystickPos({ x: 0, y: 0 });
    onVirtualJoystickMove({ x: 0, y: 0 });
  };

  const updateJoystickPos = (touch: React.Touch) => {
    if (!joystickBaseRef.current) return;
    const rect = joystickBaseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxRadius = rect.width / 2;

    let dx = touch.clientX - centerX;
    let dy = touch.clientY - centerY;
    const dist = Math.hypot(dx, dy);

    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }

    setJoystickPos({ x: dx, y: dy });
    onVirtualJoystickMove({ x: dx / maxRadius, y: dy / maxRadius });
  };

  const activeDef = activeAbility in COMBINATIONS
    ? COMBINATIONS[activeAbility as keyof typeof COMBINATIONS]
    : EVOLUTIONS[activeAbility as keyof typeof EVOLUTIONS];

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-3 md:p-6 select-none z-10">
      {/* --- TOP BAR --- */}
      <div className="flex items-center justify-between w-full">
        {/* World and Level Badge */}
        <div className="flex items-center gap-2 md:gap-3 pointer-events-auto">
          <div
            className="flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-700/60 shadow-lg"
            style={{ borderLeftColor: world.color, borderLeftWidth: '4px' }}
          >
            <div>
              <div className="text-[10px] md:text-xs font-bold uppercase tracking-wider text-slate-400">
                World {world.id} • Level {level.levelNumber}
              </div>
              <div className="text-sm md:text-base font-bold text-white font-display">
                {level.title}
              </div>
            </div>
          </div>

          {/* Dynamic Ambient Weather Badge */}
          {currentWeather && (
            <div
              className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-700/60 shadow-lg"
              title={`${currentWeather.name}: ${currentWeather.description}`}
            >
              {getWeatherIcon(currentWeather.type)}
              <div className="flex flex-col">
                <span className="text-[10px] md:text-xs font-bold text-white uppercase tracking-wider leading-none">
                  {currentWeather.name}
                </span>
                {(Math.abs(currentWeather.wind.x) > 0.5 || currentWeather.wind.y > 0.5) && (
                  <span className="text-[9px] text-cyan-300 font-mono leading-tight">
                    {Math.abs(currentWeather.wind.x) > 0.5
                      ? `Wind ${currentWeather.wind.x > 0 ? 'East →' : 'West ←'}`
                      : 'Updraft ↑'}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Hint Badge on Desktop */}
          <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300">
            <span className="text-amber-400 font-bold">Hint:</span> {level.hint}
          </div>
        </div>

        {/* Top-Right Stats & Controls */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Stars Collected */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-700/60 shadow-lg">
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
            <span className="text-xs md:text-sm font-bold text-white font-display">
              {collectedStars}/{totalStars}
            </span>
          </div>

          {/* Timer */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-700/60 shadow-lg">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span className="text-xs md:text-sm font-bold text-white font-mono">
              {levelTimer.toFixed(1)}s
            </span>
          </div>

          {/* Restart Level [R] */}
          <button
            onClick={onRestart}
            title="Restart Level (R)"
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 transition active:scale-95 shadow-lg"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Pause Menu [ESC] */}
          <button
            onClick={onPause}
            title="Pause Menu (ESC)"
            className="p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/60 transition active:scale-95 shadow-lg"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* --- CENTER ABSORPTION PROMPT --- */}
      {absorptionTarget && (
        <div className="self-center pointer-events-auto animate-bounce mb-8">
          <button
            onClick={onAbsorbClick}
            className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-pink-500 hover:from-amber-400 hover:to-pink-400 text-white font-bold text-sm md:text-base shadow-xl border-2 border-white/40 transition active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-5 h-5 text-yellow-200" />
            <span>
              Absorb <span className="underline decoration-white/60">{absorptionTarget.name}</span>
            </span>
            <span className="hidden sm:inline-block px-2 py-0.5 rounded-md bg-black/30 text-xs font-mono">
              [E]
            </span>
          </button>
        </div>
      )}

      {/* --- BOTTOM DOCK: EVOLUTION & ABILITIES --- */}
      <div className="flex flex-col items-center gap-2 pointer-events-auto">
        {/* Active Evolution Pill */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 shadow-2xl">
          <div
            className="w-3.5 h-3.5 rounded-full shadow-md"
            style={{ backgroundColor: activeDef?.color || '#38bdf8' }}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs md:text-sm font-black tracking-wide text-white font-display">
                {activeDef?.name}
              </span>
              <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300">
                {activeDef?.title || 'Form'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 hidden sm:block max-w-xs truncate">
              {activeDef?.description}
            </div>
          </div>

          {/* Switch Ability Button */}
          {unlockedAbilities.length > 1 && (
            <button
              onClick={onCycleAbility}
              className="flex items-center gap-1.5 ml-2 px-2.5 py-1 rounded-xl bg-indigo-600/80 hover:bg-indigo-500 text-white text-xs font-bold transition active:scale-95"
              title="Cycle Ability (Q)"
            >
              <Layers className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Switch</span>
              <span className="font-mono text-[10px] bg-black/20 px-1 rounded">[Q]</span>
            </button>
          )}

          {/* Codex Button */}
          <button
            onClick={onOpenCodex}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            title="Evolution Codex"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
          </button>
        </div>

        {/* Ability Carousel / Inventory */}
        {unlockedAbilities.length > 1 && (
          <div className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-slate-800 shadow-lg">
            {unlockedAbilities.map((abId) => {
              const def = abId in COMBINATIONS
                ? COMBINATIONS[abId as keyof typeof COMBINATIONS]
                : EVOLUTIONS[abId as keyof typeof EVOLUTIONS];
              const isSelected = abId === activeAbility;

              return (
                <button
                  key={abId}
                  onClick={() => onSelectAbility(abId)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold transition active:scale-95 ${
                    isSelected
                      ? 'bg-slate-800 text-white border border-slate-600 shadow'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: def?.color || '#38bdf8' }}
                  />
                  <span>{def?.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* --- MOBILE TOUCH CONTROLS OVERLAY --- */}
      {isMobile && (
        <div className="fixed inset-x-0 bottom-6 px-6 pointer-events-none flex items-end justify-between z-20">
          {/* Virtual Analog Joystick */}
          <div
            ref={joystickBaseRef}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            className="w-28 h-28 rounded-full bg-slate-900/50 backdrop-blur-md border-2 border-slate-600/50 relative pointer-events-auto touch-none shadow-2xl flex items-center justify-center"
          >
            <div
              className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 shadow-lg border-2 border-white/50"
              style={{
                transform: `translate(${joystickPos.x}px, ${joystickPos.y}px)`,
                transition: isDraggingJoystick ? 'none' : 'transform 0.15s ease-out',
              }}
            />
          </div>

          {/* Action Buttons: Jump & Absorb */}
          <div className="flex items-center gap-3 pointer-events-auto">
            {/* Absorb Button */}
            {absorptionTarget && (
              <button
                onClick={onAbsorbClick}
                className="w-14 h-14 rounded-full bg-gradient-to-r from-amber-500 to-pink-500 text-white font-bold flex flex-col items-center justify-center border-2 border-white/60 shadow-xl active:scale-90 transition"
              >
                <Sparkles className="w-5 h-5 text-yellow-200" />
                <span className="text-[9px] uppercase font-bold">Absorb</span>
              </button>
            )}

            {/* Jump Button */}
            <button
              onTouchStart={(e) => {
                e.preventDefault();
                onVirtualJumpStart();
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                onVirtualJumpEnd();
              }}
              className="w-18 h-18 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-white font-bold flex flex-col items-center justify-center border-2 border-white/60 shadow-2xl active:scale-90 transition"
            >
              <ArrowUp className="w-7 h-7 text-white stroke-[3]" />
              <span className="text-[10px] uppercase font-black tracking-wider">JUMP</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
