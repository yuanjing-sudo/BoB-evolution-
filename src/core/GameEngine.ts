/**
 * Blob Evolution - Master 3D Game Engine Orchestrator
 */

import * as THREE from 'three';
import {
  ActiveAbilityId,
  EvolutionId,
  LevelDef,
  WorldDef,
  WeatherInfo,
  WeatherType,
} from '../types/game';
import { BlobActor } from './BlobActor';
import { PhysicsEngine } from './PhysicsEngine';
import { ObjectFactory } from './ObjectFactory';
import { WorldEnvironment } from './WorldEnvironment';
import { ParticleSystemEngine } from './ParticleSystemEngine';
import { WeatherManager } from './WeatherManager';
import { EnemyManager } from './EnemyManager';
import { BossFightController, BossHudStatus } from './BossFightController';
import { LevelEditor, EditorTool } from './LevelEditor';
import { detectSoftwareWebGL, scheduleNextTick, disposeObject3D } from './RendererHelpers';
import { materialLibrary } from './MaterialLibrary';
import { getAbilityMeta, findCombination } from '../data/evolutions';
import { findLegendaryFromUnlocked, findTriFusionFromUnlocked } from '../data/legendaryEvolutions';
import { BOSSES, buildBossArenaLevel } from '../data/bosses';
import { GhostRecorder } from '../gameplay/GhostRecorder';
import { EndlessRunnerMode, EndlessSegment } from '../gameplay/EndlessRunnerMode';
import { DailyMutator } from '../gameplay/DailyChallengeManager';
import { soundManager } from '../audio/soundManager';
import { advancedMusicSynth } from '../audio/advancedMusicSynth';

export interface HudSnapshot {
  activeAbility: ActiveAbilityId;
  unlockedAbilities: ActiveAbilityId[];
  absorbedCount: number;
  starsCollected: number;
  totalStars: number;
  elapsedTime: number;
  nearAbsorbableName: string | null;
  nearAbsorbableId: string | null;
  weather: WeatherInfo;
  isSquishySurface: boolean;
}

