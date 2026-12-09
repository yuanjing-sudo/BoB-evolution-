/**
 * Blob Evolution - Procedural 3D Boss Titan Actor
 */

import * as THREE from 'three';
import { BossDef } from '../data/bosses';
import { disposeObject3D, lerpAngle } from './RendererHelpers';

export class BossActor {
  public group: THREE.Group;
  public bossDef: BossDef;
  public currentHealth: number;
  public isVulnerable: boolean = false;
  public state: 'idle' | 'charging' | 'attacking' | 'stunned' | 'defeated' = 'idle';

  private bodyMesh: THREE.Mesh;
  private bodyMaterial: THREE.MeshStandardMaterial;
  private shieldHalo: THREE.Mesh;
  private orbitParts: THREE.Group;
  private pulseTime = 0;
  private hitFlashTimer = 0;

  constructor(bossDef: BossDef) {
    this.bossDef = bossDef;
    this.currentHealth = bossDef.maxHealth;
    this.group = new THREE.Group();

    const bodyGeo =
      bossDef.id === 'ferro_dreadnought'
        ? new THREE.BoxGeometry(3.2, 3.2, 3.2)
        : bossDef.id === 'void_chronarch'
        ? new THREE.OctahedronGeometry(2.3, 1)
        : new THREE.DodecahedronGeometry(2.1, 1);

    this.bodyMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(bossDef.color),
      emissive: new THREE.Color(bossDef.emissiveColor),
      emissiveIntensity: 0.45,
      metalness: bossDef.id === 'ferro_dreadnought' ? 0.9 : 0.4,
      roughness: 0.25,
    });

    this.bodyMesh = new THREE.Mesh(bodyGeo, this.bodyMaterial);
    this.bodyMesh.position.y = 2.4;
    this.bodyMesh.castShadow = true;
    this.group.add(this.bodyMesh);

    const eyeGeo = new THREE.SphereGeometry(0.32, 12, 12);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const le = new THREE.Mesh(eyeGeo, eyeMat);
    le.position.set(-0.65, 2.75, 1.85);
    const re = new THREE.Mesh(eyeGeo, eyeMat);
    re.position.set(0.65, 2.75, 1.85);
    this.group.add(le, re);

    this.shieldHalo = new THREE.Mesh(
      new THREE.TorusGeometry(2.9, 0.14, 10, 32),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(bossDef.emissiveColor), transparent: true, opacity: 0.65 })
    );
    this.shieldHalo.rotation.x = Math.PI / 2;
    this.shieldHalo.position.y = 2.4;
    this.group.add(this.shieldHalo);

    this.orbitParts = new THREE.Group();
    this.orbitParts.position.y = 2.4;
    for (let i = 0; i < 6; i++) {
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshStandardMaterial({ color: new THREE.Color(bossDef.emissiveColor), emissive: new THREE.Color(bossDef.emissiveColor), emissiveIntensity: 0.7 })
      );
      const a = (i / 6) * Math.PI * 2;
      crystal.position.set(Math.cos(a) * 3.1, 0, Math.sin(a) * 3.1);
      this.orbitParts.add(crystal);
    }
    this.group.add(this.orbitParts);
  }

  public setVulnerable(vulnerable: boolean) {
    this.isVulnerable = vulnerable;
    this.shieldHalo.visible = !vulnerable;
    if (vulnerable) {
      this.state = 'stunned';
      this.bodyMaterial.color.setHex(0x22c55e);
      this.bodyMaterial.emissive.setHex(0x16a34a);
    } else {
      this.bodyMaterial.color.set(this.bossDef.color);
      this.bodyMaterial.emissive.set(this.bossDef.emissiveColor);
    }
  }

  public takeDamage(): boolean {
    this.currentHealth = Math.max(0, this.currentHealth - 1);
    this.hitFlashTimer = 0.25;
    if (this.currentHealth <= 0) {
      this.state = 'defeated';
      return true;
    }
    return false;
  }

  public update(delta: number, playerPos: THREE.Vector3) {
    this.pulseTime += delta;

    if (this.hitFlashTimer > 0) {
      this.hitFlashTimer -= delta;
      this.bodyMaterial.emissive.setHex(this.hitFlashTimer > 0 ? 0xffffff : this.isVulnerable ? 0x16a34a : new THREE.Color(this.bossDef.emissiveColor).getHex());
    }

    if (this.state === 'defeated') {
      this.group.scale.lerp(new THREE.Vector3(0.01, 0.01, 0.01), delta * 3);
      this.group.rotation.y += delta * 6;
      return;
    }

    const dx = playerPos.x - this.group.position.x;
    const dz = playerPos.z - this.group.position.z;
    this.group.rotation.y = lerpAngle(this.group.rotation.y, Math.atan2(dx, dz), delta * 4);

    this.bodyMesh.position.y = 2.4 + Math.sin(this.pulseTime * 2.5) * 0.25;
    this.orbitParts.rotation.y += delta * (this.isVulnerable ? 0.5 : 2.0);
    this.shieldHalo.rotation.z += delta * 1.4;
  }

  public dispose() {
    this.group.parent?.remove(this.group);
    disposeObject3D(this.group);
  }
}
