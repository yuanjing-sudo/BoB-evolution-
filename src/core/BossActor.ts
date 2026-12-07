/**
 * Blob Evolution - 3D Procedural Boss Actor
 * Constructs 6-12 part articulated procedural 3D boss models for
 * Cryo-Goliath, Ignis Rex, and Aetherion with health bars and attack animations.
 */

import * as THREE from 'three';
import { BossDef } from '../data/bosses';

export class BossActor {
  public group: THREE.Group;
  public bossDef: BossDef;
  public currentHealth: number;
  public isVulnerable: boolean = false;
  public isAttacking: boolean = false;

  // Body parts
  public torso: THREE.Mesh;
  public head: THREE.Group;
  public leftArm: THREE.Group;
  public rightArm: THREE.Group;
  public coreMesh: THREE.Mesh;
  public crownMesh: THREE.Mesh;
  public wingsGroup: THREE.Group | null = null;

  // Floating Health Bar
  private healthBarGroup: THREE.Group;
  private healthFillMesh: THREE.Mesh;

  // Materials
  private mainMaterial: THREE.MeshStandardMaterial;
  private coreMaterial: THREE.MeshStandardMaterial;

  // Animation timers
  private animTimer: number = 0;
  public state: 'idle' | 'charging' | 'attacking' | 'stunned' | 'recovering' = 'idle';

