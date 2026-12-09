/**
 * Blob Evolution - Speedrun Ghost Recorder & Holographic Replay Actor
 */

import * as THREE from 'three';
import { ActiveAbilityId, GhostFrame } from '../types/game';
import { getAbilityMeta } from '../data/evolutions';

const GHOST_STORAGE_KEY = 'blob_evolution_ghosts_v1';

export class GhostRecorder {
  private currentRecording: GhostFrame[] = [];
  private playbackFrames: GhostFrame[] = [];
  private recordSampleTimer = 0;

  public ghostGroup: THREE.Group;
  private ghostBodyMat: THREE.MeshBasicMaterial;
  private scene: THREE.Scene;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.ghostGroup = new THREE.Group();

    this.ghostBodyMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 12), this.ghostBodyMat);
    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.03, 6, 20),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.5 })
    );
    halo.rotation.x = Math.PI / 2;

    this.ghostGroup.add(body, halo);
    this.ghostGroup.visible = false;
    this.scene.add(this.ghostGroup);
  }

  public startRun(levelId: string) {
    this.currentRecording = [];
    this.recordSampleTimer = 0;
    this.playbackFrames = this.loadBestGhost(levelId);
    this.ghostGroup.visible = this.playbackFrames.length > 1;
  }

  public stopRun() {
    this.ghostGroup.visible = false;
  }

  public update(delta: number, elapsedTime: number, playerPos: THREE.Vector3, ability: ActiveAbilityId) {
    this.recordSampleTimer += delta;
    if (this.recordSampleTimer >= 0.08 && this.currentRecording.length < 1500) {
      this.recordSampleTimer = 0;
      this.currentRecording.push({
        t: Number(elapsedTime.toFixed(2)),
        x: Number(playerPos.x.toFixed(2)),
        y: Number(playerPos.y.toFixed(2)),
        z: Number(playerPos.z.toFixed(2)),
        ability,
      });
    }

    if (this.playbackFrames.length >= 2) {
      let frameA = this.playbackFrames[0];
      let frameB = this.playbackFrames[this.playbackFrames.length - 1];
      for (let i = 0; i < this.playbackFrames.length - 1; i++) {
        if (elapsedTime >= this.playbackFrames[i].t && elapsedTime <= this.playbackFrames[i + 1].t) {
          frameA = this.playbackFrames[i];
          frameB = this.playbackFrames[i + 1];
          break;
        }
      }
      if (elapsedTime > this.playbackFrames[this.playbackFrames.length - 1].t) {
        this.ghostGroup.position.set(frameB.x, frameB.y, frameB.z);
        this.ghostBodyMat.opacity = 0.15;
      } else {
        const span = Math.max(0.01, frameB.t - frameA.t);
        const alpha = THREE.MathUtils.clamp((elapsedTime - frameA.t) / span, 0, 1);
        this.ghostGroup.position.set(
          THREE.MathUtils.lerp(frameA.x, frameB.x, alpha),
          THREE.MathUtils.lerp(frameA.y, frameB.y, alpha),
          THREE.MathUtils.lerp(frameA.z, frameB.z, alpha)
        );
        const meta = getAbilityMeta(frameA.ability);
        this.ghostBodyMat.color.set(meta.color);
        this.ghostBodyMat.opacity = 0.32;
      }
      this.ghostGroup.visible = true;
    } else {
      this.ghostGroup.visible = false;
    }
  }

  public saveIfBest(levelId: string) {
    if (this.currentRecording.length < 4) return;
    try {
      const raw = localStorage.getItem(GHOST_STORAGE_KEY);
      const store: Record<string, GhostFrame[]> = raw ? JSON.parse(raw) : {};
      const existing = store[levelId];
      const newDur = this.currentRecording[this.currentRecording.length - 1].t;
      const oldDur = existing && existing.length > 0 ? existing[existing.length - 1].t : Infinity;
      if (newDur < oldDur) {
        store[levelId] = this.currentRecording;
        localStorage.setItem(GHOST_STORAGE_KEY, JSON.stringify(store));
      }
    } catch {
      // Ignore
    }
  }

  private loadBestGhost(levelId: string): GhostFrame[] {
    try {
      const raw = localStorage.getItem(GHOST_STORAGE_KEY);
      if (!raw) return [];
      const store: Record<string, GhostFrame[]> = JSON.parse(raw);
      return Array.isArray(store[levelId]) ? store[levelId] : [];
    } catch {
      return [];
    }
  }

  public dispose() {
    this.ghostGroup.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (m.material) (m.material as THREE.Material).dispose();
    });
    this.scene.remove(this.ghostGroup);
  }
}
