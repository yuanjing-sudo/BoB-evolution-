/**
 * Blob Evolution - Physics and Collision Engine
 * Handles smooth arcade momentum, variable jump, ground friction, wall bouncing,
 * AABB swept collision, destructibles, mechanisms, and hazard reactions.
 */

import * as THREE from 'three';
import { PhysicsModifiers, LevelDef, MechanismDef, DestructibleDef, DoorDef, PlatformDef } from '../types/game';
import { soundManager } from '../audio/soundManager';

export interface CollisionResult {
  isGrounded: boolean;
  hitWall: boolean;
  wallNormal: THREE.Vector3;
  onHazard: boolean;
  hazardType?: string;
  isSquishy: boolean;
  squishyBounce: number;
}

export class PhysicsEngine {
  public position: THREE.Vector3 = new THREE.Vector3();
  public velocity: THREE.Vector3 = new THREE.Vector3();
  public acceleration: THREE.Vector3 = new THREE.Vector3();
  public radius: THREE.Vector3 = new THREE.Vector3(0.7, 0.7, 0.7); // Blob collision extents

  // Jump buffer and coyote time
  public isGrounded: boolean = false;
  private coyoteTime: number = 0;
  private jumpBufferTime: number = 0;

  // Shattered chunk particles
  public shatteredChunks: THREE.Mesh[] = [];

  constructor() {}

  public reset(startPos: { x: number; y: number; z: number }) {
    this.position.set(startPos.x, startPos.y, startPos.z);
    this.velocity.set(0, 0, 0);
    this.acceleration.set(0, 0, 0);
    this.isGrounded = false;
    this.coyoteTime = 0;
    this.jumpBufferTime = 0;
  }

