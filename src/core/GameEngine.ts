/**
 * Blob Evolution - Core Game Engine
 * Coordinates Three.js scene, camera tracking, input handling, physics step,
 * absorption animations, ability inventory, and game event callbacks.
 */

import * as THREE from 'three';
import { BlobActor } from './BlobActor';
import { PhysicsEngine } from './PhysicsEngine';
import { ObjectFactory } from './ObjectFactory';
import { WorldEnvironment } from './WorldEnvironment';
import { ParticleSystemEngine } from './ParticleSystemEngine';
import { WeatherManager } from './WeatherManager';
import { BossActor } from './BossActor';
import { BossDef } from '../data/bosses';
import { LevelEditor } from './LevelEditor';
import { EndlessRunnerMode } from '../gameplay/EndlessRunnerMode';
import { LevelDef, WorldDef, ActiveAbilityId, EvolutionId, CombinationId, WeatherInfo } from '../types/game';
import { EVOLUTIONS, COMBINATIONS, findCombination } from '../data/evolutions';
import { soundManager } from '../audio/soundManager';
import { advancedMusicSynth } from '../audio/advancedMusicSynth';

// Module-scope reusable math helpers (Zero GC in render loop)
const _camTarget = new THREE.Vector3();
const _camPos = new THREE.Vector3();
const _vec3 = new THREE.Vector3();

export interface GameEngineCallbacks {
  onLevelComplete: (stats: { timeTaken: number; starsEarned: number; collectedCount: number }) => void;
  onEvolutionChanged: (abilityId: ActiveAbilityId, name: string) => void;
  onCombinationDiscovered: (comboId: CombinationId, name: string) => void;
  onStarCollected: (collectedCount: number, totalStars: number) => void;
  onAbsorptionTargetChange: (target: { id: string; type: EvolutionId; name: string } | null) => void;
  onPlayerReset: () => void;
  onWeatherChanged?: (weather: WeatherInfo) => void;
}

