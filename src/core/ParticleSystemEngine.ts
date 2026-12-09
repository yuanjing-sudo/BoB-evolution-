/**
 * Blob Evolution - High-Performance Particle System Engine
 * Uses swap-remove pooling, shared geometries/materials, radial glow sprites,
 * expanding shockwaves, and shatter debris chunks with deterministic GPU disposal.
 */

import * as THREE from 'three';
import { markSharedResource } from './RendererHelpers';

interface Particle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
  gravity: number;
}

interface ShatterChunk {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotVel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxRadius: number;
}

export class ParticleSystemEngine {
  public group: THREE.Group;
  private scene: THREE.Scene;

  private maxGeneralParticles = 1000;
  private generalParticles: Particle[] = [];
  private generalPoints: THREE.Points;
  private generalGeo: THREE.BufferGeometry;
  private generalPosAttr: THREE.BufferAttribute;
  private generalColAttr: THREE.BufferAttribute;
  private generalSizeAttr: THREE.BufferAttribute;
  private generalMat: THREE.PointsMaterial;
  private particleTex: THREE.CanvasTexture;

  private shatterChunks: ShatterChunk[] = [];
  private chunkGeo: THREE.BoxGeometry;
  private chunkMats: Record<string, THREE.MeshStandardMaterial> = {};

