/**
 * Blob Evolution - Level Editor UI Overlay
 * Interactive toolbar for placing platforms, absorbable elements, and test-playing custom levels.
 */

import React, { useState } from 'react';
import {
  Play,
  Trash2,
  Download,
  Upload,
  X,
  Layers,
  Sparkles,
  Star,
  MapPin,
  Flame,
  Snowflake,
  Shield,
  Zap,
} from 'lucide-react';
import { EditorTool } from '../core/LevelEditor';
import { LevelDef } from '../types/game';

interface LevelEditorUIProps {
  activeTool: EditorTool;
  onSelectTool: (tool: EditorTool) => void;
  onPlaytest: () => void;
  onClear: () => void;
  onExport: () => void;
  onImport: () => void;
  onExit: () => void;
}

export const LevelEditorUI: React.FC<LevelEditorUIProps> = ({
  activeTool,
  onSelectTool,
  onPlaytest,
  onClear,
  onExport,
  onImport,
  onExit,
}) => {
  const [activeCategory, setActiveCategory] = useState<'surfaces' | 'items' | 'entities'>('surfaces');

  return (
    <div className="absolute inset-0 z-30 pointer-events-none flex flex-col justify-between p-4 select-none">
      {/* Top Header & Actions */}
      <div className="flex items-center justify-between w-full pointer-events-auto">
        <div className="flex items-center gap-3 p-2 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 shadow-xl">
          <div className="px-3 py-1 rounded-xl bg-indigo-600 font-black text-white text-xs font-display">
            WORKSHOP
          </div>
          <span className="text-sm font-bold text-white font-display hidden sm:inline">
            Stage Architect 3D
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 shadow-xl">
          <button
            onClick={onPlaytest}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition active:scale-95 shadow font-display"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>PLAYTEST</span>
          </button>

          <button
            onClick={onExport}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition active:scale-95"
            title="Export Level Code"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={onImport}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition active:scale-95"
            title="Import Level Code"
          >
            <Upload className="w-4 h-4" />
          </button>

          <button
            onClick={onClear}
            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-900/80 text-rose-400 hover:text-white transition active:scale-95"
            title="Clear Canvas"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            onClick={onExit}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition active:scale-95"
            title="Exit Workshop"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Tool Palette */}
      <div className="self-center flex flex-col items-center gap-2 pointer-events-auto max-w-2xl w-full">
        {/* Category Tabs */}
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-slate-800">
          <button
            onClick={() => setActiveCategory('surfaces')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeCategory === 'surfaces'
                ? 'bg-slate-800 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Platforms & Hazards
          </button>

          <button
            onClick={() => setActiveCategory('items')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeCategory === 'items'
                ? 'bg-slate-800 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Absorbable Objects
          </button>

          <button
            onClick={() => setActiveCategory('entities')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              activeCategory === 'entities'
                ? 'bg-slate-800 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Goals & Start
          </button>
        </div>

        {/* Tools in Selected Category */}
        <div className="flex items-center justify-center gap-2 p-2 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 shadow-2xl overflow-x-auto w-full">
          {activeCategory === 'surfaces' && (
            <>
              <ToolButton
                label="Grass"
                color="#4ade80"
                active={activeTool === 'platform_grass'}
                onClick={() => onSelectTool('platform_grass')}
              />
              <ToolButton
                label="Stone"
                color="#94a3b8"
                active={activeTool === 'platform_stone'}
                onClick={() => onSelectTool('platform_stone')}
              />
              <ToolButton
                label="Ice (Slide)"
                color="#38bdf8"
                active={activeTool === 'platform_ice'}
                onClick={() => onSelectTool('platform_ice')}
              />
              <ToolButton
                label="Metal"
                color="#64748b"
                active={activeTool === 'platform_metal'}
                onClick={() => onSelectTool('platform_metal')}
              />
              <ToolButton
                label="Rubber (Bounce)"
                color="#a3e635"
                active={activeTool === 'platform_rubber'}
                onClick={() => onSelectTool('platform_rubber')}
              />
              <ToolButton
                label="Lava (Hazard)"
                color="#ef4444"
                active={activeTool === 'platform_lava'}
                onClick={() => onSelectTool('platform_lava')}
              />
            </>
          )}

          {activeCategory === 'items' && (
            <>
              <ToolButton
                label="Spring"
                color="#f59e0b"
                active={activeTool === 'absorbable_spring'}
                onClick={() => onSelectTool('absorbable_spring')}
              />
              <ToolButton
                label="Metal Anvil"
                color="#94a3b8"
                active={activeTool === 'absorbable_metal'}
                onClick={() => onSelectTool('absorbable_metal')}
              />
              <ToolButton
                label="Ice Crystal"
                color="#67e8f9"
                active={activeTool === 'absorbable_ice'}
                onClick={() => onSelectTool('absorbable_ice')}
              />
              <ToolButton
                label="Rubber Ball"
                color="#a3e635"
                active={activeTool === 'absorbable_rubber'}
                onClick={() => onSelectTool('absorbable_rubber')}
              />
              <ToolButton
                label="Battery"
                color="#eab308"
                active={activeTool === 'absorbable_electric'}
                onClick={() => onSelectTool('absorbable_electric')}
              />
              <ToolButton
                label="Torch"
                color="#f97316"
                active={activeTool === 'absorbable_fire'}
                onClick={() => onSelectTool('absorbable_fire')}
              />
              <ToolButton
                label="Feather"
                color="#c084fc"
                active={activeTool === 'absorbable_feather'}
                onClick={() => onSelectTool('absorbable_feather')}
              />
              <ToolButton
                label="Magnet"
                color="#6366f1"
                active={activeTool === 'absorbable_magnetic'}
                onClick={() => onSelectTool('absorbable_magnetic')}
              />
            </>
          )}

          {activeCategory === 'entities' && (
            <>
              <ToolButton
                label="Player Start"
                color="#38bdf8"
                active={activeTool === 'player_start'}
                onClick={() => onSelectTool('player_start')}
              />
              <ToolButton
                label="Exit Portal"
                color="#ec4899"
                active={activeTool === 'portal'}
                onClick={() => onSelectTool('portal')}
              />
              <ToolButton
                label="Star Fragment"
                color="#facc15"
                active={activeTool === 'star'}
                onClick={() => onSelectTool('star')}
              />
              <ToolButton
                label="Eraser"
                color="#f43f5e"
                active={activeTool === 'delete'}
                onClick={() => onSelectTool('delete')}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

function ToolButton({
  label,
  color,
  active,
  onClick,
}: {
  label: string;
  color: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition active:scale-95 ${
        active
          ? 'bg-slate-800 text-white shadow-md border-2'
          : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300'
      }`}
      style={{ borderColor: active ? color : 'transparent' }}
    >
      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
      <span>{label}</span>
    </button>
  );
}
