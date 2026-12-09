/**
 * Blob Evolution - Interactive 3D Level Workshop UI Sidebar
 * Includes elevation slider, Undo/Redo, local custom slots, in-app JSON import/export modal (no window.alert/prompt), and Playtest.
 */

import React, { useState } from 'react';
import {
  Play,
  Undo2,
  Redo2,
  Save,
  FolderOpen,
  FileJson,
  Trash2,
  Home,
  X,
  Copy,
  Check,
} from 'lucide-react';
import { LevelDef, CustomLevelSlot } from '../types/game';
import { LevelEditor, EditorTool } from '../core/LevelEditor';
import { soundManager } from '../audio/soundManager';

interface LevelEditorUIProps {
  editor: LevelEditor;
  onPlaytest: (level: LevelDef) => void;
  onExitMenu: () => void;
}

const TOOL_GROUPS: {
  groupName: string;
  tools: { id: EditorTool; label: string; color: string }[];
}[] = [
  {
    groupName: 'Surfaces',
    tools: [
      { id: 'platform_grass', label: 'Grass', color: '#22c55e' },
      { id: 'platform_stone', label: 'Stone', color: '#94a3b8' },
      { id: 'platform_ice', label: 'Ice', color: '#22d3ee' },
      { id: 'platform_metal', label: 'Metal', color: '#64748b' },
      { id: 'platform_rubber', label: 'Rubber', color: '#ec4899' },
      { id: 'platform_squishy', label: 'Squishy', color: '#e879f9' },
      { id: 'platform_lava', label: 'Lava', color: '#f97316' },
      { id: 'platform_water', label: 'Water', color: '#0284c7' },
      { id: 'platform_conveyor', label: 'Conveyor', color: '#eab308' },
    ],
  },
  {
    groupName: 'Absorbables',
    tools: [
      { id: 'absorbable_spring', label: 'Spring', color: '#f59e0b' },
      { id: 'absorbable_metal', label: 'Metal', color: '#cbd5e1' },
      { id: 'absorbable_ice', label: 'Ice', color: '#22d3ee' },
      { id: 'absorbable_rubber', label: 'Rubber', color: '#ec4899' },
      { id: 'absorbable_electric', label: 'Electric', color: '#eab308' },
      { id: 'absorbable_fire', label: 'Fire', color: '#f97316' },
      { id: 'absorbable_feather', label: 'Feather', color: '#c084fc' },
      { id: 'absorbable_magnetic', label: 'Magnet', color: '#6366f1' },
    ],
  },
  {
    groupName: 'Obstacles & Actors',
    tools: [
      { id: 'destructible_wood', label: 'Wood Wall', color: '#b45309' },
      { id: 'destructible_cracked_stone', label: 'Cracked Stone', color: '#78716c' },
      { id: 'destructible_ice', label: 'Ice Block', color: '#67e8f9' },
      { id: 'spring_pad', label: 'Spring Pad', color: '#f59e0b' },
      { id: 'wind_vent', label: 'Wind Vent', color: '#bae6fd' },
      { id: 'pressure_plate', label: 'Plate', color: '#f43f5e' },
      { id: 'electric_switch', label: 'Elec Switch', color: '#facc15' },
      { id: 'heat_switch', label: 'Heat Switch', color: '#fb923c' },
      { id: 'enemy_slime', label: 'Slime Foe', color: '#e11d48' },
      { id: 'star', label: 'Star Orb', color: '#fde047' },
      { id: 'player_start', label: 'Spawn', color: '#38bdf8' },
      { id: 'portal', label: 'Exit Portal', color: '#06b6d4' },
      { id: 'delete', label: 'Erase', color: '#ef4444' },
    ],
  },
];

