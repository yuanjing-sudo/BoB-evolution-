/**
 * Blob Evolution - 3D Living Blob Character
 * Procedural cute expressive blob with googly tracking eyes, mouth,
 * procedural squash & stretch physics deformation, and 3-12 part evolution visual attachments.
 */

import * as THREE from 'three';
import { ActiveAbilityId } from '../types/game';
import { EVOLUTIONS, COMBINATIONS } from '../data/evolutions';

export class BlobActor {
  public group: THREE.Group;
  public bodyMesh: THREE.Mesh;
  public leftEyeGroup: THREE.Group;
  public rightEyeGroup: THREE.Group;
  public leftPupil: THREE.Mesh;
  public rightPupil: THREE.Mesh;
  public mouthMesh: THREE.Mesh;
  public cheeksGroup: THREE.Group;

  // Dynamic evolution attachments
  private springAttachment: THREE.Group;
  private metalAttachment: THREE.Group;
  private iceAttachment: THREE.Group;
  private rubberAttachment: THREE.Group;
  private electricAttachment: THREE.Group;
  private fireAttachment: THREE.Group;
  private featherAttachment: THREE.Group;
  private magneticAttachment: THREE.Group;

  // Particle systems
  private particleGroup: THREE.Group;
  private sparkParticles: THREE.Points | null = null;
  private flameParticles: THREE.Points | null = null;

  // Materials
  private bodyMaterial: THREE.MeshStandardMaterial;

  // Squash & Stretch physics state
  public scaleTarget: THREE.Vector3 = new THREE.Vector3(1, 1, 1);
  public currentScale: THREE.Vector3 = new THREE.Vector3(1, 1, 1);
  public scaleVelocity: THREE.Vector3 = new THREE.Vector3(0, 0, 0);

  // Eye blinking & tracking
  private blinkTimer: number = 0;
  private isBlinking: boolean = false;
  public lookDirection: THREE.Vector3 = new THREE.Vector3(0, 0, -1);

  // Active form
  public currentAbility: ActiveAbilityId = 'normal';