  public step(
    delta: number,
    inputDir: { x: number; z: number },
    isJumpHeld: boolean,
    modifiers: PhysicsModifiers,
    level: LevelDef,
    doors: THREE.Mesh[],
    destructibles: THREE.Group[],
    mechanisms: THREE.Group[],
    onMechanismActivated: (mechId: string) => void,
    onDestructibleBroken: (destId: string) => void,
    windForce?: THREE.Vector3
  ): CollisionResult {
    // 1. Horizontal Movement & Acceleration
    const baseSpeed = 16.0 * modifiers.speedMultiplier;
    const targetVelX = inputDir.x * baseSpeed;
    const targetVelZ = inputDir.z * baseSpeed;

    // Apply friction and responsiveness
    const frictionFactor = this.isGrounded ? modifiers.friction : 0.95;
    this.velocity.x = THREE.MathUtils.lerp(this.velocity.x, targetVelX, 1 - Math.pow(1 - frictionFactor, delta * 30));
    this.velocity.z = THREE.MathUtils.lerp(this.velocity.z, targetVelZ, 1 - Math.pow(1 - frictionFactor, delta * 30));

    // 1b. Apply Physical Wind Force from World-Aware WeatherManager
    if (windForce && (windForce.x !== 0 || windForce.y !== 0 || windForce.z !== 0)) {
      let windPushFactor = 1.0;
      let windLiftFactor = 1.0;

      if (modifiers.mass >= 3.0) {
        // Heavy Metal / Titan Smash: Heavy mass anchors to ground, immune to wind gusts!
        windPushFactor = 0.05;
        windLiftFactor = 0.0;
      } else if (modifiers.gravityScale < 0.6 || modifiers.glideFactor > 0) {
        // Feather / Sky Glider: High aerodynamic lift, pushed strongly by winds and lifted by thermals!
        windPushFactor = 2.0;
        windLiftFactor = 2.2;
      } else if (modifiers.friction < 0.2) {
        // Ice: Low friction causes slippery drift with crosswinds
        windPushFactor = 1.5;
      }

      this.velocity.x += windForce.x * windPushFactor * delta;
      this.velocity.z += windForce.z * windPushFactor * delta;
      if (windForce.y > 0) {
        this.velocity.y += windForce.y * windLiftFactor * delta;
      }
    }

    // 2. Gravity & Gliding
    let gravity = -32.0 * modifiers.gravityScale;
    if (modifiers.glideFactor > 0 && isJumpHeld && this.velocity.y < 0) {
      // Gentle glide descent
      gravity *= (1 - modifiers.glideFactor);
      if (this.velocity.y < -3.0) {
        this.velocity.y = -3.0; // Terminal gliding velocity
      }
    }
    this.velocity.y += gravity * delta;

    // 3. Coyote time & Jump buffer
    if (this.isGrounded) {
      this.coyoteTime = 0.15; // 150ms buffer
    } else {
      this.coyoteTime -= delta;
    }

    if (this.jumpBufferTime > 0) {
      this.jumpBufferTime -= delta;
      if (this.coyoteTime > 0) {
        this.velocity.y = modifiers.jumpForce;
        this.isGrounded = false;
        this.coyoteTime = 0;
        this.jumpBufferTime = 0;
      }
    }

    // 4. Swept AABB Collision Resolution against Platforms & Doors
    const nextPos = this.position.clone().add(this.velocity.clone().multiplyScalar(delta));
    let groundedThisFrame = false;
    let hitWall = false;
    const wallNormal = new THREE.Vector3();
    let onHazard = false;
    let hazardType: string | undefined = undefined;
    let isSquishyThisFrame = false;
    let currentSquishyBounce = 1.5;

    // A. Check against level platforms
    for (const plat of level.platforms) {
      const halfX = plat.size.x / 2;
      const halfY = plat.size.y / 2;
      const halfZ = plat.size.z / 2;

      // Platform bounds
      const minX = plat.position.x - halfX;
      const maxX = plat.position.x + halfX;
      const minY = plat.position.y - halfY;
      const maxY = plat.position.y + halfY;
      const minZ = plat.position.z - halfZ;
      const maxZ = plat.position.z + halfZ;

      // Check horizontal overlap
      if (
        nextPos.x + this.radius.x > minX &&
        nextPos.x - this.radius.x < maxX &&
        nextPos.z + this.radius.z > minZ &&
        nextPos.z - this.radius.z < maxZ
      ) {
        // Vertical collision: Landing on top
        if (
          this.position.y - this.radius.y >= maxY - 0.25 &&
          nextPos.y - this.radius.y <= maxY
        ) {
          nextPos.y = maxY + this.radius.y;

          if (plat.isSquishy) {
            isSquishyThisFrame = true;
            currentSquishyBounce = plat.squishyBounce || 1.6;
            // Squishy floor acts as an elastic trampoline
            if (isJumpHeld) {
              this.velocity.y = Math.max(modifiers.jumpForce * currentSquishyBounce, 20.0);
              soundManager.playBounce();
            } else if (this.velocity.y < -3.0) {
              this.velocity.y = Math.max(-this.velocity.y * 0.7 * currentSquishyBounce, 8.0);
              soundManager.playBounce();
            } else {
              this.velocity.y = 0;
            }
          } else if (plat.materialType === 'bouncy' || modifiers.bounciness > 0.4) {
            // Bounce
            this.velocity.y = -this.velocity.y * modifiers.bounciness;
            soundManager.playBounce();
          } else {
            this.velocity.y = 0;
          }
          groundedThisFrame = true;

          // Check if hazard
          if (plat.isHazard) {
            if (plat.hazardType === 'lava' && !modifiers.immuneToLava) {
              onHazard = true;
              hazardType = 'lava';
            } else if (plat.hazardType === 'water' && !modifiers.canSlideOnWater) {
              onHazard = true;
              hazardType = 'water';
            }
          }
        }
        // Vertical collision: hitting bottom ceiling
        else if (
          this.position.y + this.radius.y <= minY + 0.25 &&
          nextPos.y + this.radius.y >= minY
        ) {
          nextPos.y = minY - this.radius.y;
          this.velocity.y = 0;
        }
      }

      // Horizontal side wall collision
      if (
        nextPos.y + this.radius.y > minY &&
        nextPos.y - this.radius.y < maxY
      ) {
        // X-axis wall check
        if (
          this.position.z + this.radius.z > minZ &&
          this.position.z - this.radius.z < maxZ
        ) {
          if (this.position.x + this.radius.x <= minX && nextPos.x + this.radius.x > minX) {
            nextPos.x = minX - this.radius.x;
            if (modifiers.wallBounce) {
              this.velocity.x = -this.velocity.x * modifiers.bounciness * 1.1;
              soundManager.playBounce();
            } else {
              this.velocity.x = 0;
            }
            hitWall = true;
            wallNormal.set(-1, 0, 0);
          } else if (this.position.x - this.radius.x >= maxX && nextPos.x - this.radius.x < maxX) {
            nextPos.x = maxX + this.radius.x;
            if (modifiers.wallBounce) {
              this.velocity.x = -this.velocity.x * modifiers.bounciness * 1.1;
              soundManager.playBounce();
            } else {
              this.velocity.x = 0;
            }
            hitWall = true;
            wallNormal.set(1, 0, 0);
          }
        }

        // Z-axis wall check
        if (
          this.position.x + this.radius.x > minX &&
          this.position.x - this.radius.x < maxX
        ) {
          if (this.position.z + this.radius.z <= minZ && nextPos.z + this.radius.z > minZ) {
            nextPos.z = minZ - this.radius.z;
            if (modifiers.wallBounce) {
              this.velocity.z = -this.velocity.z * modifiers.bounciness * 1.1;
              soundManager.playBounce();
            } else {
              this.velocity.z = 0;
            }
            hitWall = true;
            wallNormal.set(0, 0, -1);
          } else if (this.position.z - this.radius.z >= maxZ && nextPos.z - this.radius.z < maxZ) {
            nextPos.z = maxZ + this.radius.z;
            if (modifiers.wallBounce) {
              this.velocity.z = -this.velocity.z * modifiers.bounciness * 1.1;
              soundManager.playBounce();
            } else {
              this.velocity.z = 0;
            }
            hitWall = true;
            wallNormal.set(0, 0, 1);
          }
        }
      }
    }

    // B. Check against closed Doors
    for (const doorMesh of doors) {
      if (doorMesh.userData.isOpen) continue;
      const pos = doorMesh.position;
      const size = (doorMesh.geometry as THREE.BoxGeometry).parameters;
      const hx = size.width / 2;
      const hy = size.height / 2;
      const hz = size.depth / 2;

      if (
        nextPos.x + this.radius.x > pos.x - hx &&
        nextPos.x - this.radius.x < pos.x + hx &&
        nextPos.y + this.radius.y > pos.y - hy &&
        nextPos.y - this.radius.y < pos.y + hy &&
        nextPos.z + this.radius.z > pos.z - hz &&
        nextPos.z - this.radius.z < pos.z + hz
      ) {
        // Block movement
        nextPos.x = this.position.x;
        nextPos.z = this.position.z;
        this.velocity.x = 0;
        this.velocity.z = 0;
        hitWall = true;
      }
    }

    // C. Check against Destructibles
    for (const destGroup of destructibles) {
      if (destGroup.userData.broken) continue;
      const pos = destGroup.position;
      const mainBox = destGroup.getObjectByName('mainBox') as THREE.Mesh;
      if (!mainBox) continue;

      const size = (mainBox.geometry as THREE.BoxGeometry).parameters;
      const hx = size.width / 2;
      const hy = size.height / 2;
      const hz = size.depth / 2;

      if (
        nextPos.x + this.radius.x > pos.x - hx &&
        nextPos.x - this.radius.x < pos.x + hx &&
        nextPos.y + this.radius.y > pos.y &&
        nextPos.y - this.radius.y < pos.y + size.height &&
        nextPos.z + this.radius.z > pos.z - hz &&
        nextPos.z - this.radius.z < pos.z + hz
      ) {
        if (modifiers.canBreakWeakWalls) {
          // Shatter destructible!
          destGroup.userData.broken = true;
          destGroup.visible = false;
          soundManager.playBreak();
          onDestructibleBroken(destGroup.userData.id);
        } else {
          // Solid barrier
          nextPos.x = this.position.x;
          nextPos.z = this.position.z;
          this.velocity.x = 0;
          this.velocity.z = 0;
          hitWall = true;
        }
      }
    }

    // D. Check puzzle mechanisms (Pressure plates, electric switches, wind vents)
    for (const mechGroup of mechanisms) {
      const type = mechGroup.userData.type as MechanismDef['type'];
      const pos = mechGroup.position;

      if (type === 'pressure_plate') {
        const distSq = (nextPos.x - pos.x) ** 2 + (nextPos.z - pos.z) ** 2;
        if (distSq < 2.0 && Math.abs(nextPos.y - (pos.y + 0.5)) < 1.0) {
          const pad = mechGroup.getObjectByName('pressurePad');
          if (pad) pad.position.y = 0.05; // Compress down

          if (modifiers.mass >= 2.0) {
            onMechanismActivated(mechGroup.userData.id);
          }
        } else {
          const pad = mechGroup.getObjectByName('pressurePad');
          if (pad) pad.position.y = 0.2;
        }
      } else if (type === 'electric_switch') {
        const distSq = (nextPos.x - pos.x) ** 2 + (nextPos.z - pos.z) ** 2;
        if (distSq < 4.5 && Math.abs(nextPos.y - pos.y) < 2.5) {
          if (modifiers.powerCircuits) {
            const orb = mechGroup.getObjectByName('switchOrb') as THREE.Mesh;
            if (orb) {
              (orb.material as THREE.MeshStandardMaterial).color.set(0x22c55e);
              (orb.material as THREE.MeshStandardMaterial).emissive.set(0x16a34a);
            }
            onMechanismActivated(mechGroup.userData.id);
          }
        }
      } else if (type === 'wind_vent') {
        const distSq = (nextPos.x - pos.x) ** 2 + (nextPos.z - pos.z) ** 2;
        if (distSq < 4.0 && nextPos.y > pos.y && nextPos.y < pos.y + 8.0) {
          if (modifiers.glideFactor > 0 || modifiers.gravityScale < 0.6) {
            // Lift blob up
            this.velocity.y = Math.max(this.velocity.y + 45.0 * delta, 12.0);
          }
        }
      }
    }

    // Apply resolved position
    this.position.copy(nextPos);
    this.isGrounded = groundedThisFrame;

    return {
      isGrounded: this.isGrounded,
      hitWall,
      wallNormal,
      onHazard,
      hazardType,
      isSquishy: isSquishyThisFrame,
      squishyBounce: currentSquishyBounce,
    };
  }

  public requestJump() {
    this.jumpBufferTime = 0.18; // 180ms buffer
  }
}
