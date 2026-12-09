/**
 * Blob Evolution - Physics and Collision Engine
 * Swept AABB collisions, coyote time, jump buffering, moving platform carry kinematics,
 * smooth door open progress, destructibles, switches/crates/teleporters, mutators, and weather.
 */

import * as THREE from 'three';
import { PhysicsModifiers, LevelDef, MechanismDef } from '../types/game';
import { DailyMutator } from '../gameplay/DailyChallengeManager';
import { soundManager } from '../audio/soundManager';

export interface CollisionResult {
  isGrounded: boolean;
  hitWall: boolean;
  wallNormal: THREE.Vector3;
  onHazard: boolean;
  hazardType?: string;
  isSquishy: boolean;
  squishyBounce: number;
  teleportedTo?: THREE.Vector3;
  hitSpringPad?: boolean;
}

export class PhysicsEngine {
  public position: THREE.Vector3 = new THREE.Vector3();
  public velocity: THREE.Vector3 = new THREE.Vector3();
  public acceleration: THREE.Vector3 = new THREE.Vector3();
  public radius: THREE.Vector3 = new THREE.Vector3(0.7, 0.7, 0.7);

  public isGrounded = false;
  private coyoteTime = 0;
  private jumpBufferTime = 0;
  private teleportCooldown = 0;
  public glideAirTimer = 0;

  private prevPlatformPositions: Map<string, THREE.Vector3> = new Map();
  private standingPlatformId: string | null = null;

  public activeMutator: DailyMutator | null = null;
  public weatherFrictionMult = 1.0;

  public reset(startPos: { x: number; y: number; z: number }) {
    this.position.set(startPos.x, startPos.y, startPos.z);
    this.velocity.set(0, 0, 0);
    this.acceleration.set(0, 0, 0);
    this.isGrounded = false;
    this.coyoteTime = 0;
    this.jumpBufferTime = 0;
    this.teleportCooldown = 0;
    this.glideAirTimer = 0;
    this.standingPlatformId = null;
    this.prevPlatformPositions.clear();
  }

