/**
 * Blob Evolution - Multi-Phase Boss Fight Controller
 * Coordinates boss attack telegraphs (shockwave rings, meteor rains, blitz charges, cyclones),
 * corner pylon overload vulnerability triggers, strike damage, and defeat choreography.
 */

import * as THREE from 'three';
import { BossDef, BossPhase } from '../data/bosses';
import { BossActor } from './BossActor';
import { ParticleSystemEngine } from './ParticleSystemEngine';
import { PhysicsModifiers } from '../types/game';
import { soundManager } from '../audio/soundManager';

export interface BossHudStatus {
  name: string;
  title: string;
  currentHealth: number;
  maxHealth: number;
  phase: number;
  state: 'idle' | 'warning' | 'attacking' | 'vulnerable' | 'defeated';
  activeAttackName: string;
  hint: string;
}

interface TelegraphHazard {
  kind: 'shockwave' | 'rain';
  markerMesh: THREE.Mesh;
  boltMesh?: THREE.Mesh;
  timer: number;
  duration: number;
  maxRadius: number;
  impacted: boolean;
}

export class BossFightController {
  private scene: THREE.Scene;
  private particles: ParticleSystemEngine;
  public bossActor: BossActor;
  public bossDef: BossDef;

  private phaseIdx = 0;
  private aiState: 'idle' | 'warning' | 'attacking' | 'vulnerable' | 'defeated' = 'idle';
  private stateTimer = 2.0;
  private attackCooldown = 2.2;
  private activeHazards: TelegraphHazard[] = [];
  private chargeDir = new THREE.Vector3();
  private chargeOrigin = new THREE.Vector3(0, 0.8, 0);
  private damageLockout = 0;

  public onStatusChange?: (status: BossHudStatus) => void;
  public onBossDefeated?: (bossId: string) => void;
  public onPlayerHit?: (knockbackX: number, knockbackZ: number) => void;

  constructor(scene: THREE.Scene, bossDef: BossDef, particles: ParticleSystemEngine) {
    this.scene = scene;
    this.bossDef = bossDef;
    this.particles = particles;
    this.bossActor = new BossActor(bossDef);
    this.bossActor.group.position.set(0, 0.8, 0);
    this.scene.add(this.bossActor.group);

    this.emitStatus();
  }

  private getCurrentPhase(): BossPhase {
    const idx = Math.min(this.phaseIdx, this.bossDef.phases.length - 1);
    return this.bossDef.phases[idx];
  }

  private emitStatus() {
    const phase = this.getCurrentPhase();
    const atk = phase.attacks[0];
    this.onStatusChange?.({
      name: this.bossDef.name,
      title: this.bossDef.title,
      currentHealth: this.bossActor.currentHealth,
      maxHealth: this.bossDef.maxHealth,
      phase: phase.phase,
      state: this.aiState,
      activeAttackName: atk?.name || 'Guard',
      hint: this.aiState === 'vulnerable' ? 'CORE EXPOSED — Rush and strike the glowing green boss!' : this.bossDef.weaknessHint,
    });
  }

  public triggerVulnerabilityFromPylon() {
    if (this.aiState === 'defeated' || this.aiState === 'vulnerable') return;
    this.clearHazards();
    this.aiState = 'vulnerable';
    this.stateTimer = 6.0;
    this.bossActor.setVulnerable(true);
    this.particles.emitBurst(this.bossActor.group.position, 0x22c55e, 32, 8.0);
    this.particles.spawnShockwave(this.bossActor.group.position, 0x22c55e, 7.5);
    soundManager.playActivate();
    this.emitStatus();
  }

  private spawnAttackHazards(playerPos: THREE.Vector3) {
    const phase = this.getCurrentPhase();
    const atk = phase.attacks[0];
    if (!atk) return;

    if (atk.attackKind === 'shockwave') {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.6, 1.4, 36),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(this.bossDef.emissiveColor), side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(this.bossActor.group.position.x, 1.05, this.bossActor.group.position.z);
      this.scene.add(ring);
      this.activeHazards.push({
        kind: 'shockwave',
        markerMesh: ring,
        timer: 0,
        duration: atk.duration,
        maxRadius: Math.min(this.bossDef.arenaSize.x, this.bossDef.arenaSize.z) * 0.45,
        impacted: false,
      });
    } else if (atk.attackKind === 'rain') {
      const count = 4 + phase.phase;
      for (let i = 0; i < count; i++) {
        const tx = i === 0 ? playerPos.x : (Math.random() - 0.5) * (this.bossDef.arenaSize.x * 0.65);
        const tz = i === 0 ? playerPos.z : (Math.random() - 0.5) * (this.bossDef.arenaSize.z * 0.65);
        const targetDisc = new THREE.Mesh(
          new THREE.CircleGeometry(2.1, 20),
          new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.45 })
        );
        targetDisc.rotation.x = -Math.PI / 2;
        targetDisc.position.set(tx, 0.92, tz);

