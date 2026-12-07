/**
 * Blob Evolution - Main Application Entry
 * Full-screen Three.js WebGL game viewport with seamless Poki-style UI,
 * persistent local storage progression, world navigation, boss arenas, workshop editor,
 * endless runner gauntlet, daily challenges, codex, trophies, and cosmetics wardrobe.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GameEngine } from './core/GameEngine';
import { WORLDS } from './data/levels';
import { BossDef } from './data/bosses';
import { WorldDef, LevelDef, GameView, ActiveAbilityId, LevelProgress, PlayerStats, CombinationId, WeatherInfo } from './types/game';
import { HUD } from './ui/HUD';
import { MainMenu } from './ui/MainMenu';
import { LevelSelectModal } from './ui/LevelSelectModal';
import { EvolutionCodex } from './ui/EvolutionCodex';
import { SandboxMode } from './ui/SandboxMode';
import { LevelCompleteModal } from './ui/LevelCompleteModal';
import { PauseModal } from './ui/PauseModal';
import { BossBattleModal } from './ui/BossBattleModal';
import { AchievementsModal } from './ui/AchievementsModal';
import { SkinsWardrobe } from './ui/SkinsWardrobe';
import { DailyChallengeModal } from './ui/DailyChallengeModal';
import { LevelEditorUI } from './ui/LevelEditorUI';
import { EndlessRunnerUI } from './ui/EndlessRunnerUI';
import { soundManager } from './audio/soundManager';
import { advancedMusicSynth } from './audio/advancedMusicSynth';
import { achievementManager } from './gameplay/AchievementManager';

const STORAGE_KEY = 'blob_evolution_save_v1';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  // View state
  const [currentView, setCurrentView] = useState<GameView | 'editor' | 'endless'>('menu');
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [showCodex, setShowCodex] = useState<boolean>(false);
  const [showLevelSelect, setShowLevelSelect] = useState<boolean>(false);
  const [showBossModal, setShowBossModal] = useState<boolean>(false);
  const [showAchievements, setShowAchievements] = useState<boolean>(false);
  const [showWardrobe, setShowWardrobe] = useState<boolean>(false);
  const [showDaily, setShowDaily] = useState<boolean>(false);

  // Active level state
  const [activeWorld, setActiveWorld] = useState<WorldDef>(WORLDS[0]);
  const [activeLevel, setActiveLevel] = useState<LevelDef>(WORLDS[0].levels[0]);
  const [activeAbility, setActiveAbility] = useState<ActiveAbilityId>('normal');
  const [unlockedAbilities, setUnlockedAbilities] = useState<ActiveAbilityId[]>(['normal']);
  const [collectedStarsCount, setCollectedStarsCount] = useState<number>(0);
  const [absorptionTarget, setAbsorptionTarget] = useState<{ id: string; type: string; name: string } | null>(null);
  const [levelTimer, setLevelTimer] = useState<number>(0);
  const [currentWeather, setCurrentWeather] = useState<WeatherInfo | undefined>(undefined);

  // Endless Runner state
  const [endlessDistance, setEndlessDistance] = useState<number>(0);
  const [endlessScore, setEndlessScore] = useState<number>(0);
  const [endlessHighScore, setEndlessHighScore] = useState<number>(0);
  const [isEndlessGameOver, setIsEndlessGameOver] = useState<boolean>(false);

  // Level Editor state
  const [editorTool, setEditorTool] = useState<any>('platform_grass');

  // Victory modal state
  const [levelCompleteStats, setLevelCompleteStats] = useState<{
    timeTaken: number;
    starsEarned: number;
    collectedCount: number;
  } | null>(null);

  // Audio settings
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(true);

  // Persistent progress
  const [levelProgress, setLevelProgress] = useState<Record<string, LevelProgress>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.levels || {};
      }
    } catch {
      // Fallback
    }
    return {
      w1_l1: { unlocked: true, completed: false, starsEarned: 0, bestTime: null, collectedStarIds: [] },
    };
  });

  // Player overall stats
  const [stats, setStats] = useState<PlayerStats>(() => {
    let stars = 0;
    let completed = 0;
    Object.values(levelProgress).forEach((lvl) => {
      stars += lvl.starsEarned;
      if (lvl.completed) completed++;
    });
    return {
      totalAbsorptions: 0,
      totalEvolutions: 0,
      totalCombinations: 0,
      starsCollected: stars,
      levelsCompleted: completed,
    };
  });

  // Save to localStorage
  const saveProgress = useCallback((newLevels: Record<string, LevelProgress>) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ levels: newLevels }));
    } catch {
      // Ignore
    }
  }, []);

  // Initialize GameEngine once
  useEffect(() => {
    if (!canvasMountRef.current) return;

    const engine = new GameEngine(canvasMountRef.current, {
      onLevelComplete: (statsData) => {
        setLevelCompleteStats(statsData);

        // Record achievement progress
        achievementManager.recordProgress('first_absorb');
        achievementManager.recordProgress('stars_10', statsData.starsEarned);
        achievementManager.recordProgress('stars_50', statsData.starsEarned);
        achievementManager.recordProgress('stars_100', statsData.starsEarned);

        if (statsData.timeTaken <= activeLevel.timePar) {
          achievementManager.recordProgress('par_beat_5');
          achievementManager.recordProgress('par_beat_20');
        }

        // Update progress in state & storage
        setLevelProgress((prev) => {
          const current = prev[activeLevel.id] || {
            unlocked: true,
            completed: false,
            starsEarned: 0,
            bestTime: null,
            collectedStarIds: [],
          };

          const updatedCurrent: LevelProgress = {
            ...current,
            completed: true,
            starsEarned: Math.max(current.starsEarned, statsData.starsEarned),
            bestTime: current.bestTime !== null ? Math.min(current.bestTime, statsData.timeTaken) : statsData.timeTaken,
          };

          // Find and unlock next level in sequence
          const updated = { ...prev, [activeLevel.id]: updatedCurrent };
          const currentIndex = activeWorld.levels.findIndex((l) => l.id === activeLevel.id);
          if (currentIndex !== -1 && currentIndex < activeWorld.levels.length - 1) {
            const nextLvl = activeWorld.levels[currentIndex + 1];
            if (!updated[nextLvl.id]) {
              updated[nextLvl.id] = { unlocked: true, completed: false, starsEarned: 0, bestTime: null, collectedStarIds: [] };
            } else {
              updated[nextLvl.id].unlocked = true;
            }
          } else if (activeWorld.id < WORLDS.length) {
            const nextWorld = WORLDS[activeWorld.id];
            if (nextWorld && nextWorld.levels[0]) {
              const firstId = nextWorld.levels[0].id;
              if (!updated[firstId]) {
                updated[firstId] = { unlocked: true, completed: false, starsEarned: 0, bestTime: null, collectedStarIds: [] };
              } else {
                updated[firstId].unlocked = true;
              }
            }
          }

          saveProgress(updated);
          return updated;
        });

        // Update total stats
        setStats((prev) => ({
          ...prev,
          levelsCompleted: prev.levelsCompleted + 1,
          starsCollected: prev.starsCollected + statsData.starsEarned,
        }));
      },

      onEvolutionChanged: (abilityId) => {
        setActiveAbility(abilityId);
        setUnlockedAbilities((prev) => (prev.includes(abilityId) ? prev : [...prev, abilityId]));
        achievementManager.recordProgress('all_eight_evolutions');
      },

      onCombinationDiscovered: () => {
        setStats((prev) => ({ ...prev, totalCombinations: prev.totalCombinations + 1 }));
        achievementManager.recordProgress('first_fusion');
        achievementManager.recordProgress('all_six_fusions');
      },

      onStarCollected: (collectedCount) => {
        setCollectedStarsCount(collectedCount);
      },

      onAbsorptionTargetChange: (target) => {
        setAbsorptionTarget(target);
      },

      onPlayerReset: () => {
        setCollectedStarsCount(0);
        setLevelTimer(0);
      },

      onWeatherChanged: (weather) => {
        setCurrentWeather(weather);
      },
    });

    engineRef.current = engine;
    engine.loadLevel(activeWorld, activeLevel);

    // Sync timer & endless ticker
    const timerInterval = setInterval(() => {
      if (engineRef.current && !engineRef.current.isPaused) {
        setLevelTimer(engineRef.current.levelTimer);
        if (engineRef.current.isEndlessMode && engineRef.current.endlessRunner) {
          setEndlessDistance(engineRef.current.endlessRunner.distanceTraveled);
          setEndlessScore(engineRef.current.endlessRunner.score);
        }
      }
    }, 100);

    return () => {
      clearInterval(timerInterval);
      engine.dispose();
    };
  }, []); // Run once on mount

  // Key listener for ESC pause toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        if (showCodex) setShowCodex(false);
        else if (showLevelSelect) setShowLevelSelect(false);
        else if (showBossModal) setShowBossModal(false);
        else if (showAchievements) setShowAchievements(false);
        else if (showWardrobe) setShowWardrobe(false);
        else if (showDaily) setShowDaily(false);
        else if (currentView === 'playing') togglePause();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showCodex, showLevelSelect, showBossModal, showAchievements, showWardrobe, showDaily, currentView, isPaused]);

  // Audio Toggles
  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundManager.setSoundEnabled(next);
  };

  const handleToggleMusic = () => {
    const next = !musicEnabled;
    setMusicEnabled(next);
    soundManager.setMusicEnabled(next);
    advancedMusicSynth.setEnabled(next);
  };

  // Level Navigation
  const startLevel = (world: WorldDef, level: LevelDef) => {
    setActiveWorld(world);
    setActiveLevel(level);
    setCurrentView('playing');
    setIsPaused(false);
    setLevelCompleteStats(null);
    setShowLevelSelect(false);
    setShowCodex(false);
    setShowBossModal(false);
    setShowDaily(false);
    setCollectedStarsCount(0);

    if (engineRef.current) {
      engineRef.current.isPaused = false;
      engineRef.current.loadLevel(world, level);
      setActiveAbility('normal');
      setUnlockedAbilities(['normal']);
    }
  };

  const handleNextLevel = () => {
    const currentIndex = activeWorld.levels.findIndex((l) => l.id === activeLevel.id);
    if (currentIndex !== -1 && currentIndex < activeWorld.levels.length - 1) {
      startLevel(activeWorld, activeWorld.levels[currentIndex + 1]);
    } else if (activeWorld.id < WORLDS.length) {
      const nextWorld = WORLDS[activeWorld.id];
      if (nextWorld && nextWorld.levels[0]) {
        startLevel(nextWorld, nextWorld.levels[0]);
      }
    }
  };

  const handleRestartLevel = () => {
    setLevelCompleteStats(null);
    setIsPaused(false);
    if (engineRef.current) {
      engineRef.current.isPaused = false;
      engineRef.current.restartLevel();
      setActiveAbility('normal');
    }
  };

  const togglePause = () => {
    const next = !isPaused;
    setIsPaused(next);
    if (engineRef.current) {
      engineRef.current.isPaused = next;
    }
  };

  const handleStartBoss = (bossDef: BossDef) => {
    setShowBossModal(false);
    setCurrentView('playing');
    setIsPaused(false);
    if (engineRef.current) {
      engineRef.current.loadBossArena(bossDef);
    }
  };

  const handleStartEndless = () => {
    setCurrentView('endless');
    setIsPaused(false);
    setIsEndlessGameOver(false);
    if (engineRef.current) {
      engineRef.current.startEndlessMode();
    }
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 font-sans">
      {/* 3D WebGL Canvas Container */}
      <div ref={canvasMountRef} className="absolute inset-0 w-full h-full" />

      {/* --- HUD OVERLAY (When playing campaign) --- */}
      {currentView === 'playing' && !isPaused && (
        <HUD
          world={activeWorld}
          level={activeLevel}
          activeAbility={activeAbility}
          unlockedAbilities={unlockedAbilities}
          collectedStars={collectedStarsCount}
          totalStars={activeLevel.stars.length}
          levelTimer={levelTimer}
          currentWeather={currentWeather}
          absorptionTarget={absorptionTarget}
          onAbsorbClick={() => engineRef.current?.tryAbsorbNearby()}
          onCycleAbility={() => engineRef.current?.cycleAbility()}
          onSelectAbility={(id) => engineRef.current?.setAbility(id)}
          onRestart={handleRestartLevel}
          onPause={togglePause}
          onOpenCodex={() => setShowCodex(true)}
          onVirtualJoystickMove={(dir) => {
            if (engineRef.current) engineRef.current.virtualJoystick = dir;
          }}
          onVirtualJumpStart={() => {
            if (engineRef.current) {
              engineRef.current.virtualJump = true;
              engineRef.current.requestJump();
              soundManager.playJump(activeAbility);
            }
          }}
          onVirtualJumpEnd={() => {
            if (engineRef.current) engineRef.current.virtualJump = false;
          }}
        />
      )}

      {/* --- LEVEL EDITOR WORKSHOP OVERLAY --- */}
      {currentView === 'editor' && (
        <LevelEditorUI
          activeTool={editorTool}
          onSelectTool={(tool) => setEditorTool(tool)}
          onPlaytest={() => {
            setCurrentView('playing');
            if (engineRef.current?.levelEditor) {
              engineRef.current.loadLevel(activeWorld, engineRef.current.levelEditor.currentLevel);
            }
          }}
          onClear={() => engineRef.current?.levelEditor?.clearAll()}
          onExport={() => {
            const json = engineRef.current?.levelEditor?.exportLevelJSON();
            if (json) {
              navigator.clipboard?.writeText(json);
              alert('Custom Level Code copied to clipboard!');
            }
          }}
          onImport={() => {
            const code = prompt('Paste Level JSON code:');
            if (code && engineRef.current?.levelEditor) {
              engineRef.current.levelEditor.importLevelJSON(code);
            }
          }}
          onExit={() => setCurrentView('menu')}
        />
      )}

      {/* --- ENDLESS RUNNER OVERLAY --- */}
      {currentView === 'endless' && (
        <EndlessRunnerUI
          distance={endlessDistance}
          score={endlessScore}
          comboMultiplier={1.5}
          highScore={endlessHighScore}
          isGameOver={isEndlessGameOver}
          onRestart={handleStartEndless}
          onExit={() => setCurrentView('menu')}
        />
      )}

      {/* --- SANDBOX MODE OVERLAY --- */}
      {currentView === 'sandbox' && (
        <SandboxMode
          activeAbility={activeAbility}
          onSelectAbility={(id) => {
            setActiveAbility(id);
            engineRef.current?.setAbility(id);
          }}
          onRestart={handleRestartLevel}
          onExit={() => setCurrentView('menu')}
        />
      )}

      {/* --- MAIN MENU --- */}
      {currentView === 'menu' && (
        <MainMenu
          onStartGame={() => startLevel(activeWorld, activeLevel)}
          onOpenLevelSelect={() => setShowLevelSelect(true)}
          onOpenCodex={() => setShowCodex(true)}
          onOpenSandbox={() => {
            setCurrentView('sandbox');
            if (engineRef.current) engineRef.current.isPaused = false;
          }}
          onOpenBossBattles={() => setShowBossModal(true)}
          onOpenLevelEditor={() => setCurrentView('editor')}
          onOpenEndless={handleStartEndless}
          onOpenDaily={() => setShowDaily(true)}
          onOpenAchievements={() => setShowAchievements(true)}
          onOpenWardrobe={() => setShowWardrobe(true)}
          stats={stats}
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
        />
      )}

      {/* --- MODAL DIALOGS --- */}
      {showLevelSelect && (
        <LevelSelectModal
          onSelectLevel={startLevel}
          onClose={() => setShowLevelSelect(false)}
          levelProgress={levelProgress}
        />
      )}

      {showBossModal && (
        <BossBattleModal
          onClose={() => setShowBossModal(false)}
          onStartBoss={handleStartBoss}
        />
      )}

      {showAchievements && (
        <AchievementsModal
          onClose={() => setShowAchievements(false)}
        />
      )}

      {showWardrobe && (
        <SkinsWardrobe
          onClose={() => setShowWardrobe(false)}
          starsCollected={stats.starsCollected}
          onEquipChange={() => {}}
        />
      )}

      {showDaily && (
        <DailyChallengeModal
          onClose={() => setShowDaily(false)}
          onStartDaily={startLevel}
        />
      )}

      {showCodex && (
        <EvolutionCodex
          onClose={() => setShowCodex(false)}
          discoveredAbilities={unlockedAbilities}
          onSelectFormForSandbox={(id) => {
            setActiveAbility(id as ActiveAbilityId);
            engineRef.current?.setAbility(id as ActiveAbilityId);
            setShowCodex(false);
          }}
        />
      )}

      {/* --- LEVEL COMPLETE MODAL --- */}
      {levelCompleteStats && (
        <LevelCompleteModal
          world={activeWorld}
          level={activeLevel}
          timeTaken={levelCompleteStats.timeTaken}
          starsEarned={levelCompleteStats.starsEarned}
          collectedCount={levelCompleteStats.collectedCount}
          totalStars={activeLevel.stars.length}
          onNextLevel={handleNextLevel}
          onReplay={handleRestartLevel}
          onWorldSelect={() => {
            setLevelCompleteStats(null);
            setShowLevelSelect(true);
          }}
          hasNextLevel={
            activeWorld.levels.findIndex((l) => l.id === activeLevel.id) < activeWorld.levels.length - 1 ||
            activeWorld.id < WORLDS.length
          }
        />
      )}

      {/* --- PAUSE MODAL --- */}
      {isPaused && (
        <PauseModal
          onResume={togglePause}
          onRestart={handleRestartLevel}
          onExitToMenu={() => {
            setIsPaused(false);
            setCurrentView('menu');
          }}
          soundEnabled={soundEnabled}
          musicEnabled={musicEnabled}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
        />
      )}
    </div>
  );
}
