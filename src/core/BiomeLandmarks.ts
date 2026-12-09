/**
 * Blob Evolution - Rich 3D Procedural Biome Landmarks & Animated Props
 * Builds bespoke background architectural monuments for each of the 8 realms.
 */

import * as THREE from 'three';
import { WorldTheme } from '../types/game';
import { disposeObject3D } from './RendererHelpers';

interface AnimatedLandmarkProp {
  obj: THREE.Object3D;
  kind: 'spinY' | 'spinZ' | 'bobY';
  speed: number;
  baseY: number;
  phase: number;
}

export class BiomeLandmarks {
  public group: THREE.Group;
  private animatedProps: AnimatedLandmarkProp[] = [];
  private elapsed = 0;

  constructor(scene: THREE.Scene) {
    this.group = new THREE.Group();
    scene.add(this.group);
  }

  public clear() {
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      disposeObject3D(child);
    }
    this.animatedProps = [];
  }

  public buildForTheme(theme: WorldTheme, isSoftwareGl: boolean) {
    this.clear();
    const count = isSoftwareGl ? 6 : 10;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + 0.25;
      const radius = 42 + (i % 2) * 10;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const baseY = -6 + (i % 3) * 1.5;

      let landmark: THREE.Group;
      switch (theme) {
        case 'meadows':
          landmark = this.createMeadowWindmillOrArch(i % 2 === 0, baseY);
          break;
        case 'frozen':
          landmark = this.createFrozenAuroralArch(baseY);
          break;
        case 'factory':
          landmark = this.createFactoryGantry(baseY);
          break;
        case 'volcanic':
          landmark = this.createVolcanicCalderaTower(baseY);
          break;
        case 'magnetic':
          landmark = this.createMagneticFluxTower(baseY);
          break;
        case 'sky':
          landmark = this.createSkyPagoda(baseY);
          break;
        case 'quantum':
          landmark = this.createQuantumBeacon(baseY);
          break;
        case 'cosmic':
          landmark = this.createCosmicMonolith(baseY);
          break;
        default:
          landmark = this.createMeadowWindmillOrArch(true, baseY);
          break;
      }

      landmark.position.set(x, baseY, z);
      landmark.lookAt(0, baseY, 0);
      this.group.add(landmark);
    }
  }

  private createMeadowWindmillOrArch(isMill: boolean, baseY: number): THREE.Group {
    const g = new THREE.Group();
    if (isMill) {
      const tower = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.8, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.8 })
      );
      tower.position.y = 5;
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.5, 2.5, 10),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.6 })
      );
      roof.position.y = 11.2;

      const rotor = new THREE.Group();
      rotor.position.set(0, 8.8, 1.25);
      const bladeMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 });
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.8, 0.1), bladeMat);
        blade.rotation.z = (b * Math.PI) / 2;
        blade.position.set(Math.sin((b * Math.PI) / 2) * 1.9, Math.cos((b * Math.PI) / 2) * 1.9, 0);
        rotor.add(blade);
      }
      g.add(tower, roof, rotor);
      this.animatedProps.push({ obj: rotor, kind: 'spinZ', speed: 1.2, baseY, phase: Math.random() * 6 });
    } else {
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9 });
      const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 8, 1.4), stoneMat);
      leftPillar.position.set(-2.2, 4, 0);
      const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 8, 1.4), stoneMat);
      rightPillar.position.set(2.2, 4, 0);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.2, 1.6), stoneMat);
      lintel.position.y = 8.4;
      g.add(leftPillar, rightPillar, lintel);
    }
    return g;
  }

  private createFrozenAuroralArch(baseY: number): THREE.Group {
    const g = new THREE.Group();
    const iceMat = new THREE.MeshStandardMaterial({
      color: 0xa5f3fc,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.25,
      roughness: 0.15,
    });
    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 14, 5), iceMat);
    spire.position.y = 7;

    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(1.3, 0),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.65 })
    );
    crystal.position.y = 16;
    g.add(spire, crystal);
    this.animatedProps.push({ obj: crystal, kind: 'spinY', speed: 1.5, baseY: 16, phase: Math.random() * 6 });
    return g;
  }

  private createFactoryGantry(baseY: number): THREE.Group {
    const g = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.35 });
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, 14, 12), steelMat);
    stack.position.y = 7;

    const gear = new THREE.Mesh(
      new THREE.TorusGeometry(2.1, 0.35, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.25 })
    );
    gear.position.set(0, 11, 1.2);
    g.add(stack, gear);
    this.animatedProps.push({ obj: gear, kind: 'spinZ', speed: 1.6, baseY, phase: Math.random() * 6 });
    return g;
  }

  private createVolcanicCalderaTower(baseY: number): THREE.Group {
    const g = new THREE.Group();
    const basalt = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 4.4, 11, 7),
      new THREE.MeshStandardMaterial({ color: 0x292524, roughness: 0.9 })
    );
    basalt.position.y = 5.5;
    const lavaCap = new THREE.Mesh(
      new THREE.SphereGeometry(1.8, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.95 })
    );
    lavaCap.position.y = 11.4;
    g.add(basalt, lavaCap);
    this.animatedProps.push({ obj: lavaCap, kind: 'bobY', speed: 2.0, baseY: 11.4, phase: Math.random() * 6 });
    return g;
  }

  private createMagneticFluxTower(baseY: number): THREE.Group {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.4, 13, 10),
      new THREE.MeshStandardMaterial({ color: 0x312e81, metalness: 0.75, roughness: 0.25 })
    );
    core.position.y = 6.5;

    const fluxRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.22, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0x818cf8, emissive: 0x6366f1, emissiveIntensity: 0.75 })
    );
    fluxRing.position.y = 10;
    fluxRing.rotation.x = Math.PI / 2.6;
    g.add(core, fluxRing);
    this.animatedProps.push({ obj: fluxRing, kind: 'spinY', speed: 2.1, baseY: 10, phase: Math.random() * 6 });
    return g;
  }

  private createSkyPagoda(baseY: number): THREE.Group {
    const g = new THREE.Group();
    const marble = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
    const trim = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 });
    const col = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 9, 12), marble);
    col.position.y = 4.5;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.2, 8), trim);
    roof.position.y = 10.2;
    g.add(col, roof);
    this.animatedProps.push({ obj: roof, kind: 'bobY', speed: 1.4, baseY: 10.2, phase: Math.random() * 6 });
    return g;
  }

  private createQuantumBeacon(baseY: number): THREE.Group {
    const g = new THREE.Group();
    const pillar = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 14, 2.0),
      new THREE.MeshStandardMaterial({ color: 0x083344, metalness: 0.65, roughness: 0.2 })
    );
    pillar.position.y = 7;
    const holo = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.5, 0),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true })
    );
    holo.position.y = 16.5;
    g.add(pillar, holo);
    this.animatedProps.push({ obj: holo, kind: 'spinY', speed: 1.8, baseY: 16.5, phase: Math.random() * 6 });
    return g;
  }

  private createCosmicMonolith(baseY: number): THREE.Group {
    const g = new THREE.Group();
    const obelisk = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 16, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x1e1b4b, emissive: 0x4c1d95, emissiveIntensity: 0.4 })
    );
    obelisk.position.y = 8;
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(2.8, 0.16, 8, 28),
      new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.8 })
    );
    halo.position.y = 13.5;
    halo.rotation.x = Math.PI / 3;
    g.add(obelisk, halo);
    this.animatedProps.push({ obj: halo, kind: 'spinZ', speed: 1.5, baseY: 13.5, phase: Math.random() * 6 });
    return g;
  }

  public update(delta: number) {
    this.elapsed += delta;
    for (const p of this.animatedProps) {
      if (p.kind === 'spinY') {
        p.obj.rotation.y += delta * p.speed;
      } else if (p.kind === 'spinZ') {
        p.obj.rotation.z += delta * p.speed;
      } else {
        p.obj.position.y = p.baseY + Math.sin(this.elapsed * p.speed + p.phase) * 0.45;
      }
    }
  }

  public dispose() {
    this.clear();
    this.group.parent?.remove(this.group);
  }
}
