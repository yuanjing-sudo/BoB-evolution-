/**
 * Blob Evolution - Procedural PBR Material Library
 * Pooled cached materials with software WebGL guards and UV animation updates.
 */

import * as THREE from 'three';
import { textureLibrary } from './TextureLibrary';
import { PlatformMaterialType } from '../types/game';

export interface MaterialRegistry {
  stone: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  ice: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
  metal: THREE.MeshStandardMaterial;
  lava: THREE.MeshStandardMaterial;
  water: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  bouncy: THREE.MeshStandardMaterial;
  squishy: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial;
  quantum: THREE.MeshStandardMaterial;
  void: THREE.MeshStandardMaterial;
  conveyor: THREE.MeshStandardMaterial;
  rim: THREE.MeshStandardMaterial;
  foundation: THREE.MeshStandardMaterial;
  woodCrate: THREE.MeshStandardMaterial;
  crackedStone: THREE.MeshStandardMaterial;
  iceCrate: THREE.MeshStandardMaterial;
  reinforcedMetalCrate: THREE.MeshStandardMaterial;
}

class MaterialLibraryManager {
  private cached: MaterialRegistry | null = null;
  private isSoftwareGl: boolean = false;

  public initialize(isSoftwareGl: boolean): MaterialRegistry {
    if (this.cached && this.isSoftwareGl === isSoftwareGl) {
      return this.cached;
    }
    this.isSoftwareGl = isSoftwareGl;
    const tex = textureLibrary.getTextures();

    const shared = <T extends THREE.Material>(m: T): T => {
      m.userData.sharedResource = true;
      return m;
    };

    const iceMat = isSoftwareGl
      ? shared(
          new THREE.MeshStandardMaterial({
            map: tex.iceAlbedo,
            roughnessMap: tex.iceRoughness,
            color: 0xbaf3ff,
            roughness: 0.14,
            metalness: 0.12,
            transparent: true,
            opacity: 0.88,
          })
        )
      : shared(
          new THREE.MeshPhysicalMaterial({
            map: tex.iceAlbedo,
            roughnessMap: tex.iceRoughness,
            color: 0xcffafe,
            roughness: 0.08,
            metalness: 0.05,
            transmission: 0.4,
            transparent: true,
            opacity: 0.92,
            ior: 1.31,
          })
        );

    const squishyMat = isSoftwareGl
      ? shared(
          new THREE.MeshStandardMaterial({
            map: tex.squishyAlbedo,
            color: 0xe879f9,
            emissive: 0xa21caf,
            emissiveIntensity: 0.38,
            roughness: 0.15,
            transparent: true,
            opacity: 0.94,
          })
        )
      : shared(
          new THREE.MeshPhysicalMaterial({
            map: tex.squishyAlbedo,
            color: 0xe879f9,
            emissive: 0xa21caf,
            emissiveIntensity: 0.35,
            roughness: 0.12,
            clearcoat: 0.9,
            clearcoatRoughness: 0.1,
            transparent: true,
            opacity: 0.94,
          })
        );

    this.cached = {
      grass: shared(
        new THREE.MeshStandardMaterial({
          map: tex.grassAlbedo,
          roughnessMap: tex.grassRoughness,
          roughness: 0.85,
          metalness: 0.02,
        })
      ),
      stone: shared(
        new THREE.MeshStandardMaterial({
          map: tex.stoneAlbedo,
          bumpMap: tex.stoneBump,
          bumpScale: 0.08,
          roughness: 0.78,
          metalness: 0.08,
        })
      ),
      ice: iceMat,
      metal: shared(
        new THREE.MeshStandardMaterial({
          map: tex.metalAlbedo,
          roughnessMap: tex.metalRoughness,
          roughness: 0.25,
          metalness: 0.88,
        })
      ),
      lava: shared(
        new THREE.MeshStandardMaterial({
          map: tex.lavaAlbedo,
          emissiveMap: tex.lavaEmissive,
          emissive: new THREE.Color(0xf97316),
          emissiveIntensity: 0.95,
          roughness: 0.45,
        })
      ),
      water: shared(
        new THREE.MeshStandardMaterial({
          map: tex.waterAlbedo,
          color: 0x38bdf8,
          emissive: 0x0369a1,
          emissiveIntensity: 0.25,
          roughness: 0.1,
          metalness: 0.1,
          transparent: true,
          opacity: 0.84,
        })
      ),
      rubber: shared(
        new THREE.MeshStandardMaterial({
          map: tex.rubberAlbedo,
          roughness: 0.3,
          metalness: 0.05,
        })
      ),
      bouncy: shared(
        new THREE.MeshStandardMaterial({
          map: tex.rubberAlbedo,
          color: 0xfbbf24,
          emissive: 0xd97706,
          emissiveIntensity: 0.2,
          roughness: 0.2,
        })
      ),
      squishy: squishyMat,
      quantum: shared(
        new THREE.MeshStandardMaterial({
          map: tex.quantumAlbedo,
          emissive: 0x06b6d4,
          emissiveIntensity: 0.22,
          roughness: 0.28,
          metalness: 0.55,
        })
      ),
      void: shared(
        new THREE.MeshStandardMaterial({
          map: tex.voidAlbedo,
          emissive: 0x7c3aed,
          emissiveIntensity: 0.28,
          roughness: 0.35,
          metalness: 0.45,
        })
      ),
      conveyor: shared(
        new THREE.MeshStandardMaterial({
          map: tex.conveyorAlbedo,
          roughness: 0.5,
          metalness: 0.5,
        })
      ),
      rim: shared(
        new THREE.MeshStandardMaterial({
          map: tex.rimAlbedo,
          color: 0xe2e8f0,
          roughness: 0.38,
          metalness: 0.25,
        })
      ),
      foundation: shared(
        new THREE.MeshStandardMaterial({
          map: tex.stoneAlbedo,
          color: 0x1e293b,
          roughness: 0.9,
          metalness: 0.1,
        })
      ),
      woodCrate: shared(
        new THREE.MeshStandardMaterial({
          map: tex.woodAlbedo,
          roughness: 0.82,
          metalness: 0.05,
        })
      ),
      crackedStone: shared(
        new THREE.MeshStandardMaterial({
          map: tex.crackedStoneAlbedo,
          bumpMap: tex.stoneBump,
          bumpScale: 0.12,
          roughness: 0.88,
        })
      ),
      iceCrate: shared(
        new THREE.MeshStandardMaterial({
          map: tex.iceAlbedo,
          color: 0xa5f3fc,
          emissive: 0x06b6d4,
          emissiveIntensity: 0.2,
          roughness: 0.15,
          transparent: true,
          opacity: 0.86,
        })
      ),
      reinforcedMetalCrate: shared(
        new THREE.MeshStandardMaterial({
          map: tex.metalAlbedo,
          color: 0x475569,
          roughness: 0.22,
          metalness: 0.92,
        })
      ),
    };

    return this.cached;
  }

  public getPlatformMaterial(matType: PlatformMaterialType): THREE.Material {
    const reg = this.initialize(this.isSoftwareGl);
    return reg[matType] || reg.stone;
  }

  public updateAnimatedTextures(delta: number) {
    const tex = textureLibrary.getTextures();
    tex.lavaAlbedo.offset.x = (tex.lavaAlbedo.offset.x + delta * 0.06) % 1;
    tex.lavaAlbedo.offset.y = (tex.lavaAlbedo.offset.y + delta * 0.04) % 1;
    tex.lavaEmissive.offset.copy(tex.lavaAlbedo.offset);
    tex.waterAlbedo.offset.x = (tex.waterAlbedo.offset.x + delta * 0.1) % 1;
    tex.waterAlbedo.offset.y = (tex.waterAlbedo.offset.y + delta * 0.05) % 1;
    tex.conveyorAlbedo.offset.y = (tex.conveyorAlbedo.offset.y - delta * 0.75) % 1;
    tex.quantumAlbedo.offset.x = (tex.quantumAlbedo.offset.x + delta * 0.03) % 1;
  }
}

export const materialLibrary = new MaterialLibraryManager();
