/**
 * Blob Evolution - Living 3D Jelly Blob Actor
 * Articulated squash-and-stretch body, tracking googly eyes, periodic blinks,
 * 29 ability surface rigs & aura rings, plus 7 unlockable 3D cosmetic hats.
 */

import * as THREE from 'three';
import { ActiveAbilityId } from '../types/game';
import { getAbilityMeta } from '../data/evolutions';
import { cosmeticsManager, SKINS, HATS, AURAS } from '../gameplay/CosmeticsManager';
import { disposeObject3D, lerpAngle } from './RendererHelpers';

export class BlobActor {
  public group: THREE.Group;
  public currentAbility: ActiveAbilityId = 'normal';
  public hasCustomAura = false;
  public equippedAuraColor = 0xfacc15;

  private bodyMesh: THREE.Mesh;
  private bodyMat: THREE.MeshStandardMaterial;
  private innerCore: THREE.Mesh;
  private innerMat: THREE.MeshBasicMaterial;
  private eyeGroup: THREE.Group;
  private leftPupil: THREE.Mesh;
  private rightPupil: THREE.Mesh;
  private smileMesh: THREE.Mesh;

  private rigGroup: THREE.Group;
  private hatGroup: THREE.Group;
  private propellerBlade: THREE.Object3D | null = null;
  private haloRing: THREE.Object3D | null = null;

  private blinkTimer = 2.8;
  private isBlinking = false;
  private squashY = 1.0;
  private squashVel = 0;
  private pulseClock = 0;
  private absorbPulse = 0;
  private targetScaleVec = new THREE.Vector3(1, 1, 1);