export const LevelEditorUI: React.FC<LevelEditorUIProps> = ({
  editor,
  onPlaytest,
  onExitMenu,
}) => {
  const [selectedTool, setSelectedTool] = useState<EditorTool>(editor.currentTool);
  const [elevation, setElevation] = useState<number>(editor.currentElevation);
  const [levelTitle, setLevelTitle] = useState<string>(editor.getLevelTitle());
  const [, setHistoryVersion] = useState(0);

  const [slotsDrawerOpen, setSlotsDrawerOpen] = useState(false);
  const [savedSlots, setSavedSlots] = useState<CustomLevelSlot[]>(() => editor.loadCustomSlots());

  const [jsonModalMode, setJsonModalMode] = useState<'closed' | 'view'>('closed');
  const [jsonBuffer, setJsonBuffer] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const selectTool = (tool: EditorTool) => {
    soundManager.playClick();
    setSelectedTool(tool);
    editor.setTool(tool);
  };

  const handleElevation = (val: number) => {
    setElevation(val);
    editor.setElevation(val);
  };

  const handleSaveSlot = () => {
    soundManager.playActivate();
    const updated = editor.saveToLocalSlot(levelTitle);
    setSavedSlots(updated);
  };

  const openJsonModal = () => {
    setJsonError(null);
    setCopiedNotice(false);
    setJsonBuffer(editor.exportJSON());
    setJsonModalMode('view');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonBuffer);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 1800);
    } catch {
      setJsonError('Clipboard copy unavailable; highlight and copy manually.');
    }
  };

  const handleImportJson = () => {
    const ok = editor.importJSON(jsonBuffer);
    if (ok) {
      setLevelTitle(editor.getLevelTitle());
      setJsonModalMode('closed');
      setJsonError(null);
      soundManager.playActivate();
    } else {
      setJsonError('Invalid level JSON structure.');
    }
  };

  return (
    <>
      {/* Left Tool Sidebar */}
      <div className="fixed top-4 bottom-4 left-4 z-30 flex w-72 flex-col rounded-2xl border border-slate-800 bg-slate-950/95 p-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-violet-400">Workshop 3D</div>
            <div className="text-[11px] text-slate-400">Left Click Place · Right Drag Orbit</div>
          </div>
          <button
            onClick={() => {
              soundManager.playClick();
              onExitMenu();
            }}
            title="Exit Workshop"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
          >
            <Home className="h-4 w-4" />
          </button>
        </div>

        {/* Name & Elevation */}
        <div className="mt-3 space-y-2.5 border-b border-slate-800 pb-3">
          <input
            type="text"
            value={levelTitle}
            onChange={(e) => {
              setLevelTitle(e.target.value);
              editor.setLevelTitle(e.target.value);
            }}
            placeholder="Custom Stage Title"
            className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white outline-none focus:border-sky-500"
          />

          <div>
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span>Elevation Height (Y)</span>
              <span className="font-bold text-sky-400 tabular-nums">{elevation}m</span>
            </div>
            <input
              type="range"
              min={-4}
              max={12}
              step={1}
              value={elevation}
              onChange={(e) => handleElevation(Number(e.target.value))}
              className="mt-1 w-full accent-sky-400"
            />
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            <button
              onClick={() => {
                editor.undo();
                setHistoryVersion((v) => v + 1);
              }}
              disabled={!editor.canUndo()}
              title="Undo"
              className="flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 py-1.5 text-slate-200 disabled:opacity-40 hover:bg-slate-800"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => {
                editor.redo();
                setHistoryVersion((v) => v + 1);
              }}
              disabled={!editor.canRedo()}
              title="Redo"
              className="flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 py-1.5 text-slate-200 disabled:opacity-40 hover:bg-slate-800"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleSaveSlot}
              title="Save Slot"
              className="flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 py-1.5 text-emerald-400 hover:bg-slate-800"
            >
              <Save className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setSlotsDrawerOpen((v) => !v)}
              title="Saved Slots"
              className="flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900 py-1.5 text-amber-400 hover:bg-slate-800"
            >
              <FolderOpen className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Tool Palette */}
        <div className="mt-3 flex-1 overflow-y-auto pr-1 space-y-3">
          {TOOL_GROUPS.map((grp) => (
            <div key={grp.groupName}>
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {grp.groupName}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {grp.tools.map((t) => {
                  const active = selectedTool === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => selectTool(t.id)}
                      className={`flex items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                        active
                          ? 'border-sky-400 bg-slate-800 text-white'
                          : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: t.color }} />
                      <span className="truncate">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Actions */}
        <div className="mt-3 space-y-2 border-t border-slate-800 pt-3">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={openJsonModal}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
            >
              <FileJson className="h-3.5 w-3.5 text-sky-400" />
              <span>JSON I/O</span>
            </button>
            <button
              onClick={() => {
                soundManager.playClick();
                editor.clearAll();
                setHistoryVersion((v) => v + 1);
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 py-2 text-xs font-semibold text-rose-300 hover:bg-slate-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>

          <button
            onClick={() => {
              soundManager.playClick();
              onPlaytest(editor.compileToLevelDef());
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 py-2.5 text-sm font-black text-slate-950 hover:bg-sky-400"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Playtest Realm</span>
          </button>
        </div>
      </div>

      {/* Saved Custom Slots Drawer */}
      {slotsDrawerOpen && (
        <div className="fixed top-4 right-4 z-30 w-72 rounded-2xl border border-slate-800 bg-slate-950/95 p-4 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <span className="text-sm font-bold text-white">Saved Workshop Slots</span>
            <button onClick={() => setSlotsDrawerOpen(false)} className="text-slate-400 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 max-h-80 overflow-y-auto space-y-2">
            {savedSlots.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-500">No saved slots yet.</div>
            ) : (
              savedSlots.map((slot) => (
                <div key={slot.id} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900 p-2.5">
                  <button
                    onClick={() => {
                      editor.loadFromLevelDef(slot.level);
                      setLevelTitle(slot.name);
                      setSlotsDrawerOpen(false);
                      soundManager.playClick();
                    }}
                    className="text-left min-w-0 flex-1"
                  >
                    <div className="truncate text-xs font-bold text-white">{slot.name}</div>
                    <div className="text-[10px] text-slate-400">{slot.updatedAt}</div>
                  </button>
                  <button
                    onClick={() => setSavedSlots(editor.deleteCustomSlot(slot.id))}
                    className="ml-2 text-slate-500 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* In-App JSON Export / Import Modal */}
      {jsonModalMode === 'view' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
          <div className="w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-950 p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="text-base font-black text-white">Level JSON Export & Import</div>
              <button onClick={() => setJsonModalMode('closed')} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <textarea
              value={jsonBuffer}
              onChange={(e) => setJsonBuffer(e.target.value)}
              rows={12}
              className="mt-3 w-full rounded-xl border border-slate-800 bg-slate-900 p-3 font-mono text-xs text-slate-200 outline-none focus:border-sky-500"
            />
            {jsonError && <div className="mt-2 text-xs text-rose-400">{jsonError}</div>}
            <div className="mt-4 flex justify-end gap-2.5">
              <button
                onClick={handleCopyJson}
                className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                {copiedNotice ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                <span>{copiedNotice ? 'Copied' : 'Copy JSON'}</span>
              </button>
              <button
                onClick={handleImportJson}
                className="rounded-xl bg-sky-500 px-5 py-2 text-xs font-black text-slate-950 hover:bg-sky-400"
              >
                Load JSON Into Scene
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
