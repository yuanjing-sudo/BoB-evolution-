/**
 * Blob Evolution - Master Application Shell & State Orchestrator
 */

import React, { useEffect, useRef, useState } from 'react';
import { GameEngine, HudSnapshot } from './core/GameEngine';
import { LevelEditor } from './core/LevelEditor';
import { BossHudStatus } from './core/BossFightController';
import { WORLDS, BONUS_MASTER_TRIALS } from './data/levels';
import { getAbilityMeta } from './data/evolutions';
import { ActiveAbilityId, GameView, LevelDef, WeatherType, WorldDef } from './types/game';
import { saveManager, ExtendedSaveProgress } from './gameplay/SaveManager';
import { achievementManager } from './gameplay/AchievementManager';
import { dailyChallengeManager, DailyMutator } from './gameplay/DailyChallengeManager';
import { soundManager } from './audio/soundManager';
import { advancedMusicSynth } from './audio/advancedMusicSynth';

import { MainMenu } from './ui/MainMenu';
import { HUD } from './ui/HUD';
import { BossHUD } from './ui/BossHUD';
import { AchievementToast } from './ui/AchievementToast';
import { LevelSelectModal } from './ui/LevelSelectModal';
import { LevelCompleteModal } from './ui/LevelCompleteModal';
import { PauseModal } from './ui/PauseModal';
import { EvolutionCodex } from './ui/EvolutionCodex';
import { SandboxMode } from './ui/SandboxMode';
import { BossBattleModal } from './ui/BossBattleModal';
import { EndlessRunnerUI } from './ui/EndlessRunnerUI';
import { LevelEditorUI } from './ui/LevelEditorUI';
import { DailyChallengeModal } from './ui/DailyChallengeModal';
import { SkinsWardrobe } from './ui/SkinsWardrobe';
import { AchievementsModal } from './ui/AchievementsModal';
import { HowToPlayModal } from './ui/HowToPlayModal';