  private shockwaves: ShockwaveRing[] = [];
  private ringGeo: THREE.RingGeometry;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.generalGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.maxGeneralParticles * 3);
    const colors = new Float32Array(this.maxGeneralParticles * 3);
    const sizes = new Float32Array(this.maxGeneralParticles);

    for (let i = 0; i < this.maxGeneralParticles; i++) {
      positions[i * 3 + 1] = -9999;
      colors[i * 3] = 1;
      colors[i * 3 + 1] = 1;
      colors[i * 3 + 2] = 1;
      sizes[i] = 0;
    }

    this.generalPosAttr = new THREE.BufferAttribute(positions, 3);
    this.generalColAttr = new THREE.BufferAttribute(colors, 3);
    this.generalSizeAttr = new THREE.BufferAttribute(sizes, 1);

    this.generalGeo.setAttribute('position', this.generalPosAttr);
    this.generalGeo.setAttribute('color', this.generalColAttr);
    this.generalGeo.setAttribute('size', this.generalSizeAttr);

    this.particleTex = this.createCircularParticleTexture();
    this.generalMat = new THREE.PointsMaterial({
      size: 0.36,
      map: this.particleTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.generalPoints = new THREE.Points(this.generalGeo, this.generalMat);
    this.generalPoints.frustumCulled = false;
    this.group.add(this.generalPoints);

    this.chunkGeo = markSharedResource(new THREE.BoxGeometry(0.25, 0.25, 0.25));
    this.ringGeo = markSharedResource(new THREE.RingGeometry(0.15, 0.32, 32));

    this.chunkMats = {
      wood: markSharedResource(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 })),
      ice: markSharedResource(new THREE.MeshStandardMaterial({ color: 0xa5f3fc, roughness: 0.15, transparent: true, opacity: 0.85 })),
      cracked_stone: markSharedResource(new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.85 })),
      reinforced_metal: markSharedResource(new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.85, roughness: 0.25 })),
    };
  }

  private createCircularParticleTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.85)');
      grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.25)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  public emitBurst(pos: THREE.Vector3, hexColor: number, count: number = 24, speed: number = 6.0) {
    const c = new THREE.Color(hexColor);
    for (let i = 0; i < count; i++) {
      if (this.generalParticles.length >= this.maxGeneralParticles) break;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const v = (0.4 + Math.random() * 0.6) * speed;
      this.generalParticles.push({
        pos: pos.clone(),
        vel: new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * v,
          Math.abs(Math.cos(phi)) * v + 1.5,
          Math.sin(phi) * Math.sin(theta) * v
        ),
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        size: 0.25 + Math.random() * 0.25,
        color: c.clone(),
        gravity: -14.0,
      });
    }
  }

  public emitTrail(pos: THREE.Vector3, hexColor: number) {
    if (this.generalParticles.length >= this.maxGeneralParticles) return;
    const c = new THREE.Color(hexColor);
    this.generalParticles.push({
      pos: new THREE.Vector3(
        pos.x + (Math.random() - 0.5) * 0.5,
        pos.y - 0.35 + Math.random() * 0.2,
        pos.z + (Math.random() - 0.5) * 0.5
      ),
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.6 + Math.random() * 0.8, (Math.random() - 0.5) * 0.8),
      life: 0,
      maxLife: 0.35 + Math.random() * 0.2,
      size: 0.28,
      color: c,
      gravity: 1.5,
    });
  }

  public spawnShockwave(pos: THREE.Vector3, hexColor: number, maxRadius: number = 6.0) {
    const mat = new THREE.MeshBasicMaterial({
      color: hexColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const mesh = new THREE.Mesh(this.ringGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(pos.x, pos.y - 0.5, pos.z);
    this.group.add(mesh);
    this.shockwaves.push({ mesh, life: 0, maxLife: 0.48, maxRadius });
  }

  public spawnShatterDebris(
    pos: THREE.Vector3,
    materialType: 'wood' | 'ice' | 'cracked_stone' | 'reinforced_metal',
    count: number = 18
  ) {
    const mat = this.chunkMats[materialType] || this.chunkMats.cracked_stone;
    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.chunkGeo, mat);
      mesh.position.set(
        pos.x + (Math.random() - 0.5) * 1.4,
        pos.y + Math.random() * 1.6,
        pos.z + (Math.random() - 0.5) * 1.4
      );
      const scale = 0.6 + Math.random() * 0.9;
      mesh.scale.setScalar(scale);
      mesh.castShadow = true;
      this.group.add(mesh);
      this.shatterChunks.push({
        mesh,
        vel: new THREE.Vector3((Math.random() - 0.5) * 10, 4 + Math.random() * 8, (Math.random() - 0.5) * 10),
        rotVel: new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 12),
        life: 0,
        maxLife: 0.85 + Math.random() * 0.5,
      });
    }
  }

  public update(delta: number) {
    // 1. Update point particles via swap-remove
    let i = this.generalParticles.length;
    while (i--) {
      const p = this.generalParticles[i];
      p.life += delta;
      if (p.life >= p.maxLife) {
        const last = this.generalParticles.length - 1;
        if (i !== last) this.generalParticles[i] = this.generalParticles[last];
        this.generalParticles.pop();
        continue;
      }
      p.vel.y += p.gravity * delta;
      p.pos.addScaledVector(p.vel, delta);
    }

    const count = this.generalParticles.length;
    for (let j = 0; j < count; j++) {
      const p = this.generalParticles[j];
      const fade = 1 - p.life / p.maxLife;
      this.generalPosAttr.setXYZ(j, p.pos.x, p.pos.y, p.pos.z);
      this.generalColAttr.setXYZ(j, p.color.r * fade, p.color.g * fade, p.color.b * fade);
      this.generalSizeAttr.setX(j, p.size * fade);
    }
    for (let j = count; j < this.maxGeneralParticles; j++) {
      this.generalPosAttr.setY(j, -9999);
      this.generalSizeAttr.setX(j, 0);
    }
    this.generalPosAttr.needsUpdate = true;
    this.generalColAttr.needsUpdate = true;
    this.generalSizeAttr.needsUpdate = true;

    // 2. Update shatter chunks
    let cIdx = this.shatterChunks.length;
    while (cIdx--) {
      const c = this.shatterChunks[cIdx];
      c.life += delta;
      if (c.life >= c.maxLife) {
        this.group.remove(c.mesh);
        const last = this.shatterChunks.length - 1;
        if (cIdx !== last) this.shatterChunks[cIdx] = this.shatterChunks[last];
        this.shatterChunks.pop();
        continue;
      }
      c.vel.y -= 24.0 * delta;
      c.mesh.position.addScaledVector(c.vel, delta);
      c.mesh.rotation.x += c.rotVel.x * delta;
      c.mesh.rotation.y += c.rotVel.y * delta;
      c.mesh.rotation.z += c.rotVel.z * delta;
      c.mesh.scale.setScalar(Math.max(0.01, 1 - c.life / c.maxLife));
    }

    // 3. Update shockwave rings
    let sIdx = this.shockwaves.length;
    while (sIdx--) {
      const s = this.shockwaves[sIdx];
      s.life += delta;
      if (s.life >= s.maxLife) {
        this.group.remove(s.mesh);
        (s.mesh.material as THREE.Material).dispose();
        const last = this.shockwaves.length - 1;
        if (sIdx !== last) this.shockwaves[sIdx] = this.shockwaves[last];
        this.shockwaves.pop();
        continue;
      }
      const pct = s.life / s.maxLife;
      const scale = 1 + pct * s.maxRadius * 4;
      s.mesh.scale.set(scale, scale, 1);
      (s.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - pct) * 0.85;
    }
  }

  public dispose() {
    this.generalGeo.dispose();
    this.generalMat.dispose();
    this.particleTex.dispose();
    this.chunkGeo.dispose();
    this.ringGeo.dispose();
    Object.values(this.chunkMats).forEach((m) => m.dispose());
    this.shockwaves.forEach((s) => (s.mesh.material as THREE.Material).dispose());
    this.shatterChunks = [];
    this.shockwaves = [];
    this.generalParticles = [];
    this.scene.remove(this.group);
  }
}