  constructor(bossDef: BossDef) {
    this.bossDef = bossDef;
    this.currentHealth = bossDef.maxHealth;
    this.group = new THREE.Group();

    // 1. Materials
    this.mainMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(bossDef.color),
      emissive: new THREE.Color(bossDef.emissiveColor),
      emissiveIntensity: 0.25,
      roughness: 0.35,
      metalness: bossDef.id === 'ignis_rex' ? 0.8 : 0.4,
    });

    this.coreMaterial = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 1.0,
      roughness: 0.1,
    });

    // 2. Torso (Large procedural segmented hull)
    const torsoGeo = new THREE.CylinderGeometry(1.8, 2.4, 4.0, 16);
    this.torso = new THREE.Mesh(torsoGeo, this.mainMaterial);
    this.torso.position.y = 3.5;
    this.torso.castShadow = true;
    this.torso.receiveShadow = true;
    this.group.add(this.torso);

    // 3. Exposed Glowing Core
    const coreGeo = new THREE.SphereGeometry(0.85, 20, 20);
    this.coreMesh = new THREE.Mesh(coreGeo, this.coreMaterial);
    this.coreMesh.position.set(0, 3.8, 1.4);
    this.group.add(this.coreMesh);

    // 4. Head Group with Eyes and Horns/Crown
    this.head = new THREE.Group();
    const headGeo = new THREE.SphereGeometry(1.4, 16, 16);
    const headMesh = new THREE.Mesh(headGeo, this.mainMaterial);
    this.head.add(headMesh);

    // Glowing Eyes
    const eyeGeo = new THREE.SphereGeometry(0.25, 12, 12);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.55, 0.3, 1.15);
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.55, 0.3, 1.15);
    this.head.add(leftEye, rightEye);

    // Horns / Crown
    const crownGeo = new THREE.ConeGeometry(0.35, 1.5, 6);
    this.crownMesh = new THREE.Mesh(crownGeo, this.mainMaterial);
    this.crownMesh.position.set(0, 1.8, 0);
    this.head.add(this.crownMesh);

    this.head.position.set(0, 6.2, 0.2);
    this.group.add(this.head);

    // 5. Left and Right Massive Arms
    const armGeo = new THREE.CylinderGeometry(0.6, 0.9, 3.5, 10);
    this.leftArm = new THREE.Group();
    const leftArmMesh = new THREE.Mesh(armGeo, this.mainMaterial);
    leftArmMesh.position.y = -1.5;
    leftArmMesh.castShadow = true;
    this.leftArm.add(leftArmMesh);
    this.leftArm.position.set(-2.8, 4.8, 0);
    this.group.add(this.leftArm);

    this.rightArm = new THREE.Group();
    const rightArmMesh = new THREE.Mesh(armGeo, this.mainMaterial);
    rightArmMesh.position.y = -1.5;
    rightArmMesh.castShadow = true;
    this.rightArm.add(rightArmMesh);
    this.rightArm.position.set(2.8, 4.8, 0);
    this.group.add(this.rightArm);

    // 6. Optional Wings for Aetherion
    if (bossDef.id === 'aetherion') {
      this.wingsGroup = new THREE.Group();
      const wingGeo = new THREE.BoxGeometry(7.0, 0.2, 2.5);
      const wingMat = new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        emissive: 0x9333ea,
        emissiveIntensity: 0.4,
        roughness: 0.3,
      });
      const leftWing = new THREE.Mesh(wingGeo, wingMat);
      leftWing.position.set(-4.0, 0, -1.0);
      leftWing.rotation.y = 0.2;
      const rightWing = new THREE.Mesh(wingGeo, wingMat);
      rightWing.position.set(4.0, 0, -1.0);
      rightWing.rotation.y = -0.2;
      this.wingsGroup.add(leftWing, rightWing);
      this.wingsGroup.position.set(0, 5.0, -1.0);
      this.group.add(this.wingsGroup);
    }

    // 7. Floating 3D Health Bar
    this.healthBarGroup = new THREE.Group();
    const barBgGeo = new THREE.BoxGeometry(4.2, 0.35, 0.1);
    const barBgMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
    const barBg = new THREE.Mesh(barBgGeo, barBgMat);

    const barFillGeo = new THREE.BoxGeometry(4.0, 0.25, 0.12);
    const barFillMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.healthFillMesh = new THREE.Mesh(barFillGeo, barFillMat);
    this.healthFillMesh.name = 'fill';

    this.healthBarGroup.add(barBg, this.healthFillMesh);
    this.healthBarGroup.position.set(0, 8.8, 0);
    this.group.add(this.healthBarGroup);
  }

  public takeDamage(): boolean {
    if (this.currentHealth <= 0) return true;
    this.currentHealth--;

    // Update health bar fill
    const pct = Math.max(0, this.currentHealth / this.bossDef.maxHealth);
    this.healthFillMesh.scale.x = pct;
    this.healthFillMesh.position.x = -(1 - pct) * 2.0;

    // Flash white on impact
    this.mainMaterial.emissive.set(0xffffff);
    this.mainMaterial.emissiveIntensity = 1.0;
    setTimeout(() => {
      this.mainMaterial.emissive.set(this.bossDef.emissiveColor);
      this.mainMaterial.emissiveIntensity = 0.25;
    }, 200);

    return this.currentHealth <= 0;
  }

  public setVulnerable(vulnerable: boolean) {
    this.isVulnerable = vulnerable;
    this.coreMaterial.emissive.set(vulnerable ? 0x22c55e : 0xeab308);
    this.coreMaterial.emissiveIntensity = vulnerable ? 1.5 : 1.0;
  }

  public update(delta: number, playerPos: THREE.Vector3) {
    this.animTimer += delta;

    // Smoothly turn head and body towards player
    const targetAngle = Math.atan2(playerPos.x - this.group.position.x, playerPos.z - this.group.position.z);
    this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, targetAngle, delta * 3.0);

    // Subtle breathing / idle floating oscillation
    const breath = Math.sin(this.animTimer * 2.5) * 0.15;
    this.torso.position.y = 3.5 + breath;
    this.head.position.y = 6.2 + breath * 1.2;

    // Arm idle sway
    this.leftArm.rotation.x = Math.sin(this.animTimer * 2.0) * 0.2;
    this.rightArm.rotation.x = -Math.sin(this.animTimer * 2.0) * 0.2;

    // Wing flap for Aetherion
    if (this.wingsGroup) {
      const flap = Math.sin(this.animTimer * 4.0) * 0.3;
      this.wingsGroup.children[0].rotation.z = flap;
      this.wingsGroup.children[1].rotation.z = -flap;
    }

    // Core pulsing glow
    this.coreMesh.scale.setScalar(1.0 + Math.sin(this.animTimer * 6.0) * 0.08);

    // Keep health bar facing screen camera
    this.healthBarGroup.rotation.y = -this.group.rotation.y;
  }
}
