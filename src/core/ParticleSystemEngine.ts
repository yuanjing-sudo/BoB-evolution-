/**
 * Blob Evolution - Advanced Particle System Engine
 * High-performance 3D particle manager for absorption vortices, shatter debris physics,
 * shockwaves, trail emitters, lightning sparks, and atmospheric weather effects.
 */

import * as THREE from 'three';

interface Particle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  size: number;
  color: THREE.Color;
  rotSpeed?: number;
  gravity?: number;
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
  growSpeed: number;
}

export class ParticleSystemEngine {
  public group: THREE.Group;
  private scene: THREE.Scene;

  // General BufferGeometry Particle Pool
  private maxGeneralParticles = 800;
  private generalParticles: Particle[] = [];
  private generalPoints: THREE.Points;
  private generalGeo: THREE.BufferGeometry;
  private generalPosAttr: THREE.BufferAttribute;
  private generalColAttr: THREE.BufferAttribute;
  private generalSizeAttr: THREE.BufferAttribute;

  // Shatter debris meshes
  private shatterChunks: ShatterChunk[] = [];
  private chunkGeo: THREE.BoxGeometry;

  // Shockwave flat rings
  private shockwaves: ShockwaveRing[] = [];
  private ringGeo: THREE.RingGeometry;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // 1. General Points Particle System
    this.generalGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.maxGeneralParticles * 3);
    const colors = new Float32Array(this.maxGeneralParticles * 3);
    const sizes = new Float32Array(this.maxGeneralParticles);

    // Start with all offscreen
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

    // Procedural soft round particle texture
    const particleTex = this.createCircularParticleTexture();
    const generalMat = new THREE.PointsMaterial({
      size: 0.35,
      map: particleTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.generalPoints = new THREE.Points(this.generalGeo, generalMat);
    this.group.add(this.generalPoints);

    // 2. Pre-allocate shatter debris geometry
    this.chunkGeo = new THREE.BoxGeometry(0.25, 0.25, 0.25);
    this.ringGeo = new THREE.RingGeometry(0.1, 0.3, 32);
  }

  private createCircularParticleTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
      grad.addColorStop(0.7, 'rgba(255, 255, 255, 0.2)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // --- Particle Spawning ---

  public emitVortex(targetPos: THREE.Vector3, originPos: THREE.Vector3, colorHex: number, count: number = 30) {
    const col = new THREE.Color(colorHex);
    for (let i = 0; i < count; i++) {
      if (this.generalParticles.length >= this.maxGeneralParticles) break;

      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const radius = 1.8 + Math.random() * 1.5;
      const startP = new THREE.Vector3(
        originPos.x + Math.cos(angle) * radius,
        originPos.y + (Math.random() - 0.5) * 1.5,
        originPos.z + Math.sin(angle) * radius
      );

      // Inward spiraling velocity towards target
      const dirToTarget = targetPos.clone().sub(startP).normalize();
      const tangent = new THREE.Vector3(-dirToTarget.z, 0, dirToTarget.x).normalize();
      const vel = dirToTarget.multiplyScalar(4.5 + Math.random() * 3).add(tangent.multiplyScalar(3.0));

      this.generalParticles.push({
        pos: startP,
        vel,
        life: 0,
        maxLife: 0.6 + Math.random() * 0.4,
        size: 0.35 + Math.random() * 0.25,
        color: col.clone(),
        gravity: 0,
      });
    }
  }

  public emitBurst(pos: THREE.Vector3, colorHex: number, count: number = 24, speed: number = 6.0) {
    const col = new THREE.Color(colorHex);
    for (let i = 0; i < count; i++) {
      if (this.generalParticles.length >= this.maxGeneralParticles) break;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const vel = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi) + 0.3,
        Math.sin(phi) * Math.sin(theta)
      ).multiplyScalar(speed * (0.5 + Math.random() * 0.8));

      this.generalParticles.push({
        pos: pos.clone(),
        vel,
        life: 0,
        maxLife: 0.5 + Math.random() * 0.5,
        size: 0.3 + Math.random() * 0.2,
        color: col.clone(),
        gravity: -14,
      });
    }
  }

  public emitTrail(pos: THREE.Vector3, colorHex: number, scale: number = 1.0) {
    if (this.generalParticles.length >= this.maxGeneralParticles) return;

    this.generalParticles.push({
      pos: pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * 0.4)),
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.8, Math.random() * 0.8, (Math.random() - 0.5) * 0.8),
      life: 0,
      maxLife: 0.4 + Math.random() * 0.3,
      size: 0.25 * scale,
      color: new THREE.Color(colorHex),
      gravity: 1.0, // slight rise
    });
  }

  public spawnShockwave(center: THREE.Vector3, colorHex: number, maxRadius: number = 4.5) {
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(this.ringGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(center.x, center.y + 0.05, center.z);
    this.group.add(mesh);

    this.shockwaves.push({
      mesh,
      life: 0,
      maxLife: 0.5,
      maxRadius,
      growSpeed: maxRadius / 0.5,
    });
  }

  public spawnShatterDebris(pos: THREE.Vector3, materialType: 'wood' | 'cracked_stone' | 'ice', count: number = 16) {
    const color = materialType === 'wood' ? 0x92400e : materialType === 'ice' ? 0xcffafe : 0x64748b;
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.7,
      metalness: 0.1,
    });

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(this.chunkGeo, mat);
      const startP = pos.clone().add(new THREE.Vector3(
        (Math.random() - 0.5) * 1.5,
        Math.random() * 1.5,
        (Math.random() - 0.5) * 1.5
      ));
      mesh.position.copy(startP);
      mesh.scale.setScalar(0.6 + Math.random() * 0.8);
      mesh.castShadow = true;
      this.group.add(mesh);

      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        4 + Math.random() * 8,
        (Math.random() - 0.5) * 10
      );

      const rotVel = new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12
      );

      this.shatterChunks.push({
        mesh,
        vel,
        rotVel,
        life: 0,
        maxLife: 1.2 + Math.random() * 0.6,
      });
    }
  }

  // --- Per-Frame Update ---

  public update(delta: number) {
    const posArr = this.generalPosAttr.array as Float32Array;
    const colArr = this.generalColAttr.array as Float32Array;
    const sizeArr = this.generalSizeAttr.array as Float32Array;

    // 1. Update general particles
    for (let i = this.generalParticles.length - 1; i >= 0; i--) {
      const p = this.generalParticles[i];
      p.life += delta;

      if (p.life >= p.maxLife) {
        // Remove particle
        this.generalParticles.splice(i, 1);
        posArr[i * 3 + 1] = -9999;
        sizeArr[i] = 0;
        continue;
      }

      // Physics step
      if (p.gravity) {
        p.vel.y += p.gravity * delta;
      }
      p.pos.addScaledVector(p.vel, delta);

      // Fade size & opacity over life
      const progress = p.life / p.maxLife;
      const alpha = 1.0 - progress;
      const currentSize = p.size * (1.0 - progress * 0.5);

      posArr[i * 3] = p.pos.x;
      posArr[i * 3 + 1] = p.pos.y;
      posArr[i * 3 + 2] = p.pos.z;

      colArr[i * 3] = p.color.r * alpha;
      colArr[i * 3 + 1] = p.color.g * alpha;
      colArr[i * 3 + 2] = p.color.b * alpha;

      sizeArr[i] = currentSize;
    }

    // Clear unused slots in buffer
    for (let i = this.generalParticles.length; i < this.maxGeneralParticles; i++) {
      posArr[i * 3 + 1] = -9999;
      sizeArr[i] = 0;
    }

    this.generalPosAttr.needsUpdate = true;
    this.generalColAttr.needsUpdate = true;
    this.generalSizeAttr.needsUpdate = true;

    // 2. Update Shatter Debris
    for (let i = this.shatterChunks.length - 1; i >= 0; i--) {
      const c = this.shatterChunks[i];
      c.life += delta;

      if (c.life >= c.maxLife) {
        this.group.remove(c.mesh);
        this.shatterChunks.splice(i, 1);
        continue;
      }

      // Gravity and bounce on floor
      c.vel.y -= 28.0 * delta;
      c.mesh.position.addScaledVector(c.vel, delta);
      c.mesh.rotation.x += c.rotVel.x * delta;
      c.mesh.rotation.y += c.rotVel.y * delta;
      c.mesh.rotation.z += c.rotVel.z * delta;

      if (c.mesh.position.y < 0.2) {
        c.mesh.position.y = 0.2;
        c.vel.y = -c.vel.y * 0.45;
        c.vel.x *= 0.8;
        c.vel.z *= 0.8;
      }

      const fade = Math.max(0, 1.0 - c.life / c.maxLife);
      c.mesh.scale.setScalar(fade * 0.8);
    }

    // 3. Update Shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life += delta;

      if (sw.life >= sw.maxLife) {
        this.group.remove(sw.mesh);
        this.shockwaves.splice(i, 1);
        continue;
      }

      const progress = sw.life / sw.maxLife;
      const r = progress * sw.maxRadius;
      sw.mesh.scale.set(r, r, 1);
      (sw.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - progress) * 0.8;
    }
  }

  public clearAll() {
    this.generalParticles = [];
    for (const c of this.shatterChunks) {
      this.group.remove(c.mesh);
    }
    this.shatterChunks = [];
    for (const sw of this.shockwaves) {
      this.group.remove(sw.mesh);
    }
    this.shockwaves = [];
  }
}