  public step(
    delta: number,
    inputDir: { x: number; z: number },
    isJumpHeld: boolean,
    modifiers: PhysicsModifiers,
    level: LevelDef,
    platformGroups: Map<string, THREE.Group>,
    doors: THREE.Mesh[],
    destructibles: THREE.Group[],
    mechanisms: THREE.Group[],
    onMechanismActivated: (mechId: string) => void,
    onDestructibleBroken: (destId: string, type: string) => void,
    windForce?: THREE.Vector3
  ): CollisionResult {
    if (this.teleportCooldown > 0) this.teleportCooldown -= delta;

    // Carry grounded blob with moving platform
    if (this.isGrounded && this.standingPlatformId) {
      const platGroup = platformGroups.get(this.standingPlatformId);
      const prevPos = this.prevPlatformPositions.get(this.standingPlatformId);
      if (platGroup && prevPos) {
        this.position.x += platGroup.position.x - prevPos.x;
        this.position.y += platGroup.position.y - prevPos.y;
        this.position.z += platGroup.position.z - prevPos.z;
      }
    }

    const mutSpeed = this.activeMutator?.speedMult ?? 1.0;
    const mutGrav = this.activeMutator?.gravityMult ?? 1.0;
    const mutFric = this.activeMutator?.frictionMult ?? 1.0;
    const mutBounce = this.activeMutator?.bounceMult ?? 1.0;

    // Horizontal Movement
    const baseSpeed = 16.0 * modifiers.speedMultiplier * mutSpeed;
    const targetVelX = inputDir.x * baseSpeed;
    const targetVelZ = inputDir.z * baseSpeed;
    const effectiveFriction = this.isGrounded
      ? THREE.MathUtils.clamp(modifiers.friction * mutFric * this.weatherFrictionMult, 0.015, 0.98)
      : 0.94;
    const blend = 1 - Math.pow(1 - effectiveFriction, delta * 30);
    this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, targetVelX, blend);
    this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, targetVelZ, blend);

    // Physical Wind Force
    if (windForce && (windForce.x !== 0 || windForce.y !== 0 || windForce.z !== 0)) {
      let pushF = 1.0;
      let liftF = 1.0;
      if (modifiers.mass >= 3.0) {
        pushF = 0.05;
        liftF = 0.0;
      } else if (modifiers.gravityScale < 0.6 || modifiers.glideFactor > 0) {
        pushF = 2.0;
        liftF = 2.2;
      }
      this.velocity.x += windForce.x * pushF * delta;
      this.velocity.z += windForce.z * pushF * delta;
      if (windForce.y > 0) this.velocity.y += windForce.y * liftF * delta;
    }

    // Gravity & Gliding
    let gravity = -32.0 * modifiers.gravityScale * mutGrav;
    if (modifiers.glideFactor > 0 && isJumpHeld && this.velocity.y < 0) {
      gravity *= 1 - modifiers.glideFactor;
      if (this.velocity.y < -3.0) this.velocity.y = -3.0;
      this.glideAirTimer += delta;
    } else if (this.isGrounded) {
      this.glideAirTimer = 0;
    }
    this.velocity.y += gravity * delta;

    // Coyote time & Jump buffer
    if (this.isGrounded) this.coyoteTime = 0.15;
    else this.coyoteTime -= delta;

    if (this.jumpBufferTime > 0) {
      this.jumpBufferTime -= delta;
      if (this.coyoteTime > 0) {
        this.velocity.y = modifiers.jumpForce;
        this.isGrounded = false;
        this.standingPlatformId = null;
        this.coyoteTime = 0;
        this.jumpBufferTime = 0;
      }
    }

    const nextPos = this.position.clone().addScaledVector(this.velocity, delta);
    let groundedThisFrame = false;
    let newStandingId: string | null = null;
    let hitWall = false;
    const wallNormal = new THREE.Vector3();
    let onHazard = false;
    let hazardType: string | undefined;
    let isSquishyThisFrame = false;
    let currentSquishyBounce = 1.5;
    let teleportedTo: THREE.Vector3 | undefined;
    let hitSpringPad = false;
    const effectiveBounciness = Math.min(0.98, modifiers.bounciness * mutBounce);

    // Platforms
    for (const plat of level.platforms) {
      const liveGroup = platformGroups.get(plat.id);
      const px = liveGroup ? liveGroup.position.x : plat.position.x;
      const py = liveGroup ? liveGroup.position.y : plat.position.y;
      const pz = liveGroup ? liveGroup.position.z : plat.position.z;

      if (liveGroup) {
        let pStored = this.prevPlatformPositions.get(plat.id);
        if (!pStored) {
          pStored = new THREE.Vector3();
          this.prevPlatformPositions.set(plat.id, pStored);
        }
        pStored.set(px, py, pz);
      }

      const hx = plat.size.x / 2;
      const hy = plat.size.y / 2;
      const hz = plat.size.z / 2;
      const minX = px - hx;
      const maxX = px + hx;
      const minY = py - hy;
      const maxY = py + hy;
      const minZ = pz - hz;
      const maxZ = pz + hz;

      if (nextPos.x + this.radius.x > minX && nextPos.x - this.radius.x < maxX && nextPos.z + this.radius.z > minZ && nextPos.z - this.radius.z < maxZ) {
        if (this.position.y - this.radius.y >= maxY - 0.35 && nextPos.y - this.radius.y <= maxY) {
          nextPos.y = maxY + this.radius.y;
          groundedThisFrame = true;
          newStandingId = plat.id;

          if (plat.isSquishy || plat.materialType === 'squishy') {
            isSquishyThisFrame = true;
            currentSquishyBounce = plat.squishyBounce || 1.6;
            if (isJumpHeld) {
              this.velocity.y = Math.max(modifiers.jumpForce * currentSquishyBounce, 20.5);
              groundedThisFrame = false;
              newStandingId = null;
              soundManager.playBounce();
            } else if (this.velocity.y < -3.0) {
              this.velocity.y = Math.max(-this.velocity.y * 0.72 * currentSquishyBounce, 9.0);
              groundedThisFrame = false;
              newStandingId = null;
              soundManager.playBounce();
            } else {
              this.velocity.y = 0;
            }
          } else if (plat.materialType === 'bouncy' || effectiveBounciness > 0.4) {
            if (this.velocity.y < -2.5) {
              this.velocity.y = -this.velocity.y * Math.max(0.7, effectiveBounciness);
              soundManager.playBounce();
            } else {
              this.velocity.y = 0;
            }
          } else {
            this.velocity.y = 0;
          }

          if (plat.materialType === 'conveyor' && plat.conveyorVelocity) {
            this.velocity.x += plat.conveyorVelocity.x * delta * 8;
            this.velocity.z += plat.conveyorVelocity.z * delta * 8;
          }

          if (plat.isHazard || plat.materialType === 'lava' || plat.materialType === 'water') {
            const hType = plat.hazardType || (plat.materialType === 'lava' ? 'lava' : plat.materialType === 'water' ? 'water' : undefined);
            if (hType === 'lava' && !modifiers.immuneToLava) {
              onHazard = true;
              hazardType = 'lava';
            } else if (hType === 'water' && !modifiers.canSlideOnWater) {
              onHazard = true;
              hazardType = 'water';
            } else if ((hType === 'spikes' || hType === 'void_acid') && !modifiers.phaseShift) {
              onHazard = true;
              hazardType = hType;
            }
          }
        } else if (this.position.y + this.radius.y <= minY + 0.3 && nextPos.y + this.radius.y >= minY) {
          nextPos.y = minY - this.radius.y;
          if (this.velocity.y > 0) this.velocity.y = 0;
        }
      }

      if (nextPos.y + this.radius.y > minY + 0.08 && nextPos.y - this.radius.y < maxY - 0.08) {
        if (this.position.z + this.radius.z > minZ && this.position.z - this.radius.z < maxZ) {
          if (this.position.x + this.radius.x <= minX + 0.08 && nextPos.x + this.radius.x > minX) {
            nextPos.x = minX - this.radius.x;
            this.velocity.x = modifiers.wallBounce ? -Math.max(Math.abs(this.velocity.x), 8) * Math.min(1.05, effectiveBounciness * 1.1) : 0;
            if (modifiers.wallBounce) soundManager.playBounce();
            hitWall = true;
            wallNormal.set(-1, 0, 0);
          } else if (this.position.x - this.radius.x >= maxX - 0.08 && nextPos.x - this.radius.x < maxX) {
            nextPos.x = maxX + this.radius.x;
            this.velocity.x = modifiers.wallBounce ? Math.max(Math.abs(this.velocity.x), 8) * Math.min(1.05, effectiveBounciness * 1.1) : 0;
            if (modifiers.wallBounce) soundManager.playBounce();
            hitWall = true;
            wallNormal.set(1, 0, 0);
          }
        }
        if (this.position.x + this.radius.x > minX && this.position.x - this.radius.x < maxX) {
          if (this.position.z + this.radius.z <= minZ + 0.08 && nextPos.z + this.radius.z > minZ) {
            nextPos.z = minZ - this.radius.z;
            this.velocity.z = modifiers.wallBounce ? -Math.max(Math.abs(this.velocity.z), 8) * Math.min(1.05, effectiveBounciness * 1.1) : 0;
            if (modifiers.wallBounce) soundManager.playBounce();
            hitWall = true;
            wallNormal.set(0, 0, -1);
          } else if (this.position.z - this.radius.z >= maxZ - 0.08 && nextPos.z - this.radius.z < maxZ) {
            nextPos.z = maxZ + this.radius.z;
            this.velocity.z = modifiers.wallBounce ? Math.max(Math.abs(this.velocity.z), 8) * Math.min(1.05, effectiveBounciness * 1.1) : 0;
            if (modifiers.wallBounce) soundManager.playBounce();
            hitWall = true;
            wallNormal.set(0, 0, 1);
          }
        }
      }
    }

    // Doors
    for (const doorMesh of doors) {
      if (doorMesh.userData.openProgress >= 0.85) continue;
      const pos = doorMesh.position;
      const size = (doorMesh.geometry as THREE.BoxGeometry).parameters;
      const hx = size.width / 2;
      const hy = size.height / 2;
      const hz = size.depth / 2;
      if (
        nextPos.x + this.radius.x > pos.x - hx && nextPos.x - this.radius.x < pos.x + hx &&
        nextPos.y + this.radius.y > pos.y - hy && nextPos.y - this.radius.y < pos.y + hy &&
        nextPos.z + this.radius.z > pos.z - hz && nextPos.z - this.radius.z < pos.z + hz
      ) {
        if (modifiers.phaseShift) continue;
        nextPos.x = this.position.x;
        nextPos.z = this.position.z;
        this.velocity.x = 0;
        this.velocity.z = 0;
        hitWall = true;
      }
    }

    // Destructibles
    for (const destGroup of destructibles) {
      if (destGroup.userData.broken) continue;
      const pos = destGroup.position;
      const destType = (destGroup.userData.type as string) || 'cracked_stone';
      const mainBox = destGroup.getObjectByName('mainBox') as THREE.Mesh;
      if (!mainBox) continue;
      const size = (mainBox.geometry as THREE.BoxGeometry).parameters;
      const hx = size.width / 2;
      const hz = size.depth / 2;
      if (
        nextPos.x + this.radius.x > pos.x - hx && nextPos.x - this.radius.x < pos.x + hx &&
        nextPos.y + this.radius.y > pos.y && nextPos.y - this.radius.y < pos.y + size.height &&
        nextPos.z + this.radius.z > pos.z - hz && nextPos.z - this.radius.z < pos.z + hz
      ) {
        const isIce = destType === 'ice';
        const isReinforced = destType === 'reinforced_metal';
        const canBreak =
          (isIce && (modifiers.immuneToLava || modifiers.canBreakWeakWalls)) ||
          (!isIce && !isReinforced && (modifiers.canBreakWeakWalls || modifiers.acidDissolve)) ||
          (isReinforced && (modifiers.mass >= 3.8 || modifiers.acidDissolve));

        if (canBreak) {
          destGroup.userData.broken = true;
          destGroup.visible = false;
          soundManager.playBreak();
          onDestructibleBroken(destGroup.userData.id, destType);
        } else {
          nextPos.x = this.position.x;
          nextPos.z = this.position.z;
          this.velocity.x = 0;
          this.velocity.z = 0;
          hitWall = true;
        }
      }
    }

    // Mechanisms
    for (const mechGroup of mechanisms) {
      const type = mechGroup.userData.type as MechanismDef['type'];
      const pos = mechGroup.position;

      if (type === 'pressure_plate') {
        const distSq = (nextPos.x - pos.x) ** 2 + (nextPos.z - pos.z) ** 2;
        const reqMass = mechGroup.userData.requiredMass ?? 2.0;
        let crateOnPlate = false;
        for (const other of mechanisms) {
          if (other.userData.type === 'metal_crate') {
            if ((other.position.x - pos.x) ** 2 + (other.position.z - pos.z) ** 2 < 2.2) crateOnPlate = true;
          }
        }
        const pad = mechGroup.getObjectByName('pressurePad');
        if ((distSq < 2.2 && Math.abs(nextPos.y - (pos.y + 0.5)) < 1.2) || crateOnPlate) {
          if (pad) pad.position.y = 0.05;
          if (modifiers.mass >= reqMass || crateOnPlate) onMechanismActivated(mechGroup.userData.id);
        } else if (pad) {
          pad.position.y = 0.2;
        }
      } else if (type === 'electric_switch') {
        if ((nextPos.x - pos.x) ** 2 + (nextPos.z - pos.z) ** 2 < 4.5 && Math.abs(nextPos.y - pos.y) < 2.6 && modifiers.powerCircuits) {
          const orb = mechGroup.getObjectByName('switchOrb') as THREE.Mesh;
          if (orb) (orb.material as THREE.MeshStandardMaterial).color.setHex(0x22c55e);
          onMechanismActivated(mechGroup.userData.id);
        }
      } else if (type === 'heat_switch') {
        if ((nextPos.x - pos.x) ** 2 + (nextPos.z - pos.z) ** 2 < 4.5 && Math.abs(nextPos.y - pos.y) < 2.6 && modifiers.immuneToLava) {
          const orb = mechGroup.getObjectByName('heatOrb') as THREE.Mesh;
          if (orb) (orb.material as THREE.MeshStandardMaterial).color.setHex(0xfef08a);
          onMechanismActivated(mechGroup.userData.id);
        }
      } else if (type === 'magnetic_switch') {
        if ((nextPos.x - pos.x) ** 2 + (nextPos.z - pos.z) ** 2 < 8.0 && Math.abs(nextPos.y - pos.y) < 3.0 && modifiers.attractMetal) {
          const ring = mechGroup.getObjectByName('magRing') as THREE.Mesh;
          if (ring) {
            (ring.material as THREE.MeshStandardMaterial).color.setHex(0x22d3ee);
            ring.rotation.y += delta * 6;
          }
          onMechanismActivated(mechGroup.userData.id);
        }
      } else if (type === 'wind_vent') {
        if ((nextPos.x - pos.x) ** 2 + (nextPos.z - pos.z) ** 2 < 4.5 && nextPos.y > pos.y - 0.5 && nextPos.y < pos.y + 9.0) {
          if (modifiers.glideFactor > 0 || modifiers.gravityScale < 0.6) {
            this.velocity.y = Math.max(this.velocity.y + 48.0 * delta, 13.5);
          }
        }
      } else if (type === 'spring_pad') {
        if ((nextPos.x - pos.x) ** 2 + (nextPos.z - pos.z) ** 2 < 2.2 && Math.abs(nextPos.y - (pos.y + 0.6)) < 1.1) {
          this.velocity.y = Math.max(22.0, modifiers.jumpForce * 1.45);
          groundedThisFrame = false;
          newStandingId = null;
          hitSpringPad = true;
          soundManager.playBounce();
        }
      } else if (type === 'teleporter' && this.teleportCooldown <= 0) {
        const tp = mechGroup.userData.targetPosition;
        if (tp && (nextPos.x - pos.x) ** 2 + (nextPos.z - pos.z) ** 2 < 2.0 && Math.abs(nextPos.y - (pos.y + 0.7)) < 1.4) {
          nextPos.set(tp.x, tp.y + 1.0, tp.z);
          this.velocity.set(0, 4, 0);
          this.teleportCooldown = 1.2;
          teleportedTo = new THREE.Vector3(tp.x, tp.y + 1.0, tp.z);
          soundManager.playActivate();
        }
      } else if (type === 'metal_crate' && modifiers.attractMetal) {
        const dx = nextPos.x - pos.x;
        const dz = nextPos.z - pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 1.6 && dist < (modifiers.magnetRange ?? 10.0)) {
          pos.x += (dx / dist) * delta * 5.0;
          pos.z += (dz / dist) * delta * 5.0;
        }
      }
    }

    this.position.copy(nextPos);
    this.isGrounded = groundedThisFrame;
    this.standingPlatformId = newStandingId;

    return {
      isGrounded: this.isGrounded,
      hitWall,
      wallNormal,
      onHazard,
      hazardType,
      isSquishy: isSquishyThisFrame,
      squishyBounce: currentSquishyBounce,
      teleportedTo,
      hitSpringPad,
    };
  }

  public requestJump() {
    this.jumpBufferTime = 0.18;
  }
}