export class GameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private environment: WorldEnvironment;
  public weather: WeatherManager;
  private blob: BlobActor;
  public physics: PhysicsEngine;
  public particles: ParticleSystemEngine;
  private callbacks: GameEngineCallbacks;

  // Level entities
  public currentLevel: LevelDef | null = null;
  public currentWorld: WorldDef | null = null;
  private levelGroup: THREE.Group;
  private absorbableMeshes: Map<string, THREE.Group> = new Map();
  private starMeshes: Map<string, THREE.Group> = new Map();
  private doorMeshes: Map<string, THREE.Mesh> = new Map();
  private mechanismGroups: Map<string, THREE.Group> = new Map();
  private destructibleGroups: Map<string, THREE.Group> = new Map();
  private portalMesh: THREE.Group | null = null;

  // Boss & Modes
  public activeBoss: BossActor | null = null;
  public isBossFight: boolean = false;
  public endlessRunner: EndlessRunnerMode | null = null;
  public isEndlessMode: boolean = false;
  public levelEditor: LevelEditor | null = null;
  public isEditorMode: boolean = false;

  // Absorption animation state
  private activeAbsorbingObject: { mesh: THREE.Group; type: EvolutionId; id: string; progress: number } | null = null;

  // Ability inventory
  public unlockedAbilities: ActiveAbilityId[] = ['normal'];
  public currentAbilityIndex: number = 0;

  // Level session stats
  public levelTimer: number = 0;
  public collectedStars: Set<string> = new Set();
  public isPaused: boolean = false;
  public isLevelFinished: boolean = false;

  // Input state
  private keys: Record<string, boolean> = {};
  public virtualJoystick: { x: number; y: number } = { x: 0, y: 0 };
  public virtualJump: boolean = false;
  public virtualAbsorb: boolean = false;

  // Render loop control
  private frameId: number = 0;
  private lastTime: number = 0;
  public isSoftwareGl: boolean = false;

  constructor(container: HTMLElement, callbacks: GameEngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    // Detect software WebGL
    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    // 1. Initialize Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.container.appendChild(this.renderer.domElement);

    // 2. Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, this.container.clientWidth / this.container.clientHeight, 0.1, 200);

    // 3. Environment & Lights
    this.environment = new WorldEnvironment(this.scene, this.renderer, this.isSoftwareGl);
    this.weather = new WeatherManager(this.scene);
    this.weather.onWeatherChange = (w) => {
      this.callbacks.onWeatherChanged?.(w);
    };

    // 4. Actor & Physics
    this.blob = new BlobActor();
    this.scene.add(this.blob.group);
    this.physics = new PhysicsEngine();
    this.particles = new ParticleSystemEngine(this.scene);

    // 5. Level container
    this.levelGroup = new THREE.Group();
    this.scene.add(this.levelGroup);

    // Event listeners
    this.setupInputs();
    window.addEventListener('resize', this.onResize);

    // Start loop
    this.lastTime = performance.now();
    this.tick = this.tick.bind(this);
    this.frameId = requestAnimationFrame(this.tick);
  }

  // --- Input Management ---

  private setupInputs() {
    window.addEventListener('keydown', (e) => {
      this.keys[e.code] = true;

      // Jump
      if (e.code === 'Space') {
        e.preventDefault();
        this.physics.requestJump();
        this.blob.triggerStretch(1.35);
        soundManager.playJump(this.blob.currentAbility);
      }

      // Absorb
      if (e.code === 'KeyE') {
        this.tryAbsorbNearby();
      }

      // Switch unlocked abilities
      if (e.code === 'KeyQ') {
        this.cycleAbility();
      }

      // Reset level
      if (e.code === 'KeyR') {
        this.restartLevel();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });
  }

  public cycleAbility() {
    if (this.unlockedAbilities.length <= 1) return;
    this.currentAbilityIndex = (this.currentAbilityIndex + 1) % this.unlockedAbilities.length;
    const nextAbility = this.unlockedAbilities[this.currentAbilityIndex];
    this.setAbility(nextAbility);
    soundManager.playClick();
  }

  public setAbility(abilityId: ActiveAbilityId) {
    this.blob.updateEvolutionVisuals(abilityId);
    const def = abilityId in COMBINATIONS ? COMBINATIONS[abilityId as CombinationId] : EVOLUTIONS[abilityId as EvolutionId];
    this.callbacks.onEvolutionChanged(abilityId, def?.name || 'Blob');
  }

  public tryAbsorbNearby() {
    if (!this.currentLevel || this.activeAbsorbingObject) return;

    let closestDistSq = Infinity;
    let closestItem: { id: string; type: EvolutionId; mesh: THREE.Group } | null = null;

    for (const [id, mesh] of this.absorbableMeshes.entries()) {
      if (!mesh.visible) continue;
      const distSq = mesh.position.distanceToSquared(this.physics.position);
      if (distSq < 18.0 && distSq < closestDistSq) {
        closestDistSq = distSq;
        closestItem = { id, type: mesh.userData.type, mesh };
      }
    }

    if (closestItem) {
      // Start absorption tractor beam animation
      this.activeAbsorbingObject = {
        mesh: closestItem.mesh,
        type: closestItem.type,
        id: closestItem.id,
        progress: 0,
      };
      soundManager.playAbsorb();
    }
  }

  // --- Level Loading ---

  public loadLevel(world: WorldDef, level: LevelDef) {
    this.currentWorld = world;
    this.currentLevel = level;
    this.isLevelFinished = false;
    this.levelTimer = 0;
    this.collectedStars.clear();
    this.activeAbsorbingObject = null;

    // Reset abilities to standard normal + any previously unlocked in this level
    this.unlockedAbilities = ['normal'];
    this.currentAbilityIndex = 0;
    this.setAbility('normal');

    // Clear level meshes
    while (this.levelGroup.children.length > 0) {
      this.levelGroup.remove(this.levelGroup.children[0]);
    }
    this.absorbableMeshes.clear();
    this.starMeshes.clear();
    this.doorMeshes.clear();
    this.mechanismGroups.clear();
    this.destructibleGroups.clear();

    // 1. Apply world theme environment (fog, scenery, lighting)
    this.environment.applyWorldTheme(world);
    soundManager.startAmbientMusic(world.id);
    this.weather.setWorld(world);
    this.callbacks.onWeatherChanged?.(this.weather.currentWeather);

    // 2. Build platforms
    for (const plat of level.platforms) {
      const platMesh = ObjectFactory.createPlatformMesh(plat);
      this.levelGroup.add(platMesh);
    }

    // 3. Build absorbables
    for (const abs of level.absorbables) {
      const mesh = ObjectFactory.createAbsorbableMesh(abs.type);
      mesh.position.set(abs.position.x, abs.position.y, abs.position.z);
      if (abs.scale) mesh.scale.setScalar(abs.scale);
      this.absorbableMeshes.set(abs.id, mesh);
      this.levelGroup.add(mesh);
    }

    // 4. Build star collectibles
    for (const star of level.stars) {
      const starMesh = ObjectFactory.createStarCollectible();
      starMesh.position.set(star.position.x, star.position.y, star.position.z);
      this.starMeshes.set(star.id, starMesh);
      this.levelGroup.add(starMesh);
    }

    // 5. Build mechanisms
    if (level.mechanisms) {
      for (const mech of level.mechanisms) {
        const mechGroup = ObjectFactory.createMechanismMesh(mech);
        mechGroup.position.set(mech.position.x, mech.position.y, mech.position.z);
        this.mechanismGroups.set(mech.id, mechGroup);
        this.levelGroup.add(mechGroup);
      }
    }

    // 6. Build doors
    if (level.doors) {
      for (const door of level.doors) {
        const doorMesh = ObjectFactory.createDoorMesh(door);
        this.doorMeshes.set(door.id, doorMesh);
        this.levelGroup.add(doorMesh);
      }
    }

    // 7. Build destructibles
    if (level.destructibles) {
      for (const dest of level.destructibles) {
        const destGroup = ObjectFactory.createDestructibleMesh(dest);
        destGroup.position.set(dest.position.x, dest.position.y, dest.position.z);
        this.destructibleGroups.set(dest.id, destGroup);
        this.levelGroup.add(destGroup);
      }
    }

    // 8. Build Portal
    this.portalMesh = ObjectFactory.createPortal();
    this.portalMesh.position.set(level.portalPosition.x, level.portalPosition.y, level.portalPosition.z);
    this.levelGroup.add(this.portalMesh);

    // Reset physics actor to start
    this.physics.reset(level.playerStart);
    this.blob.group.position.copy(this.physics.position);

    // Initial camera position
    this.camera.position.set(level.playerStart.x, level.playerStart.y + 7, level.playerStart.z + 12);
    this.camera.lookAt(level.playerStart.x, level.playerStart.y, level.playerStart.z);
  }

  public restartLevel() {
    if (!this.currentWorld || !this.currentLevel) return;
    this.loadLevel(this.currentWorld, this.currentLevel);
    this.callbacks.onPlayerReset();
  }

  // --- Game Loop Step ---

  private tick(now: number) {
    this.frameId = requestAnimationFrame(this.tick);

    const delta = Math.min((now - this.lastTime) * 0.001, 0.05); // Cap delta to prevent tunneling
    this.lastTime = now;

    if (this.isPaused || !this.currentLevel || this.isLevelFinished) {
      this.renderer.render(this.scene, this.camera);
      return;
    }

    this.levelTimer += delta;

    // 1. Gather input vector
    let inX = 0;
    let inZ = 0;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) inX -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) inX += 1;
    if (this.keys['KeyW'] || this.keys['ArrowUp']) inZ -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) inZ += 1;

    // Virtual joystick input
    if (Math.abs(this.virtualJoystick.x) > 0.1) inX = this.virtualJoystick.x;
    if (Math.abs(this.virtualJoystick.y) > 0.1) inZ = this.virtualJoystick.y;

    // Normalize diagonal input
    const len = Math.hypot(inX, inZ);
    if (len > 1.0) {
      inX /= len;
      inZ /= len;
    }

    // Jump state
    const isJumpHeld = this.keys['Space'] || this.virtualJump;

    // Active physics modifiers
    const activeMod = this.blob.currentAbility in COMBINATIONS
      ? COMBINATIONS[this.blob.currentAbility as CombinationId].modifiers
      : EVOLUTIONS[this.blob.currentAbility as EvolutionId].modifiers;

    // Update dynamic weather and wind currents
    this.weather.update(delta, this.physics.position);

    // 2. Step physics
    const wasGrounded = this.physics.isGrounded;
    const colResult = this.physics.step(
      delta,
      { x: inX, z: inZ },
      isJumpHeld,
      activeMod,
      this.currentLevel,
      Array.from(this.doorMeshes.values()),
      Array.from(this.destructibleGroups.values()),
      Array.from(this.mechanismGroups.values()),
      (mechId) => this.handleMechanismTrigger(mechId),
      (destId) => this.handleDestructibleBroken(destId),
      this.weather.windForce
    );

    // Land impact trigger
    if (!wasGrounded && colResult.isGrounded) {
      if (colResult.isSquishy) {
        this.blob.triggerSquash(0.32); // Deep elastic recoil deformation
        soundManager.playBounce();
        this.particles.emitBurst(this.physics.position, 0xd946ef, 20);
      } else {
        this.blob.triggerSquash(0.68);
        soundManager.playLand(Math.abs(this.physics.velocity.y), this.blob.currentAbility);
        if (this.blob.currentAbility === 'titan_smash' || this.blob.currentAbility === 'metal') {
          this.particles.spawnShockwave(this.physics.position, 0xf59e0b, 5.0);
        }
      }
    }

    // Hazard reset
    if (colResult.onHazard || this.physics.position.y < -12) {
      this.physics.reset(this.currentLevel.playerStart);
      soundManager.playLand(2, 'metal');
      this.blob.triggerSquash(0.5);
      this.particles.emitBurst(this.physics.position, 0xf43f5e, 25);
    }

    // Update blob visual position and procedural deformation
    this.blob.group.position.copy(this.physics.position);
    this.blob.update(delta, this.physics.velocity, colResult.isGrounded);

    // Trail particles when moving at high speeds
    if (this.physics.velocity.lengthSq() > 10.0) {
      this.particles.emitTrail(this.physics.position, 0x38bdf8);
    }

    // 3. Smooth Camera Tracking
    _camTarget.set(this.physics.position.x, this.physics.position.y + 1.2, this.physics.position.z);
    _camPos.set(this.physics.position.x, this.physics.position.y + 8.5, this.physics.position.z + 14.0);

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camPos.x, 8.0, delta);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camPos.y, 8.0, delta);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camPos.z, 8.0, delta);
    this.camera.lookAt(_camTarget);

    // 4. Update Absorbables & Check nearby target
    let nearestTarget: { id: string; type: EvolutionId; name: string } | null = null;
    let nearestDistSq = Infinity;

    for (const [id, mesh] of this.absorbableMeshes.entries()) {
      if (!mesh.visible) continue;
      const core = mesh.getObjectByName('itemCore');
      if (core) {
        core.rotation.y += delta * 1.5;
        core.position.y = Math.sin(now * 0.003 + mesh.userData.bobOffset) * 0.15;
      }
      const distSq = mesh.position.distanceToSquared(this.physics.position);
      if (distSq < 16.0 && distSq < nearestDistSq) {
        nearestDistSq = distSq;
        nearestTarget = {
          id,
          type: mesh.userData.type,
          name: EVOLUTIONS[mesh.userData.type as EvolutionId]?.name || 'Unknown',
        };
      }
    }
    this.callbacks.onAbsorptionTargetChange(nearestTarget);

    // 5. Handle Active Absorption Animation
    if (this.activeAbsorbingObject) {
      this.activeAbsorbingObject.progress += delta * 3.5;
      const { mesh, type, progress } = this.activeAbsorbingObject;

      mesh.position.lerp(this.physics.position, delta * 8.0);
      const s = Math.max(0.01, 1.0 - progress);
      mesh.scale.set(s, s, s);

      if (progress >= 1.0) {
        mesh.visible = false;
        this.unlockAndApplyEvolution(type);
        this.particles.emitBurst(this.physics.position, 0x38bdf8, 35);
        this.activeAbsorbingObject = null;
      }
    }

    // 6. Update Star Collectibles & Check Pickups
    for (const [id, starMesh] of this.starMeshes.entries()) {
      if (this.collectedStars.has(id)) continue;

      const star = starMesh.getObjectByName('starMesh');
      if (star) {
        star.rotation.y += delta * 2.5;
        star.position.y = Math.sin(now * 0.004 + starMesh.userData.bobOffset) * 0.18;
      }

      if (activeMod.attractMetal) {
        const distSq = starMesh.position.distanceToSquared(this.physics.position);
        if (distSq < 36.0) {
          starMesh.position.lerp(this.physics.position, delta * 6.0);
        }
      }

      if (starMesh.position.distanceToSquared(this.physics.position) < 2.2) {
        this.collectedStars.add(id);
        starMesh.visible = false;
        soundManager.playStarPickup();
        this.particles.emitBurst(starMesh.position, 0xfacc15, 30);
        this.callbacks.onStarCollected(this.collectedStars.size, this.currentLevel.stars.length);
      }
    }

    // 7. Update Boss & Endless systems
    if (this.isBossFight && this.activeBoss) {
      this.activeBoss.update(delta, this.physics.position);
    }

    if (this.isEndlessMode && this.endlessRunner) {
      this.endlessRunner.update(this.physics.position.z, delta);
    }

    // 8. Update Particle System
    this.particles.update(delta);

    // 7. Update Portal Animation & Check Level Finish
    if (this.portalMesh) {
      const ring = this.portalMesh.getObjectByName('portalRing');
      const vortex = this.portalMesh.getObjectByName('portalVortex');
      if (ring) ring.rotation.z += delta * 1.8;
      if (vortex) vortex.rotation.z -= delta * 2.2;

      // Level Complete Check
      const portalCenter = this.portalMesh.position.clone().add(new THREE.Vector3(0, 1.2, 0));
      if (this.physics.position.distanceToSquared(portalCenter) < 2.5) {
        this.finishLevel();
      }
    }

    // 8. Render Scene
    this.renderer.render(this.scene, this.camera);
  }

  private unlockAndApplyEvolution(newType: EvolutionId) {
    soundManager.playEvolve();
    this.blob.triggerStretch(1.5);

    // Add to unlocked list if not already
    if (!this.unlockedAbilities.includes(newType)) {
      this.unlockedAbilities.push(newType);
    }

    // Check for possible combination evolution!
    const otherAbilities = this.unlockedAbilities.filter((a) => a !== 'normal' && a !== newType && a in EVOLUTIONS);
    for (const other of otherAbilities) {
      const combo = findCombination(newType, other as EvolutionId);
      if (combo && !this.unlockedAbilities.includes(combo.id)) {
        this.unlockedAbilities.push(combo.id);
        soundManager.playCombine();
        this.callbacks.onCombinationDiscovered(combo.id, combo.name);
        this.setAbility(combo.id);
        this.currentAbilityIndex = this.unlockedAbilities.indexOf(combo.id);
        return;
      }
    }

    // Set as active ability
    this.setAbility(newType);
    this.currentAbilityIndex = this.unlockedAbilities.indexOf(newType);
  }

  private handleMechanismTrigger(mechId: string) {
    if (!this.currentLevel?.mechanisms) return;
    const mech = this.currentLevel.mechanisms.find((m) => m.id === mechId);
    if (!mech || !mech.targetMechanismId) return;

    const doorMesh = this.doorMeshes.get(mech.targetMechanismId);
    if (doorMesh && !doorMesh.userData.isOpen) {
      doorMesh.userData.isOpen = true;
      doorMesh.position.y += 6.0; // Open door
      soundManager.playActivate();
    }
  }

  private handleDestructibleBroken(destId: string) {
    const destGroup = this.destructibleGroups.get(destId);
    if (destGroup) {
      this.particles.spawnShatterDebris(destGroup.position, 'cracked_stone', 18);
    }
  }

  public loadBossArena(bossDef: BossDef) {
    this.isBossFight = true;
    this.isEndlessMode = false;
    this.isLevelFinished = false;
    this.levelTimer = 0;
    this.collectedStars.clear();

    while (this.levelGroup.children.length > 0) {
      this.levelGroup.remove(this.levelGroup.children[0]);
    }
    this.absorbableMeshes.clear();
    this.starMeshes.clear();
    this.doorMeshes.clear();
    this.mechanismGroups.clear();
    this.destructibleGroups.clear();

    const arenaPlat = ObjectFactory.createPlatformMesh({
      id: 'boss_arena_floor',
      position: { x: 0, y: 0, z: 0 },
      size: { x: bossDef.arenaSize.x, y: 1.5, z: bossDef.arenaSize.z },
      materialType: bossDef.id === 'cryo_goliath' ? 'ice' : bossDef.id === 'ignis_rex' ? 'lava' : 'metal',
    });
    this.levelGroup.add(arenaPlat);

    const absTypes: EvolutionId[] = bossDef.id === 'cryo_goliath'
      ? ['fire', 'electric', 'spring', 'metal']
      : bossDef.id === 'ignis_rex'
      ? ['fire', 'rubber', 'metal', 'ice']
      : ['feather', 'spring', 'magnetic', 'electric'];

    absTypes.forEach((type, idx) => {
      const a = (idx / absTypes.length) * Math.PI * 2;
      const r = 10;
      const mesh = ObjectFactory.createAbsorbableMesh(type);
      mesh.position.set(Math.cos(a) * r, 1.2, Math.sin(a) * r);
      this.absorbableMeshes.set(`boss_abs_${idx}`, mesh);
      this.levelGroup.add(mesh);
    });

    if (this.activeBoss) {
      this.scene.remove(this.activeBoss.group);
    }
    this.activeBoss = new BossActor(bossDef);
    this.activeBoss.group.position.set(0, 0, -8);
    this.scene.add(this.activeBoss.group);

    this.physics.reset({ x: 0, y: 1.5, z: 10 });
    this.blob.group.position.copy(this.physics.position);

    advancedMusicSynth.playSong('boss');
  }

  public startEndlessMode() {
    this.isEndlessMode = true;
    this.isBossFight = false;
    this.isLevelFinished = false;

    if (!this.endlessRunner) {
      this.endlessRunner = new EndlessRunnerMode();
    } else {
      this.endlessRunner.reset();
    }

    const endlessLevel = this.endlessRunner.compileToLevelDef();
    if (this.currentWorld) {
      this.loadLevel(this.currentWorld, endlessLevel);
    }
    advancedMusicSynth.playSong('endless');
  }

  public requestJump() {
    this.physics.requestJump();
    this.blob.triggerStretch(1.35);
  }

  private finishLevel() {
    if (this.isLevelFinished || !this.currentLevel) return;
    this.isLevelFinished = true;

    soundManager.playVictory();

    // Calculate stars: 1 for finish, 1 for all star fragments, 1 for beating par time
    let starsEarned = 1;
    if (this.collectedStars.size >= this.currentLevel.stars.length) starsEarned++;
    if (this.levelTimer <= this.currentLevel.timePar) starsEarned++;

    this.callbacks.onLevelComplete({
      timeTaken: Math.round(this.levelTimer * 10) / 10,
      starsEarned,
      collectedCount: this.collectedStars.size,
    });
  }

  private onResize = () => {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public dispose() {
    cancelAnimationFrame(this.frameId);
    window.removeEventListener('resize', this.onResize);
    this.weather.dispose();
    if (this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