export class GameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;

  private worldEnv: WorldEnvironment;
  private particles: ParticleSystemEngine;
  private weather: WeatherManager;
  private enemyManager: EnemyManager;
  private ghostRecorder: GhostRecorder;
  public physics: PhysicsEngine;
  public blobActor: BlobActor;

  private levelGroup: THREE.Group;
  private platformGroups: Map<string, THREE.Group> = new Map();
  private absorbableMeshes: Map<string, { id: string; type: EvolutionId; group: THREE.Group; collected: boolean }> = new Map();
  private starMeshes: Map<string, { id: string; group: THREE.Group; collected: boolean }> = new Map();
  private doorMeshes: THREE.Mesh[] = [];
  private destructibleGroups: THREE.Group[] = [];
  private mechanismGroups: THREE.Group[] = [];
  private portalGroup: THREE.Group | null = null;

  private endlessSegmentGroups: Map<string, THREE.Group> = new Map();
  public endlessMode: EndlessRunnerMode | null = null;
  public isEndlessActive = false;

  public bossController: BossFightController | null = null;
  public levelEditor: LevelEditor | null = null;
  public isEditorActive = false;

  private currentLevel: LevelDef | null = null;
  private currentWorld: WorldDef | null = null;
  private activeAbility: ActiveAbilityId = 'normal';
  private unlockedAbilities: ActiveAbilityId[] = ['normal'];
  private absorbedRawTypes: EvolutionId[] = [];
  private starsCollected = 0;
  private elapsedTime = 0;
  private levelAnimTime = 0;
  private isPaused = true;
  private isSandbox = false;
  private isLevelWon = false;
  private reportedTenSecGlide = false;
  private activeDailyMutator: DailyMutator | null = null;
  private trailTimer = 0;
  private uiSyncTimer = 0;
  private hitCooldown = 0;

  // Input state
  private keys: Set<string> = new Set();
  private touchMove = { x: 0, z: 0 };
  private isTouchJumpHeld = false;
  private cameraOffset = new THREE.Vector3(0, 10.5, 14.5);
  private cameraTarget = new THREE.Vector3();
  private desiredCamPos = new THREE.Vector3();

  // Editor orbit controls
  private edOrbitYaw = 0;
  private edOrbitPitch = 0.72;
  private edOrbitDist = 28;
  private edFocus = new THREE.Vector3(0, 0, 0);
  private isDraggingEditor = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  private tickHandle: { rafId: number; timerId: number | null } | null = null;
  private lastTimestamp = 0;
  private disposed = false;

  // Callbacks to React
  public onHudUpdate?: (snap: HudSnapshot) => void;
  public onAbilityChanged?: (ability: ActiveAbilityId, unlocked: ActiveAbilityId[], isNewDiscovery: boolean, tier?: string) => void;
  public onLevelComplete?: (stars: number, timeTaken: number) => void;
  public onPauseRequested?: () => void;
  public onDestructibleBroken?: (destId: string, type: string) => void;
  public onEnemyDefeated?: (count: number) => void;
  public onTenSecondGlide?: () => void;
  public onBossStatus?: (status: BossHudStatus) => void;
  public onBossDefeated?: (bossId: string, timeTaken: number) => void;
  public onEndlessUpdate?: (distance: number, score: number, combo: number, isOver: boolean, highScore: number) => void;

  constructor(container: HTMLElement) {
    this.container = container;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isSoftwareGl ? 1 : 2));
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    ObjectFactory.configure(this.isSoftwareGl);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a);

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(54, w / h, 0.2, 240);
    this.camera.position.set(0, 12, 18);

    this.worldEnv = new WorldEnvironment(this.scene, this.renderer, this.isSoftwareGl);
    this.particles = new ParticleSystemEngine(this.scene);
    this.weather = new WeatherManager(this.scene);
    this.enemyManager = new EnemyManager(this.scene, this.particles);
    this.ghostRecorder = new GhostRecorder(this.scene);
    this.physics = new PhysicsEngine();
    this.blobActor = new BlobActor(this.isSoftwareGl);
    this.scene.add(this.blobActor.group);

    this.levelGroup = new THREE.Group();
    this.scene.add(this.levelGroup);

    this.bindEvents();
    this.lastTimestamp = performance.now();
    this.scheduleLoop();
  }

  private scheduleLoop() {
    if (this.disposed) return;
    this.tickHandle = scheduleNextTick(this.isSoftwareGl, (now) => {
      if (this.disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTimestamp) / 1000));
      this.lastTimestamp = now;
      this.update(dt);
      this.renderer.render(this.scene, this.camera);
      this.scheduleLoop();
    });
  }

  private onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const code = e.code;
    this.keys.add(code);

    if (this.isEditorActive) return;

    if (code === 'Space') {
      e.preventDefault();
      if (!this.isPaused && !this.isLevelWon) {
        this.physics.requestJump();
        if (this.physics.isGrounded) {
          soundManager.playJump(this.activeAbility);
          this.blobActor.triggerSquash(0.35);
        }
      }
    } else if (code === 'KeyE') {
      if (!this.isPaused && !this.isLevelWon) this.tryAbsorbNearest();
    } else if (code === 'KeyQ') {
      if (!this.isPaused && !this.isLevelWon) this.cycleUnlockedAbility();
    } else if (code === 'KeyR') {
      if (!this.isPaused && this.currentLevel && !this.isEndlessActive) {
        this.restartCurrentLevel();
      }
    } else if (code === 'Escape') {
      if (!this.isEditorActive && this.currentLevel) {
        this.onPauseRequested?.();
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onWindowBlur = () => {
    // Browsers may omit keyup when focus moves to another tab or app.
    // Clear held input so the blob cannot keep moving or jumping unattended.
    this.keys.clear();
    this.touchMove.x = 0;
    this.touchMove.z = 0;
    this.isTouchJumpHeld = false;
  };

  private onResize = () => {
    if (!this.container || this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onEditorPointerMove = (e: PointerEvent) => {
    if (!this.isEditorActive || !this.levelEditor) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (this.isDraggingEditor) {
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.edOrbitYaw -= dx * 0.008;
      this.edOrbitPitch = THREE.MathUtils.clamp(this.edOrbitPitch + dy * 0.008, 0.25, 1.45);
      return;
    }
    this.levelEditor.updateCursor(e.clientX, e.clientY, rect);
  };

  private onEditorPointerDown = (e: PointerEvent) => {
    if (!this.isEditorActive || !this.levelEditor) return;
    if (e.button === 2 || e.shiftKey) {
      this.isDraggingEditor = true;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      return;
    }
    if (e.button === 0) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      this.levelEditor.updateCursor(e.clientX, e.clientY, rect);
      this.levelEditor.placeAtCursor();
      soundManager.playClick();
    }
  };

  private onEditorPointerUp = () => {
    this.isDraggingEditor = false;
  };

  private onEditorWheel = (e: WheelEvent) => {
    if (!this.isEditorActive) return;
    e.preventDefault();
    this.edOrbitDist = THREE.MathUtils.clamp(this.edOrbitDist + e.deltaY * 0.02, 12, 65);
  };

  private onContextMenu = (e: MouseEvent) => {
    if (this.isEditorActive) e.preventDefault();
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('blur', this.onWindowBlur);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointermove', this.onEditorPointerMove);
    canvas.addEventListener('pointerdown', this.onEditorPointerDown);
    window.addEventListener('pointerup', this.onEditorPointerUp);
    canvas.addEventListener('wheel', this.onEditorWheel, { passive: false });
    canvas.addEventListener('contextmenu', this.onContextMenu);
  }

  public setTouchMove(x: number, z: number) {
    this.touchMove.x = THREE.MathUtils.clamp(x, -1, 1);
    this.touchMove.z = THREE.MathUtils.clamp(z, -1, 1);
  }

  public setTouchJumpHeld(held: boolean) {
    if (held && !this.isTouchJumpHeld && !this.isPaused && !this.isLevelWon) {
      this.physics.requestJump();
      if (this.physics.isGrounded) {
        soundManager.playJump(this.activeAbility);
        this.blobActor.triggerSquash(0.35);
      }
    }
    this.isTouchJumpHeld = held;
  }

  public triggerTouchAbsorb() {
    if (!this.isPaused && !this.isLevelWon) this.tryAbsorbNearest();
  }

  public triggerTouchSwitch() {
    if (!this.isPaused && !this.isLevelWon) this.cycleUnlockedAbility();
  }

  public setPaused(paused: boolean) {
    this.isPaused = paused;
  }

  public setDailyMutator(mutator: DailyMutator | null) {
    this.activeDailyMutator = mutator;
    this.physics.activeMutator = mutator;
    if (mutator?.forcedWeather) {
      this.forceWeather(mutator.forcedWeather);
    }
  }

  public forceWeather(type: WeatherType) {
    this.weather.forceWeatherType(type);
    this.emitHud();
  }

  public refreshCosmetics() {
    this.blobActor.refreshCosmetics();
  }

  private clearActiveSceneObjects() {
    this.keys.clear();
    this.touchMove = { x: 0, z: 0 };
    this.isTouchJumpHeld = false;

    while (this.levelGroup.children.length > 0) {
      const child = this.levelGroup.children[0];
      this.levelGroup.remove(child);
      disposeObject3D(child);
    }
    this.platformGroups.clear();
    this.absorbableMeshes.clear();
    this.starMeshes.clear();
    this.doorMeshes = [];
    this.destructibleGroups = [];
    this.mechanismGroups = [];
    this.portalGroup = null;
    this.endlessSegmentGroups.clear();
    this.enemyManager.clear();
    this.ghostRecorder.stopRun();

    if (this.bossController) {
      this.bossController.dispose();
      this.bossController = null;
    }
  }

  public exitEditorMode() {
    this.isEditorActive = false;
    if (this.levelEditor) {
      this.levelEditor.dispose();
      this.levelEditor = null;
    }
  }

  public enterEditorMode(): LevelEditor {
    this.clearActiveSceneObjects();
    this.exitEditorMode();
    this.isEndlessActive = false;
    this.isSandbox = false;
    this.isPaused = true;
    this.isEditorActive = true;
    this.blobActor.group.visible = false;
    this.currentLevel = null;

    this.levelEditor = new LevelEditor(this.scene, this.camera);
    this.edFocus.set(0, 0, -2);
    this.edOrbitYaw = 0;
    this.edOrbitPitch = 0.72;
    this.edOrbitDist = 28;
    advancedMusicSynth.playSong('sandbox');
    return this.levelEditor;
  }

  public loadLevel(level: LevelDef, world: WorldDef, options?: { sandbox?: boolean; ghost?: boolean; dailyMutator?: DailyMutator | null }) {
    this.exitEditorMode();
    this.clearActiveSceneObjects();
    this.isEndlessActive = false;
    this.endlessMode = null;

    this.currentLevel = level;
    this.currentWorld = world;
    this.isSandbox = Boolean(options?.sandbox);
    this.isLevelWon = false;
    this.isPaused = false;
    this.starsCollected = 0;
    this.elapsedTime = 0;
    this.levelAnimTime = 0;
    this.reportedTenSecGlide = false;
    this.hitCooldown = 0;

    this.blobActor.group.visible = true;
    this.worldEnv.applyWorldTheme(world);
    this.weather.setWorld(world);
    this.setDailyMutator(options?.dailyMutator ?? null);

    // Reset abilities
    this.absorbedRawTypes = [];
    if (this.isSandbox) {
      this.unlockedAbilities = ['normal', 'spring', 'metal', 'ice', 'rubber', 'electric', 'fire', 'feather', 'magnetic'];
    } else {
      this.unlockedAbilities = ['normal'];
    }
    this.activeAbility = 'normal';
    this.blobActor.setAbility('normal');

    this.physics.reset(level.playerStart);
    this.blobActor.group.position.copy(this.physics.position);

    // Build Platforms
    for (const plat of level.platforms) {
      const pGroup = ObjectFactory.createPlatformMesh(plat);
      this.levelGroup.add(pGroup);
      this.platformGroups.set(plat.id, pGroup);
    }

    // Build Absorbables
    for (const abs of level.absorbables) {
      const aGroup = ObjectFactory.createAbsorbableMesh(abs.type);
      aGroup.position.set(abs.position.x, abs.position.y, abs.position.z);
      if (abs.scale) aGroup.scale.setScalar(abs.scale);
      this.levelGroup.add(aGroup);
      this.absorbableMeshes.set(abs.id, { id: abs.id, type: abs.type, group: aGroup, collected: false });
    }

    // Build Mechanisms
    for (const mech of level.mechanisms || []) {
      const mGroup = ObjectFactory.createMechanismMesh(mech);
      mGroup.position.set(mech.position.x, mech.position.y, mech.position.z);
      this.levelGroup.add(mGroup);
      this.mechanismGroups.push(mGroup);
    }

    // Build Destructibles
    for (const dest of level.destructibles || []) {
      const dGroup = ObjectFactory.createDestructibleMesh(dest);
      dGroup.position.set(dest.position.x, dest.position.y, dest.position.z);
      this.levelGroup.add(dGroup);
      this.destructibleGroups.push(dGroup);
    }

    // Build Doors
    for (const door of level.doors || []) {
      const dMesh = ObjectFactory.createDoorMesh(door);
      this.levelGroup.add(dMesh);
      this.doorMeshes.push(dMesh);
    }

    // Build Stars
    for (const star of level.stars) {
      const sGroup = ObjectFactory.createStarCollectible();
      sGroup.position.set(star.position.x, star.position.y, star.position.z);
      this.levelGroup.add(sGroup);
      this.starMeshes.set(star.id, { id: star.id, group: sGroup, collected: false });
    }

    // Build Portal
    if (!level.isBossArena && level.portalPosition.y > -100) {
      this.portalGroup = ObjectFactory.createPortal();
      this.portalGroup.position.set(level.portalPosition.x, level.portalPosition.y, level.portalPosition.z);
      this.levelGroup.add(this.portalGroup);
    }

    // Enemies
    this.enemyManager.loadEnemies(level.enemies);

    // Ghost Speedrun
    if (options?.ghost !== false && !this.isSandbox && !level.isBossArena) {
      this.ghostRecorder.startRun(level.id);
    }

    advancedMusicSynth.playSong(this.isSandbox ? 'sandbox' : (world.theme as never));
    this.emitHud();
  }

  public enterSandboxMode(world: WorldDef, templateLevel: LevelDef) {
    this.loadLevel(templateLevel, world, { sandbox: true, ghost: false });
  }

  public startBossBattle(bossId: string, world: WorldDef) {
    const bossDef = BOSSES[bossId];
    if (!bossDef) return;
    const arenaLevel = buildBossArenaLevel(bossDef);
    this.loadLevel(arenaLevel, world, { sandbox: false, ghost: false });

    this.bossController = new BossFightController(this.scene, bossDef, this.particles);
    this.bossController.onStatusChange = (status) => this.onBossStatus?.(status);
    this.bossController.onBossDefeated = (id) => {
      this.isLevelWon = true;
      this.isPaused = true;
      this.onBossDefeated?.(id, this.elapsedTime);
    };
    this.bossController.onPlayerHit = (kx, kz) => {
      if (this.hitCooldown > 0) return;
      this.hitCooldown = 0.85;
      this.physics.velocity.set(kx, 9.5, kz);
      this.blobActor.triggerSquash(0.65);
      soundManager.playEnemyHit();
      this.particles.emitBurst(this.physics.position, 0xef4444, 18, 6.0);
    };
    this.bossController.onStatusChange?.({
      name: bossDef.name,
      title: bossDef.title,
      currentHealth: bossDef.maxHealth,
      maxHealth: bossDef.maxHealth,
      phase: 1,
      state: 'idle',
      activeAttackName: 'Awakening',
      hint: bossDef.weaknessHint,
    });
    advancedMusicSynth.playSong('boss');
  }

  public startEndlessMode(world: WorldDef) {
    this.exitEditorMode();
    this.clearActiveSceneObjects();
    this.isEndlessActive = true;
    this.isSandbox = false;
    this.isLevelWon = false;
    this.isPaused = false;
    this.elapsedTime = 0;
    this.levelAnimTime = 0;
    this.starsCollected = 0;
    this.unlockedAbilities = ['normal'];
    this.absorbedRawTypes = [];
    this.activeAbility = 'normal';
    this.blobActor.group.visible = true;
    this.blobActor.setAbility('normal');

    this.endlessMode = new EndlessRunnerMode();
    this.currentWorld = world;
    this.worldEnv.applyWorldTheme(world);
    this.weather.setWorld(world);
    this.physics.activeMutator = null;

    for (const seg of this.endlessMode.activeSegments) {
      this.mountEndlessSegment(seg);
    }

    const compiled = this.endlessMode.compileToLevelDef();
    this.currentLevel = compiled;
    this.physics.reset(compiled.playerStart);
    this.blobActor.group.position.copy(this.physics.position);

    advancedMusicSynth.playSong('endless');
    this.emitHud();
  }

  private mountEndlessSegment(seg: EndlessSegment) {
    const segGroup = new THREE.Group();
    segGroup.name = seg.id;

    for (const plat of seg.platforms) {
      const p = ObjectFactory.createPlatformMesh(plat);
      segGroup.add(p);
      this.platformGroups.set(plat.id, p);
    }
    for (const abs of seg.absorbables) {
      const a = ObjectFactory.createAbsorbableMesh(abs.type);
      a.position.set(abs.position.x, abs.position.y, abs.position.z);
      segGroup.add(a);
      this.absorbableMeshes.set(abs.id, { id: abs.id, type: abs.type, group: a, collected: false });
    }
    for (const star of seg.stars) {
      const s = ObjectFactory.createStarCollectible();
      s.position.set(star.position.x, star.position.y, star.position.z);
      segGroup.add(s);
      this.starMeshes.set(star.id, { id: star.id, group: s, collected: false });
    }
    for (const dest of seg.destructibles) {
      const d = ObjectFactory.createDestructibleMesh(dest);
      d.position.set(dest.position.x, dest.position.y, dest.position.z);
      segGroup.add(d);
      this.destructibleGroups.push(d);
    }
    for (const mech of seg.mechanisms) {
      const m = ObjectFactory.createMechanismMesh(mech);
      m.position.set(mech.position.x, mech.position.y, mech.position.z);
      segGroup.add(m);
      this.mechanismGroups.push(m);
    }

    this.levelGroup.add(segGroup);
    this.endlessSegmentGroups.set(seg.id, segGroup);
  }

  private unmountEndlessSegment(seg: EndlessSegment) {
    const g = this.endlessSegmentGroups.get(seg.id);
    if (g) {
      this.levelGroup.remove(g);
      disposeObject3D(g);
      this.endlessSegmentGroups.delete(seg.id);
    }
    seg.platforms.forEach((p) => this.platformGroups.delete(p.id));
    seg.absorbables.forEach((a) => this.absorbableMeshes.delete(a.id));
    seg.stars.forEach((s) => this.starMeshes.delete(s.id));
    const destIds = new Set(seg.destructibles.map((d) => d.id));
    this.destructibleGroups = this.destructibleGroups.filter((dg) => !destIds.has(dg.userData.id));
    const mechIds = new Set(seg.mechanisms.map((m) => m.id));
    this.mechanismGroups = this.mechanismGroups.filter((mg) => !mechIds.has(mg.userData.id));
  }

  public restartCurrentLevel() {
    if (this.isEndlessActive && this.currentWorld) {
      this.startEndlessMode(this.currentWorld);
      return;
    }
    if (this.currentLevel && this.currentWorld) {
      if (this.bossController) {
        const bId = this.bossController.bossDef.id;
        this.startBossBattle(bId, this.currentWorld);
      } else {
        this.loadLevel(this.currentLevel, this.currentWorld, {
          sandbox: this.isSandbox,
          dailyMutator: this.activeDailyMutator,
        });
      }
    }
  }

  public grantAbility(ability: ActiveAbilityId) {
    if (!this.unlockedAbilities.includes(ability)) {
      this.unlockedAbilities.push(ability);
    }
    this.activeAbility = ability;
    this.blobActor.setAbility(ability);
    this.blobActor.triggerAbsorbPulse();
    const meta = getAbilityMeta(ability);
    this.particles.emitBurst(this.physics.position, new THREE.Color(meta.color).getHex(), 28, 7.0);
    soundManager.playEvolve();
    this.onAbilityChanged?.(ability, [...this.unlockedAbilities], false, meta.tier);
    this.emitHud();
  }

  private findNearestAbsorbable(): { id: string; type: EvolutionId; group: THREE.Group } | null {
    let best: { id: string; type: EvolutionId; group: THREE.Group } | null = null;
    let bestDistSq = 3.2 * 3.2;
    this.absorbableMeshes.forEach((entry) => {
      if (entry.collected) return;
      const dSq = entry.group.position.distanceToSquared(this.physics.position);
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        best = entry;
      }
    });
    return best;
  }

  private tryAbsorbNearest() {
    const nearest = this.findNearestAbsorbable();
    if (!nearest) return;

    const entry = this.absorbableMeshes.get(nearest.id);
    if (!entry) return;
    entry.collected = true;
    entry.group.visible = false;

    soundManager.playAbsorb();
    const evoType = entry.type;
    const isNewRaw = !this.absorbedRawTypes.includes(evoType);
    if (isNewRaw) this.absorbedRawTypes.push(evoType);
    if (!this.unlockedAbilities.includes(evoType)) {
      this.unlockedAbilities.push(evoType);
    }

    let finalAbility: ActiveAbilityId = evoType;
    let tierDiscovered: string = 'base';

    // 1. Check undiscovered Tri-Fusions triggered by the newly absorbed element
    const newTri = findTriFusionFromUnlocked([...this.absorbedRawTypes, ...this.unlockedAbilities]);
    if (newTri && newTri.components.includes(evoType)) {
      if (!this.unlockedAbilities.includes(newTri.id)) this.unlockedAbilities.push(newTri.id);
      finalAbility = newTri.id;
      tierDiscovered = 'trifusion';
      soundManager.playCombine();
    } else {
      // 2. Check Dual Combination Fusions with active or previously absorbed elements
      let matchedCombo = findCombination(this.activeAbility as EvolutionId, evoType);
      if (!matchedCombo) {
        for (const prev of this.absorbedRawTypes) {
          if (prev !== evoType) {
            const c = findCombination(prev, evoType);
            if (c && !this.unlockedAbilities.includes(c.id)) {
              matchedCombo = c;
              break;
            }
          }
        }
      }
      if (matchedCombo) {
        if (!this.unlockedAbilities.includes(matchedCombo.id)) this.unlockedAbilities.push(matchedCombo.id);
        finalAbility = matchedCombo.id;
        tierDiscovered = 'fusion';
        soundManager.playCombine();
      } else {
        // 3. Check Rare Legendary Pairs involving the newly absorbed element
        const leg = findLegendaryFromUnlocked([...this.absorbedRawTypes, ...this.unlockedAbilities]);
        if (leg && leg.requiresPair.includes(evoType)) {
          if (!this.unlockedAbilities.includes(leg.id)) this.unlockedAbilities.push(leg.id);
          finalAbility = leg.id;
          tierDiscovered = 'legendary';
          soundManager.playCombine();
        }
      }
    }

    this.activeAbility = finalAbility;
    this.blobActor.setAbility(finalAbility);
    this.blobActor.triggerAbsorbPulse();
    const meta = getAbilityMeta(finalAbility);
    this.particles.emitBurst(this.physics.position, new THREE.Color(meta.color).getHex(), 32, 8.0);
    this.particles.spawnShockwave(this.physics.position, new THREE.Color(meta.color).getHex(), 4.5);

    this.onAbilityChanged?.(finalAbility, [...this.unlockedAbilities], true, tierDiscovered);
    this.emitHud();
  }

  private cycleUnlockedAbility() {
    if (this.unlockedAbilities.length <= 1) return;
    const idx = this.unlockedAbilities.indexOf(this.activeAbility);
    const nextIdx = (idx + 1) % this.unlockedAbilities.length;
    this.activeAbility = this.unlockedAbilities[nextIdx];
    this.blobActor.setAbility(this.activeAbility);
    this.blobActor.triggerSquash(0.3);
    const meta = getAbilityMeta(this.activeAbility);
    this.particles.emitBurst(this.physics.position, new THREE.Color(meta.color).getHex(), 14, 4.5);
    soundManager.playClick();
    this.onAbilityChanged?.(this.activeAbility, [...this.unlockedAbilities], false, meta.tier);
    this.emitHud();
  }

  private handleMechanismActivated(mechId: string) {
    const mech = this.mechanismGroups.find((m) => m.userData.id === mechId);
    if (!mech) return;

    if (!mech.userData.activated) {
      mech.userData.activated = true;
      soundManager.playActivate();
      this.particles.emitBurst(mech.position, 0x22c55e, 18, 5.5);

      if (this.bossController && (mechId === 'boss_pylon_left' || mechId === 'boss_pylon_right')) {
        this.bossController.triggerVulnerabilityFromPylon();
      }
    }

    const targetDoorId = mech.userData.targetMechanismId;
    if (targetDoorId) {
      const door = this.doorMeshes.find((d) => d.userData.id === targetDoorId);
      if (door) door.userData.isOpen = true;
    }
  }

  private update(delta: number) {
    this.levelAnimTime += delta;
    materialLibrary.updateAnimatedTextures(delta);

    if (this.isEditorActive && this.levelEditor) {
      const cx = this.edFocus.x + Math.sin(this.edOrbitYaw) * Math.cos(this.edOrbitPitch) * this.edOrbitDist;
      const cy = this.edFocus.y + Math.sin(this.edOrbitPitch) * this.edOrbitDist;
      const cz = this.edFocus.z + Math.cos(this.edOrbitYaw) * Math.cos(this.edOrbitPitch) * this.edOrbitDist;
      this.camera.position.set(cx, cy, cz);
      this.camera.lookAt(this.edFocus);
      return;
    }

    if (this.isPaused || !this.currentLevel) {
      this.particles.update(delta);
      return;
    }

    if (this.hitCooldown > 0) this.hitCooldown -= delta;

    // 1. Moving Platforms
    this.platformGroups.forEach((group) => {
      const md = group.userData.movementDelta;
      const origin = group.userData.originPos;
      if (md && origin) {
        const speed = group.userData.movementSpeed || 1.2;
        const s = Math.sin(this.levelAnimTime * speed);
        group.position.set(origin.x + md.x * s, origin.y + md.y * s, origin.z + md.z * s);
      }
    });

    // 2. Smooth Sliding Doors
    for (const door of this.doorMeshes) {
      const targetProgress = door.userData.isOpen ? 1 : 0;
      const prev = door.userData.openProgress || 0;
      const next = THREE.MathUtils.lerp(prev, targetProgress, delta * 4.5);
      door.userData.openProgress = next;
      const orig = door.userData.originPos;
      const dist = door.userData.openDistance ?? 6.0;
      const axis = door.userData.openAxis || 'y';
      door.position.set(
        orig.x + (axis === 'x' ? next * dist : 0),
        orig.y + (axis === 'y' ? next * dist : 0),
        orig.z + (axis === 'z' ? next * dist : 0)
      );
    }

    // 3. Collect & Read Input Vector
    let ix = this.touchMove.x;
    let iz = this.touchMove.z;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;
    const len = Math.hypot(ix, iz);
    if (len > 1) {
      ix /= len;
      iz /= len;
    }
    const isJumpHeld = this.keys.has('Space') || this.isTouchJumpHeld;

    const meta = getAbilityMeta(this.activeAbility);
    const modifiers = meta.modifiers;

    // 4. Weather Update & Physics Step
    this.weather.update(delta, this.physics.position, modifiers);
    this.physics.weatherFrictionMult = this.weather.surfaceFrictionMultiplier;

    const wasGrounded = this.physics.isGrounded;
    const prevVelY = this.physics.velocity.y;

    const col = this.physics.step(
      delta,
      { x: ix, z: iz },
      isJumpHeld,
      modifiers,
      this.currentLevel,
      this.platformGroups,
      this.doorMeshes,
      this.destructibleGroups,
      this.mechanismGroups,
      (mId) => this.handleMechanismActivated(mId),
      (destId, dType) => {
        const dg = this.destructibleGroups.find((d) => d.userData.id === destId);
        if (dg) {
          this.particles.spawnShatterDebris(
            dg.position,
            (dType as 'wood' | 'ice' | 'cracked_stone' | 'reinforced_metal') || 'cracked_stone',
            18
          );
        }
        this.onDestructibleBroken?.(destId, dType);
      },
      this.weather.windForce
    );

    if (!wasGrounded && col.isGrounded && prevVelY < -4) {
      this.blobActor.triggerSquash(Math.min(0.8, Math.abs(prevVelY) / 28));
      soundManager.playLand(Math.abs(prevVelY) / 14, this.activeAbility);
    }
    if (col.teleportedTo) {
      this.particles.emitBurst(col.teleportedTo, 0x22d3ee, 24, 6.0);
    }
    if (col.hitSpringPad) {
      this.particles.emitBurst(this.physics.position, 0xf59e0b, 18, 6.0);
    }

    // 5. Ten-Second Glide Feat Check
    if (!this.reportedTenSecGlide && this.physics.glideAirTimer >= 10.0) {
      this.reportedTenSecGlide = true;
      this.onTenSecondGlide?.();
    }

    // 6. Hazard or Abyss Fall Handling
    if (col.onHazard || this.physics.position.y < -15) {
      if (this.isEndlessActive && this.endlessMode) {
        this.endlessMode.triggerGameOver();
        this.isPaused = true;
        soundManager.playEnemyHit();
        this.onEndlessUpdate?.(
          Math.floor(this.endlessMode.distanceTraveled),
          this.endlessMode.score,
          this.endlessMode.comboMultiplier,
          true,
          this.endlessMode.highScore
        );
        return;
      }
      if (col.onHazard) {
        this.particles.emitBurst(this.physics.position, col.hazardType === 'lava' ? 0xf97316 : 0x38bdf8, 22, 6.5);
        soundManager.playEnemyHit();
      }
      this.physics.reset(this.currentLevel.playerStart);
    }

    // 7. Enemies
    const enemyRes = this.enemyManager.update(delta, this.physics.position, this.physics.velocity, modifiers);
    if (enemyRes.defeatedCount > 0) {
      this.onEnemyDefeated?.(enemyRes.defeatedCount);
    }
    if (enemyRes.hitPlayer && this.hitCooldown <= 0) {
      this.hitCooldown = 0.75;
      this.physics.velocity.set(enemyRes.knockbackX, 9.0, enemyRes.knockbackZ);
      this.blobActor.triggerSquash(0.55);
      soundManager.playEnemyHit();
      this.particles.emitBurst(this.physics.position, 0xef4444, 16, 5.0);
    }

    // 8. Boss Battle Update
    if (this.bossController) {
      this.bossController.update(delta, this.physics.position, this.physics.velocity, modifiers);
    }

    // 9. Endless Mode Streaming
    if (this.isEndlessActive && this.endlessMode) {
      const segDelta = this.endlessMode.update(this.physics.position.z, delta);
      if (segDelta.addedSegments.length > 0 || segDelta.removedSegments.length > 0) {
        segDelta.addedSegments.forEach((s) => this.mountEndlessSegment(s));
        segDelta.removedSegments.forEach((s) => this.unmountEndlessSegment(s));
        this.currentLevel = this.endlessMode.compileToLevelDef();
      }
      this.onEndlessUpdate?.(
        Math.floor(this.endlessMode.distanceTraveled),
        this.endlessMode.score,
        this.endlessMode.comboMultiplier,
        this.endlessMode.isGameOver,
        this.endlessMode.highScore
      );
    }

    // 10. Animate Absorbables & Auto-Pickup on Close Touch + E Prompt
    this.absorbableMeshes.forEach((entry) => {
      if (entry.collected) return;
      const core = entry.group.getObjectByName('itemCore');
      if (core) {
        core.rotation.y += delta * 1.8;
        core.position.y = Math.sin(this.levelAnimTime * 2.5 + (entry.group.userData.bobOffset || 0)) * 0.14;
      }
      if (this.isEndlessActive && entry.group.position.distanceToSquared(this.physics.position) < 2.2) {
        this.tryAbsorbNearest();
      }
    });

    // 11. Stars Collection & Magnetic Pull
    this.starMeshes.forEach((entry) => {
      if (entry.collected) return;
      const starMesh = entry.group.getObjectByName('starMesh');
      if (starMesh) {
        starMesh.rotation.y += delta * 2.4;
        starMesh.position.y = Math.sin(this.levelAnimTime * 3.0 + (entry.group.userData.bobOffset || 0)) * 0.16;
      }

      const dSq = entry.group.position.distanceToSquared(this.physics.position);
      const magRange = modifiers.attractMetal ? modifiers.magnetRange ?? 10.0 : 0;
      if (magRange > 0 && dSq < magRange * magRange && dSq > 1.0) {
        entry.group.position.lerp(this.physics.position, delta * 5.0);
      }

      if (dSq < 1.9 * 1.9) {
        entry.collected = true;
        entry.group.visible = false;
        this.starsCollected++;
        soundManager.playStarPickup();
        this.particles.emitBurst(entry.group.position, 0xfacc15, 22, 6.0);
        if (this.isEndlessActive && this.endlessMode) {
          this.endlessMode.addStarComboBonus();
        }
        this.emitHud();
      }
    });

    // 12. Portal Goal Completion
    if (this.portalGroup && !this.isLevelWon && !this.isEndlessActive) {
      const ring = this.portalGroup.getObjectByName('portalRing');
      if (ring) ring.rotation.z += delta * 1.6;
      const dx = this.physics.position.x - this.portalGroup.position.x;
      const dy = this.physics.position.y - (this.portalGroup.position.y + 1.5);
      const dz = this.physics.position.z - this.portalGroup.position.z;
      if (dx * dx + dy * dy + dz * dz < 2.2 * 2.2) {
        this.isLevelWon = true;
        this.isPaused = true;
        this.ghostRecorder.saveIfBest(this.currentLevel.id);
        soundManager.playVictory();
        this.particles.emitBurst(this.physics.position, 0x38bdf8, 40, 9.0);
        const earnedStars = Math.max(1, Math.min(3, this.starsCollected > 0 ? this.starsCollected : 1));
        this.onLevelComplete?.(earnedStars, this.elapsedTime);
      }
    }

    // 13. Update Blob Actor, Trail Particles, Ghost, Camera, Lighting
    this.elapsedTime += delta;
    this.blobActor.group.position.copy(this.physics.position);
    this.blobActor.update(delta, this.physics.velocity, col.isGrounded);

    this.trailTimer += delta;
    if (this.trailTimer >= 0.08 && (this.blobActor.hasCustomAura || this.physics.velocity.lengthSq() > 16)) {
      this.trailTimer = 0;
      const trailCol = this.blobActor.hasCustomAura
        ? this.blobActor.equippedAuraColor
        : new THREE.Color(meta.color).getHex();
      this.particles.emitTrail(this.physics.position, trailCol);
    }

    this.particles.update(delta);
    this.ghostRecorder.update(delta, this.elapsedTime, this.physics.position, this.activeAbility);

    // Smooth camera tracking
    this.desiredCamPos.set(
      this.physics.position.x + this.cameraOffset.x,
      this.physics.position.y + this.cameraOffset.y,
      this.physics.position.z + this.cameraOffset.z
    );
    this.camera.position.lerp(this.desiredCamPos, Math.min(1, delta * 7.5));
    this.cameraTarget.set(this.physics.position.x, this.physics.position.y + 1.2, this.physics.position.z - 2.0);
    this.camera.lookAt(this.cameraTarget);
    this.worldEnv.followPlayer(this.physics.position);

    // Sync HUD at ~12Hz for smooth timer/wind telemetry without React thrash
    this.uiSyncTimer += delta;
    if (this.uiSyncTimer >= 0.085) {
      this.uiSyncTimer = 0;
      this.emitHud(col.isSquishy);
    }
  }

  private emitHud(isSquishySurface = false) {
    const nearest = this.findNearestAbsorbable();
    this.onHudUpdate?.({
      activeAbility: this.activeAbility,
      unlockedAbilities: [...this.unlockedAbilities],
      absorbedCount: this.absorbedRawTypes.length,
      starsCollected: this.starsCollected,
      totalStars: this.currentLevel?.stars.length || 0,
      elapsedTime: this.elapsedTime,
      nearAbsorbableName: nearest ? getAbilityMeta(nearest.type).name : null,
      nearAbsorbableId: nearest ? nearest.id : null,
      weather: this.weather.currentWeather,
      isSquishySurface,
    });
  }

  public dispose() {
    this.disposed = true;
    if (this.tickHandle) {
      if (this.tickHandle.rafId) cancelAnimationFrame(this.tickHandle.rafId);
      if (this.tickHandle.timerId !== null) clearTimeout(this.tickHandle.timerId);
    }
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('blur', this.onWindowBlur);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointermove', this.onEditorPointerMove);
    canvas.removeEventListener('pointerdown', this.onEditorPointerDown);
    window.removeEventListener('pointerup', this.onEditorPointerUp);
    canvas.removeEventListener('wheel', this.onEditorWheel);
    canvas.removeEventListener('contextmenu', this.onContextMenu);

    this.exitEditorMode();
    this.clearActiveSceneObjects();
    this.blobActor.dispose();
    this.particles.dispose();
    this.weather.dispose();
    this.enemyManager.dispose();
    this.ghostRecorder.dispose();
    this.worldEnv.dispose();
    this.renderer.dispose();
    canvas.parentNode?.removeChild(canvas);
  }
}

export type { EditorTool };