        const bolt = new THREE.Mesh(
          new THREE.ConeGeometry(0.85, 2.4, 6),
          new THREE.MeshStandardMaterial({ color: new THREE.Color(this.bossDef.color), emissive: new THREE.Color(this.bossDef.emissiveColor), emissiveIntensity: 0.8 })
        );
        bolt.rotation.x = Math.PI;
        bolt.position.set(tx, 14, tz);

        this.scene.add(targetDisc, bolt);
        this.activeHazards.push({
          kind: 'rain',
          markerMesh: targetDisc,
          boltMesh: bolt,
          timer: 0,
          duration: atk.duration,
          maxRadius: 2.2,
          impacted: false,
        });
      }
    } else if (atk.attackKind === 'charge') {
      this.chargeOrigin.copy(this.bossActor.group.position);
      this.chargeDir.set(playerPos.x - this.chargeOrigin.x, 0, playerPos.z - this.chargeOrigin.z);
      if (this.chargeDir.lengthSq() < 0.01) this.chargeDir.set(0, 0, 1);
      this.chargeDir.normalize();
    }
  }

  public update(delta: number, playerPos: THREE.Vector3, playerVel: THREE.Vector3, modifiers: PhysicsModifiers) {
    if (this.damageLockout > 0) this.damageLockout -= delta;
    this.bossActor.update(delta, playerPos);

    if (this.aiState === 'defeated') return;

    const phase = this.getCurrentPhase();
    const atk = phase.attacks[0];

    this.stateTimer -= delta;

    switch (this.aiState) {
      case 'idle': {
        this.bossActor.group.position.x = THREE.MathUtils.lerp(this.bossActor.group.position.x, 0, delta * 2.5);
        this.bossActor.group.position.z = THREE.MathUtils.lerp(this.bossActor.group.position.z, 0, delta * 2.5);
        if (this.stateTimer <= 0) {
          this.aiState = 'warning';
          this.stateTimer = atk?.warningDuration || 1.2;
          this.bossActor.state = 'charging';
          this.emitStatus();
        }
        break;
      }
      case 'warning': {
        if (this.stateTimer <= 0) {
          this.aiState = 'attacking';
          this.stateTimer = atk?.duration || 1.5;
          this.bossActor.state = 'attacking';
          this.spawnAttackHazards(playerPos);
          this.emitStatus();
        }
        break;
      }
      case 'attacking': {
        if (atk?.attackKind === 'charge') {
          this.bossActor.group.position.addScaledVector(this.chargeDir, delta * 14.5);
          const halfX = this.bossDef.arenaSize.x * 0.36;
          const halfZ = this.bossDef.arenaSize.z * 0.36;
          this.bossActor.group.position.x = THREE.MathUtils.clamp(this.bossActor.group.position.x, -halfX, halfX);
          this.bossActor.group.position.z = THREE.MathUtils.clamp(this.bossActor.group.position.z, -halfZ, halfZ);
        } else if (atk?.attackKind === 'cyclone') {
          if (modifiers.mass < 3.0) {
            const dx = playerPos.x - this.bossActor.group.position.x;
            const dz = playerPos.z - this.bossActor.group.position.z;
            const len = Math.max(0.5, Math.hypot(dx, dz));
            playerVel.x += (dx / len) * delta * 14;
            playerVel.z += (dz / len) * delta * 14;
          }
        }

        if (this.stateTimer <= 0) {
          this.clearHazards();
          this.aiState = 'vulnerable';
          this.stateTimer = 4.6;
          this.bossActor.setVulnerable(true);
          this.emitStatus();
        }
        break;
      }
      case 'vulnerable': {
        if (this.stateTimer <= 0) {
          this.bossActor.setVulnerable(false);
          this.bossActor.state = 'idle';
          this.aiState = 'idle';
          this.stateTimer = this.attackCooldown;
          this.emitStatus();
        }
        break;
      }
    }

    // Update live hazards
    for (const h of this.activeHazards) {
      h.timer += delta;
      const pct = Math.min(1, h.timer / Math.max(0.1, h.duration));
      if (h.kind === 'shockwave') {
        const currentR = 1.0 + pct * h.maxRadius;
        h.markerMesh.scale.set(currentR, currentR, 1);
        const distXZ = Math.hypot(
          playerPos.x - h.markerMesh.position.x,
          playerPos.z - h.markerMesh.position.z
        );
        if (Math.abs(distXZ - currentR) < 1.3 && playerPos.y < 2.2 && !modifiers.phaseShift) {
          const dx = playerPos.x - h.markerMesh.position.x;
          const dz = playerPos.z - h.markerMesh.position.z;
          const inv = 1 / Math.max(0.1, distXZ);
          this.onPlayerHit?.(dx * inv * 14, dz * inv * 14);
        }
      } else if (h.kind === 'rain' && h.boltMesh) {
        h.boltMesh.position.y = THREE.MathUtils.lerp(14, 1.3, pct);
        if (pct >= 0.92 && !h.impacted) {
          h.impacted = true;
          this.particles.emitBurst(h.markerMesh.position, 0xf97316, 16, 6.0);
          const distXZ = Math.hypot(
            playerPos.x - h.markerMesh.position.x,
            playerPos.z - h.markerMesh.position.z
          );
          if (distXZ < h.maxRadius && playerPos.y < 2.5 && !modifiers.immuneToLava && !modifiers.phaseShift) {
            const dx = playerPos.x - h.markerMesh.position.x;
            const dz = playerPos.z - h.markerMesh.position.z;
            const inv = 1 / Math.max(0.1, distXZ);
            this.onPlayerHit?.(dx * inv * 12, dz * inv * 12);
          }
        }
      }
    }

    // Player vs Boss Core Contact
    const distToBoss = Math.hypot(
      playerPos.x - this.bossActor.group.position.x,
      playerPos.z - this.bossActor.group.position.z
    );
    if (distToBoss < 3.4 && playerPos.y < 5.0 && this.damageLockout <= 0) {
      if (this.bossActor.isVulnerable) {
        this.damageLockout = 1.0;
        const dx = playerPos.x - this.bossActor.group.position.x;
        const dz = playerPos.z - this.bossActor.group.position.z;
        const inv = 1 / Math.max(0.1, distToBoss);
        playerVel.set(dx * inv * 14, 12.5, dz * inv * 14);

        const defeated = this.bossActor.takeDamage();
        this.particles.emitBurst(this.bossActor.group.position, 0xfacc15, 36, 9.0);
        this.particles.spawnShockwave(this.bossActor.group.position, 0xfacc15, 8.0);
        soundManager.playBreak();

        if (defeated) {
          this.clearHazards();
          this.aiState = 'defeated';
          this.bossActor.setVulnerable(false);
          this.emitStatus();
          soundManager.playVictory();
          this.onBossDefeated?.(this.bossDef.id);
        } else {
          this.phaseIdx = Math.min(this.phaseIdx + 1, this.bossDef.phases.length - 1);
          this.bossActor.setVulnerable(false);
          this.aiState = 'idle';
          this.stateTimer = 1.4;
          this.emitStatus();
        }
      } else if (this.aiState === 'attacking' && !modifiers.phaseShift) {
        const dx = playerPos.x - this.bossActor.group.position.x;
        const dz = playerPos.z - this.bossActor.group.position.z;
        const inv = 1 / Math.max(0.1, distToBoss);
        this.onPlayerHit?.(dx * inv * 14, dz * inv * 14);
      }
    }
  }

  private clearHazards() {
    for (const h of this.activeHazards) {
      this.scene.remove(h.markerMesh);
      h.markerMesh.geometry.dispose();
      (h.markerMesh.material as THREE.Material).dispose();
      if (h.boltMesh) {
        this.scene.remove(h.boltMesh);
        h.boltMesh.geometry.dispose();
        (h.boltMesh.material as THREE.Material).dispose();
      }
    }
    this.activeHazards = [];
  }

  public dispose() {
    this.clearHazards();
    this.bossActor.dispose();
  }
}