  constructor() {
    this.group = new THREE.Group();

    // 1. Primary silhouette: Body (Subdivided sphere for organic squish)
    const bodyGeo = new THREE.SphereGeometry(0.8, 32, 24);
    this.bodyMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(EVOLUTIONS.normal.color),
      roughness: 0.25,
      metalness: 0.1,
      emissive: new THREE.Color(EVOLUTIONS.normal.emissiveColor),
      emissiveIntensity: 0.15,
    });
    this.bodyMesh = new THREE.Mesh(bodyGeo, this.bodyMaterial);
    this.bodyMesh.castShadow = true;
    this.bodyMesh.receiveShadow = true;
    this.group.add(this.bodyMesh);

    // 2 & 3. Secondary read: Left & Right Cartoon Eyes
    const eyeWhiteGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const eyeWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.1,
    });

    const pupilGeo = new THREE.SphereGeometry(0.1, 16, 16);
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

    const corneaGeo = new THREE.SphereGeometry(0.04, 8, 8);
    const corneaMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

    // Left Eye
    this.leftEyeGroup = new THREE.Group();
    const leftEyeWhite = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    this.leftPupil = new THREE.Mesh(pupilGeo, pupilMat);
    this.leftPupil.position.set(0, 0, 0.12);
    const leftCornea = new THREE.Mesh(corneaGeo, corneaMat);
    leftCornea.position.set(0.04, 0.04, 0.18);

    this.leftEyeGroup.add(leftEyeWhite, this.leftPupil, leftCornea);
    this.leftEyeGroup.position.set(-0.28, 0.22, 0.68);
    this.group.add(this.leftEyeGroup);

    // Right Eye
    this.rightEyeGroup = new THREE.Group();
    const rightEyeWhite = new THREE.Mesh(eyeWhiteGeo, eyeWhiteMat);
    this.rightPupil = new THREE.Mesh(pupilGeo, pupilMat);
    this.rightPupil.position.set(0, 0, 0.12);
    const rightCornea = new THREE.Mesh(corneaGeo, corneaMat);
    rightCornea.position.set(0.04, 0.04, 0.18);

    this.rightEyeGroup.add(rightEyeWhite, this.rightPupil, rightCornea);
    this.rightEyeGroup.position.set(0.28, 0.22, 0.68);
    this.group.add(this.rightEyeGroup);

    // 4. Accent detail: Smile / Mouth
    const mouthCurve = new THREE.CubicBezierCurve3(
      new THREE.Vector3(-0.15, -0.05, 0.72),
      new THREE.Vector3(-0.06, -0.16, 0.74),
      new THREE.Vector3(0.06, -0.16, 0.74),
      new THREE.Vector3(0.15, -0.05, 0.72)
    );
    const mouthGeo = new THREE.TubeGeometry(mouthCurve, 12, 0.035, 8, false);
    const mouthMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    this.mouthMesh = new THREE.Mesh(mouthGeo, mouthMat);
    this.group.add(this.mouthMesh);

    // 5. Cute Blush Cheeks
    this.cheeksGroup = new THREE.Group();
    const blushGeo = new THREE.SphereGeometry(0.1, 12, 12);
    const blushMat = new THREE.MeshBasicMaterial({
      color: 0xf472b6,
      transparent: true,
      opacity: 0.6,
    });
    const leftBlush = new THREE.Mesh(blushGeo, blushMat);
    leftBlush.scale.set(1.2, 0.6, 0.2);
    leftBlush.position.set(-0.48, 0.05, 0.6);
    const rightBlush = new THREE.Mesh(blushGeo, blushMat);
    rightBlush.scale.set(1.2, 0.6, 0.2);
    rightBlush.position.set(0.48, 0.05, 0.6);
    this.cheeksGroup.add(leftBlush, rightBlush);
    this.group.add(this.cheeksGroup);

    // Attachments Container
    this.springAttachment = this.createSpringAttachment();
    this.metalAttachment = this.createMetalAttachment();
    this.iceAttachment = this.createIceAttachment();
    this.rubberAttachment = this.createRubberAttachment();
    this.electricAttachment = this.createElectricAttachment();
    this.fireAttachment = this.createFireAttachment();
    this.featherAttachment = this.createFeatherAttachment();
    this.magneticAttachment = this.createMagneticAttachment();

    this.group.add(
      this.springAttachment,
      this.metalAttachment,
      this.iceAttachment,
      this.rubberAttachment,
      this.electricAttachment,
      this.fireAttachment,
      this.featherAttachment,
      this.magneticAttachment
    );

    // Particle Group
    this.particleGroup = new THREE.Group();
    this.setupParticles();
    this.group.add(this.particleGroup);

    this.updateEvolutionVisuals('normal');
  }

  // --- Procedural Evolution Attachments ---

  private createSpringAttachment(): THREE.Group {
    const group = new THREE.Group();
    // 3D coiled spring ring around the waist
    const curvePoints: THREE.Vector3[] = [];
    const coils = 4;
    const pointsCount = 64;
    for (let i = 0; i <= pointsCount; i++) {
      const theta = (i / pointsCount) * Math.PI * 2 * coils;
      const radius = 0.88 + Math.sin(theta * 0.5) * 0.05;
      const y = -0.5 + (i / pointsCount) * 0.9;
      curvePoints.push(new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius));
    }
    const catmull = new THREE.CatmullRomCurve3(curvePoints);
    const coilGeo = new THREE.TubeGeometry(catmull, 64, 0.06, 8, false);
    const coilMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.8,
      roughness: 0.2,
      emissive: 0xd97706,
      emissiveIntensity: 0.4,
    });
    const coilMesh = new THREE.Mesh(coilGeo, coilMat);
    group.add(coilMesh);
    group.visible = false;
    return group;
  }

  private createMetalAttachment(): THREE.Group {
    const group = new THREE.Group();
    // Heavy iron studs and spiked crest
    const studGeo = new THREE.CylinderGeometry(0.12, 0.16, 0.2, 6);
    const studMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.95,
      roughness: 0.15,
    });

    const studPositions = [
      new THREE.Vector3(0, 0.85, 0),
      new THREE.Vector3(-0.6, 0.4, 0),
      new THREE.Vector3(0.6, 0.4, 0),
      new THREE.Vector3(0, 0.5, -0.65),
      new THREE.Vector3(-0.4, 0.1, -0.65),
      new THREE.Vector3(0.4, 0.1, -0.65),
    ];

    studPositions.forEach((pos) => {
      const stud = new THREE.Mesh(studGeo, studMat);
      stud.position.copy(pos);
      stud.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pos.clone().normalize());
      group.add(stud);
    });

    group.visible = false;
    return group;
  }

  private createIceAttachment(): THREE.Group {
    const group = new THREE.Group();
    // Crystalline ice spikes protruding from crown and shoulders
    const crystalGeo = new THREE.ConeGeometry(0.18, 0.6, 5);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.85,
      transparent: true,
      opacity: 0.9,
      ior: 1.31,
    });

    const spikeAngles = [
      { x: 0, y: 0.9, z: 0, rx: 0, rz: 0 },
      { x: -0.4, y: 0.7, z: -0.2, rx: -0.2, rz: 0.5 },
      { x: 0.4, y: 0.7, z: -0.2, rx: -0.2, rz: -0.5 },
      { x: 0, y: 0.6, z: -0.5, rx: -0.6, rz: 0 },
    ];

    spikeAngles.forEach((a) => {
      const spike = new THREE.Mesh(crystalGeo, crystalMat);
      spike.position.set(a.x, a.y, a.z);
      spike.rotation.set(a.rx, 0, a.rz);
      group.add(spike);
    });

    group.visible = false;
    return group;
  }

  private createRubberAttachment(): THREE.Group {
    const group = new THREE.Group();
    // High-gloss neon green rubber ribbing rings
    const ringGeo = new THREE.TorusGeometry(0.85, 0.07, 12, 32);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xa3e635,
      roughness: 0.15,
      metalness: 0.05,
    });

    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = 0.2;

    const ring2 = new THREE.Mesh(ringGeo, ringMat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = -0.2;
    ring2.scale.set(0.95, 0.95, 0.95);

    group.add(ring1, ring2);
    group.visible = false;
    return group;
  }

  private createElectricAttachment(): THREE.Group {
    const group = new THREE.Group();
    // Orbiting plasma lightning nodes
    const nodeGeo = new THREE.SphereGeometry(0.1, 12, 12);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xeab308,
      emissiveIntensity: 1.0,
    });

    for (let i = 0; i < 4; i++) {
      const node = new THREE.Mesh(nodeGeo, nodeMat);
      const angle = (i / 4) * Math.PI * 2;
      node.position.set(Math.cos(angle) * 1.05, Math.sin(angle * 2) * 0.3, Math.sin(angle) * 1.05);
      node.userData = { initialAngle: angle, speed: 3.5 + i * 0.5 };
      group.add(node);
    }

    group.visible = false;
    return group;
  }

  private createFireAttachment(): THREE.Group {
    const group = new THREE.Group();
    // Blazing flame crown geometry
    const flameGeo = new THREE.ConeGeometry(0.2, 0.7, 6);
    const flameMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xef4444,
      emissiveIntensity: 0.8,
      roughness: 0.3,
    });

    const flameCount = 5;
    for (let i = 0; i < flameCount; i++) {
      const flame = new THREE.Mesh(flameGeo, flameMat);
      const angle = (i / flameCount) * Math.PI * 2;
      flame.position.set(Math.cos(angle) * 0.35, 0.85, Math.sin(angle) * 0.35);
      flame.scale.set(0.8, 1.2, 0.8);
      group.add(flame);
    }

    group.visible = false;
    return group;
  }

  private createFeatherAttachment(): THREE.Group {
    const group = new THREE.Group();
    // Cute fluffy side wings that flap!
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(0.4, 0.3, 0.8, 0.1);
    wingShape.quadraticCurveTo(0.6, -0.2, 0.3, -0.4);
    wingShape.quadraticCurveTo(0.1, -0.2, 0, 0);

    const extrudeSettings = { depth: 0.06, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.02, bevelThickness: 0.02 };
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, extrudeSettings);
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xfdf4ff,
      roughness: 0.4,
      metalness: 0.05,
      emissive: 0xc084fc,
      emissiveIntensity: 0.2,
    });

    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.name = 'leftWing';
    leftWing.position.set(-0.75, 0.1, 0);
    leftWing.rotation.y = Math.PI - 0.2;

    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.name = 'rightWing';
    rightWing.position.set(0.75, 0.1, 0);
    rightWing.rotation.y = 0.2;

    group.add(leftWing, rightWing);
    group.visible = false;
    return group;
  }

  private createMagneticAttachment(): THREE.Group {
    const group = new THREE.Group();
    // Horseshoe magnet crest with Red North / Blue South poles
    const magnetCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.4, 0.7, 0),
      new THREE.Vector3(-0.35, 1.2, 0),
      new THREE.Vector3(0, 1.35, 0),
      new THREE.Vector3(0.35, 1.2, 0),
      new THREE.Vector3(0.4, 0.7, 0),
    ]);

    const magnetGeo = new THREE.TubeGeometry(magnetCurve, 20, 0.08, 8, false);
    const magnetMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      metalness: 0.8,
      roughness: 0.2,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.3,
    });
    const magnetMesh = new THREE.Mesh(magnetGeo, magnetMat);

    // Red North tip
    const tipGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.16, 8);
    const redMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const blueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });

    const northTip = new THREE.Mesh(tipGeo, redMat);
    northTip.position.set(-0.4, 0.7, 0);

    const southTip = new THREE.Mesh(tipGeo, blueMat);
    southTip.position.set(0.4, 0.7, 0);

    group.add(magnetMesh, northTip, southTip);
    group.visible = false;
    return group;
  }

  private setupParticles() {
    // Electric sparks
    const sparkCount = 30;
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPos = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      sparkPos[i * 3] = (Math.random() - 0.5) * 1.8;
      sparkPos[i * 3 + 1] = (Math.random() - 0.5) * 1.8;
      sparkPos[i * 3 + 2] = (Math.random() - 0.5) * 1.8;
    }
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: 0xfacc15,
      size: 0.12,
      transparent: true,
      opacity: 0.8,
    });
    this.sparkParticles = new THREE.Points(sparkGeo, sparkMat);
    this.sparkParticles.visible = false;
    this.particleGroup.add(this.sparkParticles);

    // Fire embers
    const emberCount = 30;
    const emberGeo = new THREE.BufferGeometry();
    const emberPos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i++) {
      emberPos[i * 3] = (Math.random() - 0.5) * 1.2;
      emberPos[i * 3 + 1] = Math.random() * 1.5;
      emberPos[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
    }
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    const emberMat = new THREE.PointsMaterial({
      color: 0xf97316,
      size: 0.15,
      transparent: true,
      opacity: 0.8,
    });
    this.flameParticles = new THREE.Points(emberGeo, emberMat);
    this.flameParticles.visible = false;
    this.particleGroup.add(this.flameParticles);
  }

  // --- Visual State Management ---

  public updateEvolutionVisuals(abilityId: ActiveAbilityId) {
    this.currentAbility = abilityId;

    // Check if evolution or combination
    const isCombo = abilityId in COMBINATIONS;
    const def = isCombo ? COMBINATIONS[abilityId as keyof typeof COMBINATIONS] : EVOLUTIONS[abilityId as keyof typeof EVOLUTIONS];

    if (!def) return;

    // Update body material
    this.bodyMaterial.color.set(def.color);
    this.bodyMaterial.emissive.set(def.emissiveColor);

    if (abilityId === 'metal' || abilityId === 'titan_smash' || abilityId === 'graviton') {
      this.bodyMaterial.metalness = 0.9;
      this.bodyMaterial.roughness = 0.15;
    } else if (abilityId === 'ice' || abilityId === 'superconductor') {
      this.bodyMaterial.metalness = 0.1;
      this.bodyMaterial.roughness = 0.05;
    } else {
      this.bodyMaterial.metalness = 0.1;
      this.bodyMaterial.roughness = 0.25;
    }

    // Toggle attachment visibility
    this.springAttachment.visible = abilityId === 'spring' || abilityId === 'titan_smash' || abilityId === 'sky_glider';
    this.metalAttachment.visible = abilityId === 'metal' || abilityId === 'titan_smash' || abilityId === 'graviton';
    this.iceAttachment.visible = abilityId === 'ice' || abilityId === 'superconductor' || abilityId === 'thermo_vapor';
    this.rubberAttachment.visible = abilityId === 'rubber' || abilityId === 'magma_bounce';
    this.electricAttachment.visible = abilityId === 'electric' || abilityId === 'superconductor';
    this.fireAttachment.visible = abilityId === 'fire' || abilityId === 'magma_bounce' || abilityId === 'thermo_vapor';
    this.featherAttachment.visible = abilityId === 'feather' || abilityId === 'sky_glider';
    this.magneticAttachment.visible = abilityId === 'magnetic' || abilityId === 'graviton';

    // Particle visibility
    if (this.sparkParticles) {
      this.sparkParticles.visible = abilityId === 'electric' || abilityId === 'superconductor';
    }
    if (this.flameParticles) {
      this.flameParticles.visible = abilityId === 'fire' || abilityId === 'magma_bounce';
    }
  }

  // --- Animation and Deformation Step ---

  public triggerSquash(amount: number = 0.65) {
    // When landing: compress Y, expand X and Z
    this.scaleTarget.set(1.25, amount, 1.25);
    this.scaleVelocity.set(0, -5, 0);
  }

  public triggerStretch(amount: number = 1.35) {
    // When jumping: stretch Y, compress X and Z
    this.scaleTarget.set(0.85, amount, 0.85);
    this.scaleVelocity.set(0, 5, 0);
  }

  public update(delta: number, velocity: THREE.Vector3, isGrounded: boolean) {
    // 1. Damped harmonic oscillator for squash & stretch
    const stiffness = 220;
    const damping = 18;

    const fx = -stiffness * (this.currentScale.x - this.scaleTarget.x) - damping * this.scaleVelocity.x;
    const fy = -stiffness * (this.currentScale.y - this.scaleTarget.y) - damping * this.scaleVelocity.y;
    const fz = -stiffness * (this.currentScale.z - this.scaleTarget.z) - damping * this.scaleVelocity.z;

    this.scaleVelocity.x += fx * delta;
    this.scaleVelocity.y += fy * delta;
    this.scaleVelocity.z += fz * delta;

    this.currentScale.x += this.scaleVelocity.x * delta;
    this.currentScale.y += this.scaleVelocity.y * delta;
    this.currentScale.z += this.scaleVelocity.z * delta;

    // Smoothly restore target to rest (1, 1, 1)
    this.scaleTarget.lerp(new THREE.Vector3(1, 1, 1), delta * 8);

    // Apply scale to body mesh
    this.bodyMesh.scale.copy(this.currentScale);

    // 2. Eye tracking & Blinking
    this.blinkTimer += delta;
    if (this.blinkTimer > 3.5) {
      this.isBlinking = true;
      this.leftEyeGroup.scale.y = 0.1;
      this.rightEyeGroup.scale.y = 0.1;
      if (this.blinkTimer > 3.65) {
        this.leftEyeGroup.scale.y = 1.0;
        this.rightEyeGroup.scale.y = 1.0;
        this.isBlinking = false;
        this.blinkTimer = 0;
      }
    }

    // Pupils look toward horizontal velocity
    if (velocity.lengthSq() > 0.05) {
      const dirX = Math.max(-0.06, Math.min(0.06, velocity.x * 0.015));
      const dirY = Math.max(-0.04, Math.min(0.04, velocity.y * 0.01));
      this.leftPupil.position.set(dirX, dirY, 0.12);
      this.rightPupil.position.set(dirX, dirY, 0.12);

      // Rotate group smoothly toward movement direction
      const targetAngle = Math.atan2(velocity.x, velocity.z);
      this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, targetAngle, delta * 10);
    }

    // 3. Wing flapping for Feather and Sky Glider
    if (this.featherAttachment.visible) {
      const leftWing = this.featherAttachment.getObjectByName('leftWing');
      const rightWing = this.featherAttachment.getObjectByName('rightWing');
      if (leftWing && rightWing) {
        const flap = isGrounded ? Math.sin(Date.now() * 0.003) * 0.1 : Math.sin(Date.now() * 0.015) * 0.45;
        leftWing.rotation.z = flap;
        rightWing.rotation.z = -flap;
      }
    }

    // 4. Electric attachment node orbiting
    if (this.electricAttachment.visible) {
      const time = Date.now() * 0.001;
      this.electricAttachment.children.forEach((child) => {
        const data = child.userData as { initialAngle: number; speed: number };
        if (data) {
          const a = data.initialAngle + time * data.speed;
          child.position.set(Math.cos(a) * 1.05, Math.sin(a * 2) * 0.25, Math.sin(a) * 1.05);
        }
      });
    }

    // 5. Fire flame crown pulsation
    if (this.fireAttachment.visible) {
      const time = Date.now() * 0.005;
      this.fireAttachment.children.forEach((child, idx) => {
        child.scale.y = 1.0 + Math.sin(time + idx) * 0.3;
      });
    }

    // 6. Particle updates
    if (this.sparkParticles && this.sparkParticles.visible) {
      this.sparkParticles.rotation.y += delta * 2;
    }
    if (this.flameParticles && this.flameParticles.visible) {
      const pos = this.flameParticles.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + delta * 1.8;
        if (y > 2.0) y = 0.2;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    }
  }
}
