/**
 * Blob Evolution - 3D World Environment & Lighting
 * Implements warm/cool lighting rigs, horizon fog matching world themes,
 * procedural scenery props, and RoomEnvironment reflections.
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { WorldDef } from '../types/game';

export class WorldEnvironment {
  public scene: THREE.Scene;
  public dirLight: THREE.DirectionalLight;
  public hemiLight: THREE.HemisphereLight;
  public sceneryGroup: THREE.Group;

  constructor(scene: THREE.Scene, renderer: THREE.WebGLRenderer, isSoftwareGl: boolean) {
    this.scene = scene;

    // 1. Procedural Studio Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    this.scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 2. 3-Point Studio Lighting Rig
    // Warm Key Light with soft shadows
    this.dirLight = new THREE.DirectionalLight(0xfffaed, 2.2);
    this.dirLight.position.set(16, 28, 16);
    this.dirLight.castShadow = !isSoftwareGl;
    if (this.dirLight.castShadow) {
      this.dirLight.shadow.mapSize.width = 1024;
      this.dirLight.shadow.mapSize.height = 1024;
      this.dirLight.shadow.camera.near = 0.5;
      this.dirLight.shadow.camera.far = 80;
      const d = 24;
      this.dirLight.shadow.camera.left = -d;
      this.dirLight.shadow.camera.right = d;
      this.dirLight.shadow.camera.top = d;
      this.dirLight.shadow.camera.bottom = -d;
      this.dirLight.shadow.bias = -0.0005;
      this.dirLight.shadow.normalBias = 0.02;
    }
    this.scene.add(this.dirLight);

    // Cool Fill Light (Hemisphere light)
    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.4);
    this.hemiLight.position.set(0, 30, 0);
    this.scene.add(this.hemiLight);

    // Subtle Rim Light
    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.8);
    rimLight.position.set(-16, 12, -16);
    this.scene.add(rimLight);

    // Scenery Group for trees, rocks, clouds
    this.sceneryGroup = new THREE.Group();
    this.scene.add(this.sceneryGroup);
  }

  /**
   * Adapts lighting, background, fog, and distant procedural scenery to the world theme
   */
  public applyWorldTheme(world: WorldDef) {
    // 1. Sky and Fog
    const skyCol = new THREE.Color(world.skyColor);
    this.scene.background = skyCol;
    this.scene.fog = new THREE.Fog(skyCol, 35, 95);

    // 2. Clear old scenery
    while (this.sceneryGroup.children.length > 0) {
      const child = this.sceneryGroup.children[0];
      this.sceneryGroup.remove(child);
    }

    // 3. Populate thematic perimeter scenery (Trees, rocks, clouds, volcanic pillars)
    switch (world.theme) {
      case 'meadows':
        this.buildMeadowScenery();
        break;
      case 'frozen':
        this.buildFrozenScenery();
        break;
      case 'factory':
        this.buildFactoryScenery();
        break;
      case 'volcanic':
        this.buildVolcanicScenery();
        break;
      case 'magnetic':
        this.buildMagneticScenery();
        break;
      case 'sky':
        this.buildSkyScenery();
        break;
      default:
        this.buildMeadowScenery();
        break;
    }
  }

  private buildMeadowScenery() {
    // Stylized low-poly trees and rolling boundary hills
    const trunkGeo = new THREE.CylinderGeometry(0.3, 0.5, 2.5, 6);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 });
    const foliageGeo = new THREE.ConeGeometry(1.8, 3.2, 7);
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.7 });

    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const dist = 24 + Math.sin(i * 3) * 6;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 1.25;
      const foliage = new THREE.Mesh(foliageGeo, foliageMat);
      foliage.position.y = 3.5;

      tree.add(trunk, foliage);
      tree.position.set(x, -2, z);
      const s = 0.8 + Math.random() * 0.5;
      tree.scale.set(s, s, s);
      this.sceneryGroup.add(tree);
    }
  }

  private buildFrozenScenery() {
    // Snowy pine trees and icy glacial crystal spires
    const spireGeo = new THREE.ConeGeometry(1.2, 6.0, 5);
    const spireMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, roughness: 0.1, transmission: 0.8 });

    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      const dist = 26 + (i % 3) * 4;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      const spire = new THREE.Mesh(spireGeo, spireMat);
      spire.position.set(x, 1.0, z);
      spire.scale.set(1 + Math.random() * 0.5, 1 + Math.random() * 0.8, 1 + Math.random() * 0.5);
      this.sceneryGroup.add(spire);
    }
  }

  private buildFactoryScenery() {
    // Metal pillars and industrial support frames
    const pillarGeo = new THREE.BoxGeometry(1.5, 12, 1.5);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.9, roughness: 0.2 });

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const dist = 25;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(x, 4, z);
      this.sceneryGroup.add(pillar);
    }
  }

  private buildVolcanicScenery() {
    // Basalt hexagonal rock columns
    const rockGeo = new THREE.CylinderGeometry(1.2, 1.4, 7, 6);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.9 });

    for (let i = 0; i < 22; i++) {
      const angle = (i / 22) * Math.PI * 2;
      const dist = 24 + Math.sin(i * 2) * 4;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      const rock = new THREE.Mesh(rockGeo, rockMat);
      rock.position.set(x, 1.5, z);
      this.sceneryGroup.add(rock);
    }
  }

  private buildMagneticScenery() {
    // Floating purple crystal shards
    const crystalGeo = new THREE.OctahedronGeometry(1.2, 0);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x7c3aed,
      emissive: 0x581c87,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      metalness: 0.7,
    });

    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2;
      const dist = 22 + (i % 2) * 5;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      const crystal = new THREE.Mesh(crystalGeo, crystalMat);
      crystal.position.set(x, 3 + (i % 4) * 2, z);
      crystal.rotation.set(Math.random(), Math.random(), Math.random());
      this.sceneryGroup.add(crystal);
    }
  }

  private buildSkyScenery() {
    // Fluffy procedural clouds floating below and around
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 1.0,
      transparent: true,
      opacity: 0.85,
    });

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const dist = 20 + Math.sin(i) * 6;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      const cloud = new THREE.Group();
      for (let j = 0; j < 4; j++) {
        const puffGeo = new THREE.SphereGeometry(1.5 + Math.random(), 12, 12);
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        puff.position.set((j - 1.5) * 1.5, Math.random() * 0.5, (Math.random() - 0.5) * 1.2);
        cloud.add(puff);
      }
      cloud.position.set(x, -6 + Math.random() * 4, z);
      this.sceneryGroup.add(cloud);
    }
  }
}