export default function App() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [view, setView] = useState<GameView>('menu');
  const [progress, setProgress] = useState<ExtendedSaveProgress>(() => saveManager.loadProgress());
  const [activeWorld, setActiveWorld] = useState<WorldDef>(WORLDS[0]);
  const [activeLevel, setActiveLevel] = useState<LevelDef>(WORLDS[0].levels[0]);
  const [dailyMutator, setDailyMutator] = useState<DailyMutator | null>(null);
  const [isDailyRun, setIsDailyRun] = useState(false);
  const [isBonusTrial, setIsBonusTrial] = useState(false);
  const [isCustomPlaytest, setIsCustomPlaytest] = useState(false);

  // Refs synced immediately so GameEngine callbacks never hit stale closures
  const activeWorldRef = useRef(activeWorld);
  const activeLevelRef = useRef(activeLevel);
  const viewRef = useRef(view);
  const isDailyRunRef = useRef(isDailyRun);
  const isBonusTrialRef = useRef(isBonusTrial);
  const isCustomPlaytestRef = useRef(isCustomPlaytest);
  const dailyMutatorRef = useRef(dailyMutator);

  activeWorldRef.current = activeWorld;
  activeLevelRef.current = activeLevel;
  viewRef.current = view;
  isDailyRunRef.current = isDailyRun;
  isBonusTrialRef.current = isBonusTrial;
  isCustomPlaytestRef.current = isCustomPlaytest;
  dailyMutatorRef.current = dailyMutator;

  const [hud, setHud] = useState<HudSnapshot>({
    activeAbility: 'normal',
    unlockedAbilities: ['normal'],
    absorbedCount: 0,
    starsCollected: 0,
    totalStars: 3,
    elapsedTime: 0,
    nearAbsorbableName: null,
    nearAbsorbableId: null,
    weather: {
      type: 'clear',
      name: 'Sunny Spring Day',
      description: 'Calm conditions.',
      icon: 'Sun',
      wind: { x: 0, y: 0, z: 0 },
      fogNear: 35,
      fogFar: 95,
      intensity: 0.1,
    },
    isSquishySurface: false,
  });

  const [discoveryBanner, setDiscoveryBanner] = useState<{
    name: string;
    tier: string;
    color: string;
  } | null>(null);
  const discoveryTimerRef = useRef<number | null>(null);

  const [completionInfo, setCompletionInfo] = useState<{ stars: number; timeTaken: number } | null>(null);
  const [bossStatus, setBossStatus] = useState<BossHudStatus | null>(null);
  const [endlessStats, setEndlessStats] = useState({
    distance: 0,
    score: 0,
    combo: 1.0,
    isGameOver: false,
    highScore: 0,
  });
  const [activeEditor, setActiveEditor] = useState<LevelEditor | null>(null);
  const [, setAchievementVersion] = useState(0);

  // Sync audio initial prefs
  useEffect(() => {
    soundManager.setSoundEnabled(progress.soundEnabled);
    soundManager.setMusicEnabled(progress.musicEnabled);
  }, []);

  useEffect(() => {
    const unsub = achievementManager.subscribe(() => setAchievementVersion((v) => v + 1));
    return unsub;
  }, []);

  // Initialize Three.js GameEngine once
  useEffect(() => {
    if (!containerRef.current) return;
    const engine = new GameEngine(containerRef.current);
    engineRef.current = engine;

    // Preview background world on initial mount
    engine.loadLevel(WORLDS[0].levels[0], WORLDS[0], { sandbox: false, ghost: false });
    engine.setPaused(true);
    advancedMusicSynth.playSong('menu');

    engine.onHudUpdate = (snap) => setHud(snap);

    engine.onAbilityChanged = (ability, _unlocked, isNewDiscovery, tier) => {
      const next = saveManager.unlockEvolution(ability);
      setProgress(next);

      if (tier === 'trifusion') achievementManager.recordUniqueTriFusion(ability);
      else if (tier === 'legendary') achievementManager.recordUniqueLegendary(ability);
      else if (tier === 'fusion') achievementManager.recordUniqueFusion(ability);
      else achievementManager.recordUniqueEvolution(ability);

      if (isNewDiscovery) {
        const meta = getAbilityMeta(ability);
        setDiscoveryBanner({ name: meta.name, tier: meta.tier, color: meta.color });
        if (discoveryTimerRef.current) window.clearTimeout(discoveryTimerRef.current);
        discoveryTimerRef.current = window.setTimeout(() => setDiscoveryBanner(null), 2600);
      }
    };

    engine.onDestructibleBroken = () => {
      achievementManager.recordProgress('shatter_walls_10', 1);
      achievementManager.recordProgress('shatter_walls_35', 1);
    };

    engine.onEnemyDefeated = (count) => {
      achievementManager.recordProgress('defeat_enemies_10', count);
    };

    engine.onTenSecondGlide = () => {
      achievementManager.recordProgress('glide_flight_master', 1);
    };

    engine.onLevelComplete = (stars, timeTaken) => {
      const lvl = activeLevelRef.current;

      if (isDailyRunRef.current) {
        dailyChallengeManager.completeDaily(
          timeTaken,
          lvl.title,
          dailyMutatorRef.current?.name || 'Daily Mutator'
        );
        achievementManager.recordProgress('daily_challenger', 1);
      }

      if (!isCustomPlaytestRef.current) {
        const updated = saveManager.completeLevel(lvl.id, stars, timeTaken, isBonusTrialRef.current);
        setProgress(updated);
        achievementManager.recordTotalStars(updated.totalStars);

        if (timeTaken <= lvl.timePar) {
          achievementManager.recordParTimeBeat(lvl.id);
        }
        const clearedCampaign = Object.keys(updated.completedLevels).length;
        if (clearedCampaign >= 32) {
          achievementManager.recordProgress('campaign_64_clear', clearedCampaign);
        }
        const clearedTrials = Object.keys(updated.completedTrials).length;
        if (clearedTrials >= 3) achievementManager.recordProgress('trial_conqueror_3', clearedTrials);
        if (clearedTrials >= 12) achievementManager.recordProgress('trial_conqueror_12', clearedTrials);
      }

      setCompletionInfo({ stars, timeTaken });
      setView('level_complete');
    };

    engine.onPauseRequested = () => {
      const v = viewRef.current;
      if (v === 'playing' || v === 'boss_battle') {
        engine.setPaused(true);
        setView('paused');
      } else if (v === 'paused') {
        engine.setPaused(false);
        setView(engine.bossController ? 'boss_battle' : 'playing');
      }
    };

    engine.onBossStatus = (status) => setBossStatus(status);

    engine.onBossDefeated = (bossId, timeTaken) => {
      const updated = saveManager.recordBossDefeated(bossId);
      setProgress(updated);
      const achMap: Record<string, string> = {
        cryo_goliath: 'boss_cryo_defeat',
        ferro_dreadnought: 'boss_ferro_defeat',
        ignis_rex: 'boss_ignis_defeat',
        aetherion: 'boss_aetherion_defeat',
        void_chronarch: 'boss_chronarch_defeat',
      };
      if (achMap[bossId]) achievementManager.recordProgress(achMap[bossId], 1);
      setCompletionInfo({ stars: 3, timeTaken: timeTaken || 45 });
      setView('level_complete');
    };

    engine.onEndlessUpdate = (distance, score, combo, isGameOver, highScore) => {
      achievementManager.recordEndlessDistance(distance);
      setEndlessStats({ distance, score, combo, isGameOver, highScore });
    };

    return () => {
      if (discoveryTimerRef.current) window.clearTimeout(discoveryTimerRef.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const launchLevel = (
    world: WorldDef,
    level: LevelDef,
    options?: { daily?: DailyMutator | null; trial?: boolean; customPlaytest?: boolean }
  ) => {
    const engine = engineRef.current;
    if (!engine) return;
    setActiveWorld(world);
    setActiveLevel(level);
    setIsDailyRun(Boolean(options?.daily));
    setDailyMutator(options?.daily ?? null);
    setIsBonusTrial(Boolean(options?.trial));
    setIsCustomPlaytest(Boolean(options?.customPlaytest));
    setBossStatus(null);
    setCompletionInfo(null);
    setDiscoveryBanner(null);
    engine.loadLevel(level, world, { sandbox: false, ghost: !options?.customPlaytest, dailyMutator: options?.daily ?? null });
    setView('playing');
  };

  const handleContinueCampaign = () => {
    for (const w of WORLDS) {
      for (const l of w.levels) {
        if (!progress.completedLevels[l.id]) {
          launchLevel(w, l);
          return;
        }
      }
    }
    launchLevel(WORLDS[0], WORLDS[0].levels[0]);
  };

  const handleStartEndless = () => {
    const engine = engineRef.current;
    if (!engine) return;
    setIsDailyRun(false);
    setIsBonusTrial(false);
    setIsCustomPlaytest(false);
    setDailyMutator(null);
    setBossStatus(null);
    setEndlessStats({ distance: 0, score: 0, combo: 1.0, isGameOver: false, highScore: 0 });
    engine.startEndlessMode(WORLDS[0]);
    setView('endless_runner');
  };

  const handleStartSandbox = () => {
    const engine = engineRef.current;
    if (!engine) return;
    setActiveWorld(WORLDS[0]);
    setActiveLevel(WORLDS[0].levels[6]);
    setIsDailyRun(false);
    setIsBonusTrial(false);
    setDailyMutator(null);
    engine.enterSandboxMode(WORLDS[0], WORLDS[0].levels[6]);
    setView('sandbox');
  };

  const handleOpenWorkshop = () => {
    const engine = engineRef.current;
    if (!engine) return;
    const editor = engine.enterEditorMode();
    setActiveEditor(editor);
    setView('level_editor');
  };

  const handleStartBoss = (bossId: string) => {
    const engine = engineRef.current;
    if (!engine) return;
    const bossWorldMap: Record<string, number> = {
      cryo_goliath: 2,
      ferro_dreadnought: 3,
      ignis_rex: 4,
      aetherion: 6,
      void_chronarch: 8,
    };
    const wId = bossWorldMap[bossId] || 1;
    const w = WORLDS.find((x) => x.id === wId) || WORLDS[0];
    setActiveWorld(w);
    setIsDailyRun(false);
    setIsBonusTrial(false);
    setIsCustomPlaytest(false);
    setDailyMutator(null);
    engine.startBossBattle(bossId, w);
    setView('boss_battle');
  };

  const computeHasNextStage = (): boolean => {
    if (isCustomPlaytest || isDailyRun || bossStatus) return false;
    if (isBonusTrial) {
      const idx = BONUS_MASTER_TRIALS.findIndex((t) => t.id === activeLevel.id);
      return idx >= 0 && idx < BONUS_MASTER_TRIALS.length - 1;
    }
    const wIdx = WORLDS.findIndex((w) => w.id === activeWorld.id);
    if (wIdx < 0) return false;
    const lIdx = activeWorld.levels.findIndex((l) => l.id === activeLevel.id);
    return lIdx < activeWorld.levels.length - 1 || wIdx < WORLDS.length - 1;
  };

  const handleNextLevel = () => {
    if (isBonusTrial) {
      const idx = BONUS_MASTER_TRIALS.findIndex((t) => t.id === activeLevel.id);
      const nextTrial = BONUS_MASTER_TRIALS[idx + 1];
      if (nextTrial) {
        const w = WORLDS.find((x) => x.id === nextTrial.worldId) || WORLDS[0];
        launchLevel(w, nextTrial, { trial: true });
        return;
      }
    }
    const wIdx = WORLDS.findIndex((w) => w.id === activeWorld.id);
    const lIdx = activeWorld.levels.findIndex((l) => l.id === activeLevel.id);
    if (lIdx + 1 < activeWorld.levels.length) {
      launchLevel(activeWorld, activeWorld.levels[lIdx + 1]);
    } else if (wIdx + 1 < WORLDS.length) {
      const nextWorld = WORLDS[wIdx + 1];
      launchLevel(nextWorld, nextWorld.levels[0]);
    } else {
      handleExitToMenu();
    }
  };

  const handleExitToMenu = () => {
    const engine = engineRef.current;
    if (engine) {
      engine.exitEditorMode();
      engine.setPaused(true);
      advancedMusicSynth.playSong('menu');
    }
    setActiveEditor(null);
    setBossStatus(null);
    setCompletionInfo(null);
    setDailyMutator(null);
    setView('menu');
  };

  const handleToggleSound = () => {
    const next = !progress.soundEnabled;
    soundManager.setSoundEnabled(next);
    setProgress(saveManager.setSoundEnabled(next));
  };

  const handleToggleMusic = () => {
    const next = !progress.musicEnabled;
    soundManager.setMusicEnabled(next);
    setProgress(saveManager.setMusicEnabled(next));
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      {/* Dedicated Three.js Canvas Mount */}
      <div ref={containerRef} className="absolute inset-0 h-full w-full" />

      {/* Main Title Screen */}
      {view === 'menu' && (
        <MainMenu
          onStartPlay={handleContinueCampaign}
          onNavigate={(v) => setView(v)}
          onStartEndless={handleStartEndless}
          onStartSandbox={handleStartSandbox}
          onOpenWorkshop={handleOpenWorkshop}
          totalStars={progress.totalStars}
          completedCount={Object.keys(progress.completedLevels).length}
          trialCount={Object.keys(progress.completedTrials).length}
          unlockedCount={progress.unlockedEvolutions.length}
          achievementCount={achievementManager.getUnlockedCount()}
          dailyCompleted={dailyChallengeManager.hasCompletedToday()}
          dailyStreak={dailyChallengeManager.getStreak()}
          soundEnabled={progress.soundEnabled}
          musicEnabled={progress.musicEnabled}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
        />
      )}

      {/* Playing or Boss HUD */}
      {(view === 'playing' || view === 'boss_battle') && (
        <HUD
          level={activeLevel}
          hud={hud}
          dailyMutator={dailyMutator}
          discoveryBanner={discoveryBanner}
          onPause={() => {
            engineRef.current?.setPaused(true);
            setView('paused');
          }}
          onRestart={() => engineRef.current?.restartCurrentLevel()}
          onTouchMove={(x, z) => engineRef.current?.setTouchMove(x, z)}
          onTouchJump={(held) => engineRef.current?.setTouchJumpHeld(held)}
          onTouchAbsorb={() => engineRef.current?.triggerTouchAbsorb()}
          onTouchSwitch={() => engineRef.current?.triggerTouchSwitch()}
        />
      )}

      {view === 'boss_battle' && bossStatus && <BossHUD status={bossStatus} />}

      {/* Pause Overlay */}
      {view === 'paused' && (
        <PauseModal
          levelTitle={bossStatus ? bossStatus.name : activeLevel.title}
          soundEnabled={progress.soundEnabled}
          musicEnabled={progress.musicEnabled}
          onResume={() => {
            engineRef.current?.setPaused(false);
            setView(bossStatus ? 'boss_battle' : 'playing');
          }}
          onRestart={() => {
            engineRef.current?.restartCurrentLevel();
            setView(bossStatus ? 'boss_battle' : 'playing');
          }}
          onQuitMenu={handleExitToMenu}
          onToggleSound={handleToggleSound}
          onToggleMusic={handleToggleMusic}
        />
      )}

      {/* Stage Complete Modal */}
      {view === 'level_complete' && completionInfo && (
        <LevelCompleteModal
          level={activeLevel}
          starsEarned={completionInfo.stars}
          timeTaken={completionInfo.timeTaken}
          hasNextLevel={computeHasNextStage()}
          onNextLevel={handleNextLevel}
          onRetry={() => {
            setCompletionInfo(null);
            engineRef.current?.restartCurrentLevel();
            setView(bossStatus ? 'boss_battle' : 'playing');
          }}
          onExitMenu={handleExitToMenu}
        />
      )}

      {/* Sandbox Physics Lab */}
      {view === 'sandbox' && (
        <SandboxMode
          activeAbility={hud.activeAbility}
          onSelectAbility={(id: ActiveAbilityId) => engineRef.current?.grantAbility(id)}
          onSelectWeather={(type: WeatherType) => engineRef.current?.forceWeather(type)}
          onSelectMutator={(mut) => engineRef.current?.setDailyMutator(mut)}
          onResetSandbox={() => engineRef.current?.restartCurrentLevel()}
          onExitMenu={handleExitToMenu}
        />
      )}

      {/* Endless Runner UI */}
      {view === 'endless_runner' && (
        <EndlessRunnerUI
          distance={endlessStats.distance}
          score={endlessStats.score}
          comboMultiplier={endlessStats.combo}
          highScore={endlessStats.highScore}
          isGameOver={endlessStats.isGameOver}
          onRetry={handleStartEndless}
          onExitMenu={handleExitToMenu}
        />
      )}

      {/* Interactive 3D Workshop Editor UI */}
      {view === 'level_editor' && activeEditor && (
        <LevelEditorUI
          editor={activeEditor}
          onPlaytest={(lvl) => {
            achievementManager.recordProgress('custom_level_architect', 1);
            launchLevel(WORLDS[0], lvl, { customPlaytest: true });
          }}
          onExitMenu={handleExitToMenu}
        />
      )}

      {/* Modals */}
      {view === 'level_select' && (
        <LevelSelectModal
          worlds={WORLDS}
          progress={progress}
          onSelectCampaignLevel={(w, l) => launchLevel(w, l)}
          onSelectBonusTrial={(w, t) => launchLevel(w, t, { trial: true })}
          onClose={() => setView('menu')}
        />
      )}

      {view === 'codex' && (
        <EvolutionCodex
          unlockedEvolutions={progress.unlockedEvolutions}
          onClose={() => setView('menu')}
        />
      )}

      {view === 'boss_select' && (
        <BossBattleModal
          defeatedBosses={progress.defeatedBosses}
          onStartBoss={handleStartBoss}
          onClose={() => setView('menu')}
        />
      )}

      {view === 'daily_challenge' && (
        <DailyChallengeModal
          worlds={WORLDS}
          onStartDaily={(w, l, mut) => launchLevel(w, l, { daily: mut })}
          onClose={() => setView('menu')}
        />
      )}

      {view === 'wardrobe' && (
        <SkinsWardrobe
          totalStars={progress.totalStars}
          onCosmeticEquipped={() => {
            engineRef.current?.refreshCosmetics();
            achievementManager.recordProgress('wardrobe_stylist', 1);
          }}
          onClose={() => setView('menu')}
        />
      )}

      {view === 'achievements' && <AchievementsModal onClose={() => setView('menu')} />}

      {view === 'how_to_play' && <HowToPlayModal onClose={() => setView('menu')} />}

      {/* Persistent Achievement Toast */}
      <AchievementToast />
    </div>
  );
}
