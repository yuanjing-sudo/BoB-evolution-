/**
 * Blob Evolution - Procedural CanvasTexture Generator Library
 * Generates tileable CanvasTexture sets (albedo + roughness + bump + emissive)
 * with zero external asset URLs and proper SRGB vs NoColorSpace tagging.
 */

import * as THREE from 'three';

export interface TextureBundle {
  grassAlbedo: THREE.CanvasTexture;
  grassRoughness: THREE.CanvasTexture;
  stoneAlbedo: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  iceAlbedo: THREE.CanvasTexture;
  iceRoughness: THREE.CanvasTexture;
  metalAlbedo: THREE.CanvasTexture;
  metalRoughness: THREE.CanvasTexture;
  lavaAlbedo: THREE.CanvasTexture;
  lavaEmissive: THREE.CanvasTexture;
  waterAlbedo: THREE.CanvasTexture;
  rubberAlbedo: THREE.CanvasTexture;
  squishyAlbedo: THREE.CanvasTexture;
  quantumAlbedo: THREE.CanvasTexture;
  voidAlbedo: THREE.CanvasTexture;
  conveyorAlbedo: THREE.CanvasTexture;
  woodAlbedo: THREE.CanvasTexture;
  crackedStoneAlbedo: THREE.CanvasTexture;
  rimAlbedo: THREE.CanvasTexture;
}

function makeCanvas(size = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.userData.sharedResource = true;
  tex.needsUpdate = true;
  return tex;
}

class TextureLibraryManager {
  private bundle: TextureBundle | null = null;

  public getTextures(): TextureBundle {
    if (this.bundle) return this.bundle;

    this.bundle = {
      grassAlbedo: this.createGrassAlbedo(),
      grassRoughness: this.createNoiseDataMap(140, 220),
      stoneAlbedo: this.createStoneAlbedo('#475569', '#64748b', '#334155'),
      stoneBump: this.createNoiseDataMap(90, 210),
      iceAlbedo: this.createIceAlbedo(),
      iceRoughness: this.createNoiseDataMap(20, 75),
      metalAlbedo: this.createMetalAlbedo(),
      metalRoughness: this.createNoiseDataMap(45, 115),
      lavaAlbedo: this.createLavaAlbedo(),
      lavaEmissive: this.createLavaEmissive(),
      waterAlbedo: this.createWaterAlbedo(),
      rubberAlbedo: this.createRubberAlbedo(),
      squishyAlbedo: this.createSquishyAlbedo(),
      quantumAlbedo: this.createQuantumAlbedo(),
      voidAlbedo: this.createVoidAlbedo(),
      conveyorAlbedo: this.createConveyorAlbedo(),
      woodAlbedo: this.createWoodAlbedo(),
      crackedStoneAlbedo: this.createStoneAlbedo('#78716c', '#a8a29e', '#292524', true),
      rimAlbedo: this.createStoneAlbedo('#cbd5e1', '#e2e8f0', '#94a3b8'),
    };
    return this.bundle;
  }