  constructor(isSoftwareGl = false) {
    this.group = new THREE.Group();

    const geo = isSoftwareGl
      ? new THREE.SphereGeometry(0.7, 22, 16)
      : new THREE.SphereGeometry(0.7, 32, 24);

    this.bodyMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.2,
      roughness: 0.22,
      metalness: 0.12,
      transparent: true,
      opacity: 0.92,
    });

    this.bodyMesh = new THREE.Mesh(geo, this.bodyMat);
    this.bodyMesh.castShadow = !isSoftwareGl;
    this.bodyMesh.receiveShadow = true;
    this.group.add(this.bodyMesh);

    this.innerMat = new THREE.MeshBasicMaterial({
      color: 0xec4899,
      transparent: true,
      opacity: 0.85,
    });
    this.innerCore = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), this.innerMat);
    this.group.add(this.innerCore);

    // Expressive Face Rig
    this.eyeGroup = new THREE.Group();
    const scleraGeo = new THREE.SphereGeometry(0.145, 12, 10);
    const scleraMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const pupilGeo = new THREE.SphereGeometry(0.075, 10, 8);
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    const leftSclera = new THREE.Mesh(scleraGeo, scleraMat);
    leftSclera.position.set(-0.22, 0.18, 0.6);
    const rightSclera = new THREE.Mesh(scleraGeo, scleraMat);
    rightSclera.position.set(0.22, 0.18, 0.6);

    this.leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
    this.leftPupil.position.set(-0.22, 0.18, 0.71);
    this.rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
    this.rightPupil.position.set(0.22, 0.18, 0.71);

    this.smileMesh = new THREE.Mesh(
      new THREE.TorusGeometry(0.13, 0.025, 8, 16, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0x0f172a })
    );
    this.smileMesh.rotation.z = Math.PI;
    this.smileMesh.position.set(0, 0.01, 0.65);

    this.eyeGroup.add(leftSclera, rightSclera, this.leftPupil, this.rightPupil, this.smileMesh);
    this.group.add(this.eyeGroup);

    this.rigGroup = new THREE.Group();
    this.group.add(this.rigGroup);

    this.hatGroup = new THREE.Group();
    this.group.add(this.hatGroup);

    this.refreshCosmetics();
  }

  public refreshCosmetics() {
    while (this.hatGroup.children.length > 0) {
      const c = this.hatGroup.children[0];
      this.hatGroup.remove(c);
      disposeObject3D(c);
    }
    this.propellerBlade = null;
    this.haloRing = null;

    // Aura sync
    const auraDef = AURAS.find((a) => a.id === cosmeticsManager.equippedAura);
    if (auraDef && auraDef.id !== 'none') {
      this.hasCustomAura = true;
      this.equippedAuraColor = auraDef.particleColor;
    } else {
      this.hasCustomAura = false;
    }

    // Build Hat 3D Geometry
    const hatDef = HATS.find((h) => h.id === cosmeticsManager.equippedHat);
    if (hatDef && hatDef.id !== 'none') {
      const hatMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(hatDef.color),
        metalness: hatDef.type === 'crown' ? 0.9 : 0.25,
        roughness: hatDef.type === 'crown' ? 0.15 : 0.45,
        emissive: hatDef.type === 'halo' || hatDef.type === 'goggles' ? new THREE.Color(hatDef.color) : 0x000000,
        emissiveIntensity: hatDef.type === 'halo' || hatDef.type === 'goggles' ? 0.65 : 0,
      });

      switch (hatDef.type) {
        case 'party': {
          const cone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 14), hatMat);
          cone.position.y = 0.95;
          const pom = new THREE.Mesh(
            new THREE.SphereGeometry(0.09, 10, 10),
            new THREE.MeshBasicMaterial({ color: 0xfef08a })
          );
          pom.position.y = 1.32;
          this.hatGroup.add(cone, pom);
          break;
        }
        case 'propeller': {
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), hatMat);
          cap.position.y = 0.56;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15 }));
          stem.position.y = 1.02;
          const blade = new THREE.Mesh(
            new THREE.BoxGeometry(0.75, 0.03, 0.12),
            new THREE.MeshStandardMaterial({ color: 0xef4444 })
          );
          blade.position.y = 1.12;
          this.propellerBlade = blade;
          this.hatGroup.add(cap, stem, blade);
          break;
        }
        case 'wizard': {
          const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 18), hatMat);
          brim.position.y = 0.68;
          const cone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.85, 14), hatMat);
          cone.position.set(0, 1.08, -0.04);
          cone.rotation.x = -0.14;
          const band = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.09, 14), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
          band.position.y = 0.74;
          this.hatGroup.add(brim, cone, band);
          break;
        }
        case 'halo': {
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.055, 10, 24), hatMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.y = 1.08;
          this.haloRing = ring;
          this.hatGroup.add(ring);
          break;
        }
        case 'crown': {
          const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 0.24, 12), hatMat);
          base.position.y = 0.76;
          this.hatGroup.add(base);
          for (let i = 0; i < 5; i++) {
            const a = (i / 5) * Math.PI * 2;
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 6), hatMat);
            spike.position.set(Math.cos(a) * 0.31, 0.96, Math.sin(a) * 0.31);
            this.hatGroup.add(spike);
          }
          break;
        }
        case 'goggles': {
          const frame = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.19, 0.14), hatMat);
          frame.position.set(0, 0.2, 0.62);
          this.hatGroup.add(frame);
          break;
        }
        case 'horns': {
          for (const side of [-1, 1]) {
            const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.45, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.4 }));
            horn.position.set(side * 0.44, 0.72, 0);
            horn.rotation.z = -side * 0.65;
            this.hatGroup.add(horn);
          }
          break;
        }
      }
    }

    // Re-apply skin or current ability styling
    this.setAbility(this.currentAbility);
  }

  public setAbility(ability: ActiveAbilityId) {
    this.currentAbility = ability;
    while (this.rigGroup.children.length > 0) {
      const c = this.rigGroup.children[0];
      this.rigGroup.remove(c);
      disposeObject3D(c);
    }

    if (ability === 'normal') {
      const skin = SKINS.find((s) => s.id === cosmeticsManager.equippedSkin) || SKINS[0];
      this.bodyMat.color.set(skin.color);
      this.bodyMat.emissive.set(skin.color);
      this.bodyMat.emissiveIntensity = 0.16;
      this.bodyMat.metalness = skin.metalness;
      this.bodyMat.roughness = skin.roughness;
      this.bodyMat.opacity = 0.92;
      this.innerMat.color.set(skin.secondaryColor);
      return;
    }

    const meta = getAbilityMeta(ability);
    this.bodyMat.color.set(meta.color);
    this.bodyMat.emissive.set(meta.emissiveColor);
    this.bodyMat.emissiveIntensity = meta.tier === 'trifusion' ? 0.55 : meta.tier === 'legendary' ? 0.45 : 0.26;
    this.bodyMat.metalness = ability === 'metal' || ability === 'titan_smash' || ability === 'graviton' ? 0.88 : 0.18;
    this.bodyMat.roughness = ability === 'ice' || ability === 'superconductor' || ability === 'prism' ? 0.1 : 0.26;
    this.bodyMat.opacity = ability === 'shadow' || ability === 'volt_phantom' ? 0.62 : 0.94;
    this.innerMat.color.set(meta.secondaryColor);

    // Keep the complete blob rig renderable after every form transition.
    // A previous cosmetic/effect should never be able to hide the core meshes.
    this.group.visible = true;
    this.bodyMesh.visible = true;
    this.innerCore.visible = true;
    this.eyeGroup.visible = true;
    this.rigGroup.visible = true;
    this.bodyMat.visible = true;
    this.innerMat.visible = true;
    this.bodyMat.transparent = true;
    this.bodyMat.opacity = ability === 'shadow' || ability === 'volt_phantom' ? 0.72 : 0.96;
    this.bodyMat.depthWrite = true;

    // Ability-specific 3D accessories
    const mod = meta.modifiers;
    if (ability === 'spring' || ability === 'sky_glider' || ability === 'solarflare' || ability === 'cosmic_apex') {
      const coil = new THREE.Mesh(
        new THREE.TorusGeometry(0.76, 0.055, 8, 24),
        new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 })
      );
      coil.rotation.x = Math.PI / 2;
      coil.position.y = -0.35;
      this.rigGroup.add(coil);
    }

    if (mod.glideFactor > 0) {
      const wingMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(meta.secondaryColor), roughness: 0.4 });
      for (const side of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.28), wingMat);
        wing.position.set(side * 0.82, 0.12, -0.1);
        wing.rotation.z = side * 0.35;
        this.rigGroup.add(wing);
      }
    }

    if (mod.powerCircuits || ability === 'electric') {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.92, 0.03, 6, 28),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.8 })
      );
      arc.name = 'orbitRing';
      arc.rotation.x = Math.PI / 3;
      this.rigGroup.add(arc);
    }

    if (mod.attractMetal) {
      const magRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.98, 0.035, 8, 28),
        new THREE.MeshBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.72 })
      );
      magRing.name = 'orbitRing2';
      magRing.rotation.x = Math.PI / 2;
      this.rigGroup.add(magRing);
    }

    if (mod.immuneToLava && meta.tier !== 'base') {
      const flameRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.86, 0.04, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.75 })
      );
      flameRing.rotation.x = Math.PI / 2.2;
      this.rigGroup.add(flameRing);
    }

    if (meta.tier !== 'base') {
      // Every synthesized form gets a visible identity ring; higher tiers get
      // an additional orbit so the fusion remains visually obvious.
      const fusionRing = new THREE.Mesh(
        new THREE.TorusGeometry(meta.tier === 'fusion' ? 0.98 : 1.08, meta.tier === 'fusion' ? 0.065 : 0.05, 10, 36),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(meta.secondaryColor),
          emissive: new THREE.Color(meta.emissiveColor),
          emissiveIntensity: meta.tier === 'trifusion' ? 1.0 : 0.65,
          metalness: 0.72,
          roughness: 0.2,
        })
      );
      fusionRing.name = 'apexRing';
      fusionRing.rotation.x = Math.PI / 2.4;
      this.rigGroup.add(fusionRing);

      if (meta.tier === 'trifusion' || meta.tier === 'legendary') {
        const outerRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.22, 0.035, 8, 40),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(meta.color), transparent: true, opacity: 0.82 })
        );
        outerRing.name = 'outerApexRing';
        outerRing.rotation.x = Math.PI / 3.2;
        this.rigGroup.add(outerRing);
      }
    }
  }

  public triggerSquash(intensity: number) {
    this.squashY = Math.max(0.42, 1 - intensity * 0.45);
    this.squashVel = intensity * 4.5;
  }

  public triggerAbsorbPulse() {
    this.absorbPulse = 1.0;
    this.triggerSquash(0.75);
  }

  public update(delta: number, velocity: THREE.Vector3, isGrounded: boolean) {
    this.pulseClock += delta;

    // Face velocity direction smoothly
    const hSpeed = Math.hypot(velocity.x, velocity.z);
    if (hSpeed > 0.6) {
      const desiredYaw = Math.atan2(velocity.x, velocity.z);
      this.group.rotation.y = lerpAngle(this.group.rotation.y, desiredYaw, delta * 10);
    }

    // Spring-damper squash & stretch
    const targetY = isGrounded
      ? 1.0 - Math.min(0.14, hSpeed * 0.008)
      : 1.0 + THREE.MathUtils.clamp(velocity.y * 0.025, -0.25, 0.35);

    const springK = 140;
    const damping = 14;
    const accel = (targetY - this.squashY) * springK - this.squashVel * damping;
    this.squashVel += accel * delta;
    this.squashY = THREE.MathUtils.clamp(this.squashY + this.squashVel * delta, 0.42, 1.55);

    const invXZ = 1 / Math.sqrt(Math.max(0.4, this.squashY));
    let absorbScale = 1.0;
    if (this.absorbPulse > 0) {
      this.absorbPulse = Math.max(0, this.absorbPulse - delta * 2.8);
      absorbScale = 1 + Math.sin(this.absorbPulse * Math.PI) * 0.25;
    }
    const wobble = Math.sin(this.pulseClock * 5) * (isGrounded ? 0.02 : 0.01);
    this.targetScaleVec.set(
      (invXZ + wobble) * absorbScale,
      (this.squashY - wobble) * absorbScale,
      (invXZ + wobble) * absorbScale
    );
    this.bodyMesh.scale.copy(this.targetScaleVec);
    this.innerCore.scale.setScalar(0.95 + Math.sin(this.pulseClock * 4) * 0.08);
    this.hatGroup.position.y = (this.squashY - 1.0) * 0.65;

    // Periodic Blink
    this.blinkTimer -= delta;
    if (this.blinkTimer <= 0) {
      if (!this.isBlinking) {
        this.isBlinking = true;
        this.blinkTimer = 0.11;
        this.eyeGroup.scale.y = 0.12;
      } else {
        this.isBlinking = false;
        this.blinkTimer = 2.2 + Math.random() * 2.8;
        this.eyeGroup.scale.y = 1.0;
      }
    }

    // Sub-look tracking pupils
    const lookX = THREE.MathUtils.clamp(velocity.x * 0.004, -0.03, 0.03);
    const lookY = THREE.MathUtils.clamp(velocity.y * 0.003, -0.025, 0.025);
    this.leftPupil.position.set(-0.22 + lookX, 0.18 + lookY, 0.71);
    this.rightPupil.position.set(0.22 + lookX, 0.18 + lookY, 0.71);

    // Hat animations
    if (this.propellerBlade) {
      this.propellerBlade.rotation.y += delta * (isGrounded ? 8 : 20);
    }
    if (this.haloRing) {
      this.haloRing.position.y = 1.08 + Math.sin(this.pulseClock * 3) * 0.05;
    }

    // Spin orbiting ability rings
    const r1 = this.rigGroup.getObjectByName('orbitRing');
    if (r1) r1.rotation.z += delta * 4;
    const r2 = this.rigGroup.getObjectByName('orbitRing2');
    if (r2) r2.rotation.y -= delta * 3.2;
    const apex = this.rigGroup.getObjectByName('apexRing');
    if (apex) {
      apex.rotation.z += delta * 2.4;
      apex.rotation.y += delta * 1.8;
    }
  }

  public dispose() {
    this.group.parent?.remove(this.group);
    disposeObject3D(this.group);
  }
}
