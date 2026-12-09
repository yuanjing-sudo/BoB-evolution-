/**
 * Blob Evolution - Procedural 3D Enemy Manager
 * Spawns and animates 5 enemy archetypes with stomp & elemental counter defeats.
 */

import * as THREE from 'three';
import { EnemyDef, PhysicsModifiers } from '../types/game';
import { disposeObject3D } from './RendererHelpers';
import { ParticleSystemEngine } from './ParticleSystemEngine';
import { soundManager } from '../audio/soundManager';

interface LiveEnemy {
  def: EnemyDef;
  group: THREE.Group;
  origin: THREE.Vector3;
  pos: THREE.Vector3;
  radius: number;
  phase: number;
  defeated: boolean;
  respawnTimer: number;
}

export class EnemyManager {
  public group: THREE.Group;
  private enemies: LiveEnemy[] = [];
  private particles: ParticleSystemEngine;

  constructor(scene: THREE.Scene, particles: ParticleSystemEngine) {
    this.group = new THREE.Group();
    this.particles = particles;
    scene.add(this.group);
  }

  public loadEnemies(defs?: EnemyDef[]) {
    this.clear();
    if (!defs || defs.length === 0) return;

    for (const def of defs) {
      const meshGroup = this.buildEnemyMesh(def);
      meshGroup.position.set(def.position.x, def.position.y, def.position.z);
      this.group.add(meshGroup);
      this.enemies.push({
        def,
        group: meshGroup,
        origin: new THREE.Vector3(def.position.x, def.position.y, def.position.z),
        pos: new THREE.Vector3(def.position.x, def.position.y, def.position.z),
        radius: def.radius ?? 0.9,
        phase: Math.random() * Math.PI * 2,
        defeated: false,
        respawnTimer: 0,
      });
    }
  }

  private buildEnemyMesh(def: EnemyDef): THREE.Group {
    const g = new THREE.Group();
    switch (def.type) {
      case 'ember_wisp': {
        const core = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.65, 0),
          new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xef4444, emissiveIntensity: 0.9, roughness: 0.3 })
        );
        const halo = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        halo.name = 'halo';
        halo.rotation.x = Math.PI / 2;
        g.add(core, halo);
        break;
      }
      case 'frost_turret': {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 0.8, 6), new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.2 }));
        base.position.y = 0.4;
        const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 5), new THREE.MeshStandardMaterial({ color: 0xa5f3fc, emissive: 0x06b6d4, emissiveIntensity: 0.5 }));
        crystal.position.y = 1.2;
        g.add(base, crystal);
        break;
      }
      case 'volt_drone': {
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.2 }));
        const arcRing = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 8, 24), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.95 }));
        arcRing.name = 'arcRing';
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        eye.position.set(0, 0, 0.55);
        g.add(body, arcRing, eye);
        break;
      }
      case 'void_sentinel': {
        const monolith = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.6, 1.1), new THREE.MeshStandardMaterial({ color: 0x312e81, emissive: 0x7c3aed, emissiveIntensity: 0.7, metalness: 0.6 }));
        monolith.position.y = 0.8;
        const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xe11d48, emissiveIntensity: 0.9 }));
        crest.name = 'crest';
        crest.position.y = 1.95;
        g.add(monolith, crest);
        break;
      }
      default: {
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 14), new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0x9f1239, emissiveIntensity: 0.25, roughness: 0.3 }));
        body.scale.set(1.1, 0.85, 1.1);
        const eyeGeo = new THREE.SphereGeometry(0.14, 8, 8);
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        const lEye = new THREE.Mesh(eyeGeo, eyeMat);
        lEye.position.set(-0.26, 0.15, 0.65);
        const rEye = new THREE.Mesh(eyeGeo, eyeMat);
        rEye.position.set(0.26, 0.15, 0.65);
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.45, 6), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
        horn.position.set(0, 0.72, 0);
        g.add(body, lEye, rEye, horn);
        break;
      }
    }
    return g;
  }

  public update(
    delta: number,
    playerPos: THREE.Vector3,
    playerVel: THREE.Vector3,
    modifiers: PhysicsModifiers
  ): { hitPlayer: boolean; knockbackX: number; knockbackZ: number; defeatedCount: number } {
    let hitPlayer = false;
    let knockbackX = 0;
    let knockbackZ = 0;
    let defeatedCount = 0;

    for (const enemy of this.enemies) {
      if (enemy.defeated) {
        enemy.respawnTimer -= delta;
        if (enemy.respawnTimer <= 0) {
          enemy.defeated = false;
          enemy.group.visible = true;
          enemy.group.scale.setScalar(1);
        }
        continue;
      }

      const speed = enemy.def.speed ?? 1.8;
      enemy.phase += delta * speed;

      if (enemy.def.patrolDelta) {
        const wave = Math.sin(enemy.phase);
        enemy.pos.set(
          enemy.origin.x + enemy.def.patrolDelta.x * wave,
          enemy.origin.y + enemy.def.patrolDelta.y * wave,
          enemy.origin.z + enemy.def.patrolDelta.z * wave
        );
      } else {
        enemy.pos.y = enemy.origin.y + Math.sin(enemy.phase * 1.5) * 0.15;
      }
      enemy.group.position.copy(enemy.pos);

      const halo = enemy.group.getObjectByName('halo') || enemy.group.getObjectByName('arcRing') || enemy.group.getObjectByName('crest');
      if (halo) {
        halo.rotation.y += delta * 2.5;
        halo.rotation.z += delta * 1.8;
      }

      const dx = playerPos.x - enemy.pos.x;
      const dy = playerPos.y - enemy.pos.y;
      const dz = playerPos.z - enemy.pos.z;
      const distSq = dx * dx + dy * dy + dz * dz;
      const hitRadius = enemy.radius + 0.72;

      if (distSq < hitRadius * hitRadius) {
        const isStomp = playerVel.y < -2.5 && playerPos.y > enemy.pos.y + 0.35;
        const canBreak = modifiers.canBreakWeakWalls || modifiers.mass >= 2.5 || modifiers.acidDissolve;
        const counterFire = enemy.def.type === 'frost_turret' && modifiers.immuneToLava;
        const counterIce = enemy.def.type === 'ember_wisp' && modifiers.canSlideOnWater;
        const counterVolt = enemy.def.type === 'volt_drone' && (modifiers.powerCircuits || modifiers.reflectBeams);

        if (isStomp || canBreak || counterFire || counterIce || counterVolt) {
          enemy.defeated = true;
          enemy.respawnTimer = 8.0;
          enemy.group.visible = false;
          defeatedCount++;
          soundManager.playBreak();
          this.particles.emitBurst(enemy.pos, 0xfbbf24, 24, 7.0);
          playerVel.y = Math.max(playerVel.y, 11.0);
        } else if ((enemy.def.type === 'ember_wisp' && modifiers.immuneToLava) || modifiers.phaseShift) {
          continue;
        } else {
          const invLen = 1 / Math.max(0.01, Math.hypot(dx, dz));
          knockbackX = dx * invLen * 12;
          knockbackZ = dz * invLen * 12;
          hitPlayer = true;
        }
      }
    }

    return { hitPlayer, knockbackX, knockbackZ, defeatedCount };
  }

  public clear() {
    for (const e of this.enemies) {
      this.group.remove(e.group);
      disposeObject3D(e.group);
    }
    this.enemies = [];
  }

  public dispose() {
    this.clear();
    this.group.parent?.remove(this.group);
  }
}