  private createGrassAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      const x = (i * 73) % 256;
      const y = (i * 137) % 256;
      ctx.fillStyle = i % 3 === 0 ? '#4ade80' : i % 3 === 1 ? '#16a34a' : '#86efac';
      ctx.fillRect(x, y, 4, 9);
    }
    return finalizeTexture(c, true, 2, 2);
  }

  private createStoneAlbedo(base: string, hi: string, crack: string, heavyCracks = false): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = i % 2 === 0 ? hi : crack;
      ctx.globalAlpha = 0.22;
      ctx.fillRect((i * 47) % 240, (i * 91) % 240, 24, 16);
    }
    ctx.globalAlpha = 0.65;
    ctx.strokeStyle = crack;
    ctx.lineWidth = heavyCracks ? 4 : 2;
    const count = heavyCracks ? 14 : 6;
    for (let i = 0; i < count; i++) {
      ctx.beginPath();
      const sx = (i * 53) % 256;
      const sy = (i * 89) % 256;
      ctx.moveTo(sx, sy);
      ctx.lineTo((sx + 38) % 256, (sy + 27) % 256);
      ctx.lineTo((sx + 64) % 256, (sy + 6) % 256);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return finalizeTexture(c, true, 2, 2);
  }

  private createIceAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    const grad = ctx.createLinearGradient(0, 0, 256, 256);
    grad.addColorStop(0, '#cffafe');
    grad.addColorStop(0.5, '#67e8f9');
    grad.addColorStop(1, '#a5f3fc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * 24);
      ctx.lineTo(256, (i * 24 + 90) % 256);
      ctx.stroke();
    }
    return finalizeTexture(c, true, 2, 2);
  }

  private createMetalAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, 248, 248);
    ctx.strokeRect(128, 4, 124, 248);
    ctx.strokeRect(4, 128, 248, 124);
    const rivets = [
      [14, 14], [116, 14], [140, 14], [242, 14],
      [14, 116], [242, 116], [14, 140], [242, 140],
      [14, 242], [116, 242], [140, 242], [242, 242],
    ];
    ctx.fillStyle = '#cbd5e1';
    for (const [rx, ry] of rivets) {
      ctx.beginPath();
      ctx.arc(rx, ry, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTexture(c, true, 2, 2);
  }

  private createLavaAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#facc15';
      ctx.beginPath();
      ctx.arc((i * 61) % 256, (i * 97) % 256, 14 + (i % 12), 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTexture(c, true, 2, 2);
  }

  private createLavaEmissive(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 32; i++) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc((i * 71) % 256, (i * 43) % 256, 10 + (i % 9), 0, Math.PI * 2);
      ctx.fill();
    }
    return finalizeTexture(c, true, 2, 2);
  }

  private createWaterAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    const g = ctx.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, '#0284c7');
    g.addColorStop(1, '#38bdf8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(224,242,254,0.45)';
    ctx.lineWidth = 3;
    for (let y = 16; y < 256; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(64, y - 10, 192, y + 10, 256, y);
      ctx.stroke();
    }
    return finalizeTexture(c, true, 2, 2);
  }

  private createRubberAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    ctx.fillStyle = '#ec4899';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#f472b6';
    for (let x = 16; x < 256; x += 32) {
      for (let y = 16; y < 256; y += 32) {
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return finalizeTexture(c, true, 2, 2);
  }

  private createSquishyAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, '#f5d0fe');
    g.addColorStop(0.6, '#d946ef');
    g.addColorStop(1, '#a21caf');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(128, 128, 86, 0, Math.PI * 2);
    ctx.stroke();
    return finalizeTexture(c, true, 1, 1);
  }

  private createQuantumAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    ctx.fillStyle = '#22d3ee';
    ctx.fillRect(118, 118, 20, 20);
    return finalizeTexture(c, true, 2, 2);
  }

  private createVoidAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;
    ctx.strokeRect(8, 8, 240, 240);
    for (let i = 0; i < 45; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#c084fc';
      ctx.fillRect((i * 59) % 252, (i * 83) % 252, 3, 3);
    }
    return finalizeTexture(c, true, 2, 2);
  }

  private createConveyorAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 10;
    for (let y = 32; y < 256; y += 64) {
      ctx.beginPath();
      ctx.moveTo(32, y + 20);
      ctx.lineTo(128, y - 16);
      ctx.lineTo(224, y + 20);
      ctx.stroke();
    }
    return finalizeTexture(c, true, 2, 2);
  }

  private createWoodAlbedo(): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(256);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#78350f';
    for (let y = 0; y < 256; y += 32) {
      ctx.fillRect(0, y, 256, 4);
    }
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 244, 244);
    ctx.beginPath();
    ctx.moveTo(6, 6);
    ctx.lineTo(250, 250);
    ctx.stroke();
    return finalizeTexture(c, true, 1, 1);
  }

  private createNoiseDataMap(minGray: number, maxGray: number): THREE.CanvasTexture {
    const [c, ctx] = makeCanvas(128);
    const img = ctx.createImageData(128, 128);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(minGray + Math.random() * (maxGray - minGray));
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return finalizeTexture(c, false, 2, 2);
  }
}

export const textureLibrary = new TextureLibraryManager();
