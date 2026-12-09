/**
 * Blob Evolution - 3D World Environment & Lighting
 * Studio RoomEnvironment reflections, 3-point shadows following player,
 * and procedural biome perimeter props across Worlds 1-8.
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { WorldDef } from '../types/game';
import { disposeObject3D } from './RendererHelpers';

export class WorldEnvironment {
  public scene: THREE.Scene;
  public dirLight: THREE.DirectionalLight;
  public hemiLight: THREE.HemisphereLight;
  public rimLight: THREE.DirectionalLight;
  public sceneryGroup: THREE.Group;
  private isSoftwareGl: boolean;
  private envRT: THREE.WebGLRenderTarget | null = null;

  constructor(scene: THREE.Scene, renderer: THREE.WebGLRenderer, isSoftwareGl: boolean) {
    this.scene = scene;
    this.isSoftwareGl = isSoftwareGl;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmremGenerator.dispose();

    this.dirLight = new THREE.DirectionalLight(0xfffaed, 2.2);
    this.dirLight.position.set(16, 28, 16);
    this.dirLight.castShadow = !isSoftwareGl;
    if (this.dirLight.castShadow) {
      this.dirLight.shadow.mapSize.width = 1024;
      this.dirLight.shadow.mapSize.height = 1024;
      this.dirLight.shadow.camera.near = 0.5;
      this.dirLight.shadow.camera.far = 85;
      const d = 26;
      this.dirLight.shadow.camera.left = -d;
      this.dirLight.shadow.camera.right = d;
      this.dirLight.shadow.camera.top = d;
      this.dirLight.shadow.camera.bottom = -d;
      this.dirLight.shadow.bias = -0.0005;
      this.dirLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.dirLight);

    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.4);
    this.hemiLight.position.set(0, 30, 0);
    this.scene.add(this.hemiLight);

    this.rimLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
    this.rimLight.position.set(-16, 12, -16);
    this.scene.add(this.rimLight);

    this.sceneryGroup = new THREE.Group();
    this.scene.add(this.sceneryGroup);
  }

  public followPlayer(playerPos: THREE.Vector3) {
    if (!this.dirLight.castShadow) return;
    this.dirLight.position.set(playerPos.x + 16, playerPos.y + 28, playerPos.z + 16);
    this.dirLight.target.position.set(playerPos.x, playerPos.y, playerPos.z);
    this.dirLight.target.updateMatrixWorld();
  }

  public applyWorldTheme(world: WorldDef) {
    const skyCol = new THREE.Color(world.skyColor);
    this.scene.background = skyCol;
    this.scene.fog = new THREE.Fog(skyCol, 35, 95);

    while (this.sceneryGroup.children.length > 0) {
      const child = this.sceneryGroup.children[0];
      this.sceneryGroup.remove(child);
      disposeObject3D(child);
    }

    switch (world.theme) {
      case 'meadows':
        this.hemiLight.color.setHex(0xdbeafe);
        this.hemiLight.groundColor.setHex(0x14532d);
        this.buildPerimeterProps(0x22c55e, 0x78350f, 'trees');
        break;
      case 'frozen':
        this.hemiLight.color.setHex(0xe0f2fe);
        this.hemiLight.groundColor.setHex(0x0f172a);
        this.buildPerimeterProps(0xa5f3fc, 0x38bdf8, 'spires');
        break;
      case 'factory':
        this.hemiLight.color.setHex(0xfef3c7);
        this.hemiLight.groundColor.setHex(0x334155);
        this.buildPerimeterProps(0x64748b, 0xf59e0b, 'towers');
        break;
      case 'volcanic':
        this.hemiLight.color.setHex(0xfdba74);
        this.hemiLight.groundColor.setHex(0x450a0a);
        this.buildPerimeterProps(0x292524, 0xf97316, 'volcanoes');
        break;
      case 'magnetic':
        this.hemiLight.color.setHex(0xc4b5fd);
        this.hemiLight.groundColor.setHex(0x1e1b4b);
        this.buildPerimeterProps(0x6366f1, 0xec4899, 'monoliths');
        break;
      case 'quantum':
        this.hemiLight.color.setHex(0x67e8f9);
        this.hemiLight.groundColor.setHex(0x083344);
        this.buildPerimeterProps(0x06b6d4, 0x38bdf8, 'monoliths');
        break;
      case 'cosmic':
        this.hemiLight.color.setHex(0xf472b6);
        this.hemiLight.groundColor.setHex(0x1e1b4b);
        this.buildPerimeterProps(0x9333ea, 0xec4899, 'spires');
        break;
      default:
        this.hemiLight.color.setHex(0xf0f9ff);
        this.hemiLight.groundColor.setHex(0x38bdf8);
        this.buildPerimeterProps(0xffffff, 0xbae6fd, 'clouds');
        break;
    }
  }

  private buildPerimeterProps(
    primaryHex: number,
    accentHex: number,
    style: 'trees' | 'spires' | 'towers' | 'volcanoes' | 'monoliths' | 'clouds'
  ) {
    const primaryMat = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.7 });
    const accentMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: style === 'volcanoes' || style === 'monoliths' ? accentHex : 0x000000,
      emissiveIntensity: style === 'volcanoes' || style === 'monoliths' ? 0.35 : 0,
      roughness: 0.4,
    });

    const count = this.isSoftwareGl ? 12 : 20;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const radius = 34 + (i % 3) * 8;
      const g = new THREE.Group();
      g.position.set(Math.cos(a) * radius, -5 + (i % 4), Math.sin(a) * radius);

      if (style === 'trees') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.55, 4, 8), accentMat);
        trunk.position.y = 2;
        const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 0), primaryMat);
        crown.position.y = 5;
        g.add(trunk, crown);
      } else if (style === 'clouds') {
        for (let c = 0; c < 3; c++) {
          const puff = new THREE.Mesh(new THREE.SphereGeometry(2.2 - c * 0.3, 10, 10), primaryMat);
          puff.position.set((c - 1) * 1.6, 1 + (c % 2), 0);
          g.add(puff);
        }
      } else if (style === 'towers') {
        const col = new THREE.Mesh(new THREE.BoxGeometry(2.8, 12, 2.8), primaryMat);
        col.position.y = 6;
        const beacon = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.5, 3.1), accentMat);
        beacon.position.y = 11.2;
        g.add(col, beacon);
      } else {
        const spire = new THREE.Mesh(new THREE.ConeGeometry(2.8, 13, 6), primaryMat);
        spire.position.y = 6.5;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.16, 6, 16), accentMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 8;
        g.add(spire, ring);
      }

      this.sceneryGroup.add(g);
    }
  }

  public dispose() {
    while (this.sceneryGroup.children.length > 0) {
      const c = this.sceneryGroup.children[0];
      this.sceneryGroup.remove(c);
      disposeObject3D(c);
    }
    this.scene.remove(this.sceneryGroup);
    if (this.envRT) {
      this.envRT.dispose();
      this.envRT = null;
    }
  }
}
