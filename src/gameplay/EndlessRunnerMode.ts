/**
 * Blob Evolution - Endless Procedural Obstacle Course Mode
 * Infinite track generation with dynamic segment pooling, hazard gauntlets,
 * rolling distance tracking, and on-the-fly evolution challenges.
 */

import * as THREE from 'three';
import { LevelDef, PlatformDef, AbsorbableObjectDef, StarCollectibleDef } from '../types/game';

export interface EndlessSegment {
  zStart: number;
  zEnd: number;
  platforms: PlatformDef[];
  absorbables: AbsorbableObjectDef[];
  stars: StarCollectibleDef[];
}

export class EndlessRunnerMode {
  public distanceTraveled: number = 0;
  public score: number = 0;
  public comboMultiplier: number = 1.0;
  public highScore: number = 0;
  public isGameOver: boolean = false;

  private currentZ: number = 0;
  private segmentIndex: number = 0;
  public activeSegments: EndlessSegment[] = [];

  constructor() {
    this.reset();
  }

  public reset() {
    this.distanceTraveled = 0;
    this.score = 0;
    this.comboMultiplier = 1.0;
    this.isGameOver = false;
    this.currentZ = 10;
    this.segmentIndex = 0;
    this.activeSegments = [];

    // Generate initial 6 segments
    for (let i = 0; i < 6; i++) {
      this.generateNextSegment();
    }
  }

  public generateNextSegment(): EndlessSegment {
    const zLength = 24.0;
    const zStart = this.currentZ;
    const zEnd = zStart - zLength;
    this.currentZ = zEnd;
    this.segmentIndex++;

    const platforms: PlatformDef[] = [];
    const absorbables: AbsorbableObjectDef[] = [];
    const stars: StarCollectibleDef[] = [];

    const segmentType = Math.floor(Math.random() * 5);

    switch (segmentType) {
      case 0: {
        // High Spring Jumps
        platforms.push({
          id: `seg_${this.segmentIndex}_p1`,
          position: { x: 0, y: 0, z: (zStart + zEnd) / 2 },
          size: { x: 8, y: 1, z: zLength },
          materialType: 'grass',
        });
        platforms.push({
          id: `seg_${this.segmentIndex}_high`,
          position: { x: 0, y: 4.5, z: zEnd + 6 },
          size: { x: 6, y: 1, z: 6 },
          materialType: 'stone',
        });
        absorbables.push({
          id: `seg_${this.segmentIndex}_abs`,
          type: 'spring',
          position: { x: 0, y: 1.2, z: zStart - 4 },
        });
        stars.push({
          id: `seg_${this.segmentIndex}_st`,
          position: { x: 0, y: 6.5, z: zEnd + 6 },
        });
        break;
      }

      case 1: {
        // Ice Slide
        platforms.push({
          id: `seg_${this.segmentIndex}_ice`,
          position: { x: 0, y: 0, z: (zStart + zEnd) / 2 },
          size: { x: 8, y: 1, z: zLength },
          materialType: 'ice',
          friction: 0.03,
        });
        absorbables.push({
          id: `seg_${this.segmentIndex}_abs`,
          type: 'ice',
          position: { x: 0, y: 1.2, z: zStart - 2 },
        });
        stars.push({
          id: `seg_${this.segmentIndex}_st1`,
          position: { x: -2.5, y: 1.5, z: (zStart + zEnd) / 2 },
        });
        stars.push({
          id: `seg_${this.segmentIndex}_st2`,
          position: { x: 2.5, y: 1.5, z: (zStart + zEnd) / 2 - 6 },
        });
        break;
      }

      case 2: {
        // Lava Hazard Crossing
        platforms.push({
          id: `seg_${this.segmentIndex}_safe1`,
          position: { x: 0, y: 0, z: zStart - 4 },
          size: { x: 8, y: 1, z: 6 },
          materialType: 'stone',
        });
        platforms.push({
          id: `seg_${this.segmentIndex}_lava`,
          position: { x: 0, y: -0.3, z: (zStart + zEnd) / 2 },
          size: { x: 10, y: 0.6, z: 12 },
          materialType: 'lava',
          isHazard: true,
          hazardType: 'lava',
        });
        platforms.push({
          id: `seg_${this.segmentIndex}_safe2`,
          position: { x: 0, y: 0, z: zEnd + 3 },
          size: { x: 8, y: 1, z: 6 },
          materialType: 'stone',
        });
        absorbables.push({
          id: `seg_${this.segmentIndex}_fire`,
          type: 'fire',
          position: { x: 0, y: 1.2, z: zStart - 3 },
        });
        stars.push({
          id: `seg_${this.segmentIndex}_st`,
          position: { x: 0, y: 1.5, z: (zStart + zEnd) / 2 },
        });
        break;
      }

      case 3: {
        // Wall Bounce Chasm
        platforms.push({
          id: `seg_${this.segmentIndex}_wall_l`,
          position: { x: -3.5, y: 4, z: (zStart + zEnd) / 2 },
          size: { x: 1, y: 8, z: 10 },
          materialType: 'rubber',
        });
        platforms.push({
          id: `seg_${this.segmentIndex}_wall_r`,
          position: { x: 3.5, y: 4, z: (zStart + zEnd) / 2 - 4 },
          size: { x: 1, y: 8, z: 10 },
          materialType: 'rubber',
        });
        platforms.push({
          id: `seg_${this.segmentIndex}_floor`,
          position: { x: 0, y: 0, z: (zStart + zEnd) / 2 },
          size: { x: 8, y: 1, z: zLength },
          materialType: 'rubber',
        });
        absorbables.push({
          id: `seg_${this.segmentIndex}_rb`,
          type: 'rubber',
          position: { x: 0, y: 1.2, z: zStart - 2 },
        });
        break;
      }

      default: {
        // High Platform Chasm
        platforms.push({
          id: `seg_${this.segmentIndex}_p1`,
          position: { x: -4, y: 0, z: zStart - 4 },
          size: { x: 5, y: 1, z: 6 },
          materialType: 'stone',
        });
        platforms.push({
          id: `seg_${this.segmentIndex}_p2`,
          position: { x: 4, y: 2, z: zEnd + 4 },
          size: { x: 5, y: 1, z: 6 },
          materialType: 'stone',
        });
        absorbables.push({
          id: `seg_${this.segmentIndex}_fe`,
          type: 'feather',
          position: { x: -4, y: 1.2, z: zStart - 4 },
        });
        break;
      }
    }

    const segment: EndlessSegment = {
      zStart,
      zEnd,
      platforms,
      absorbables,
      stars,
    };

    this.activeSegments.push(segment);
    return segment;
  }

  public update(playerZ: number, delta: number) {
    if (this.isGameOver) return;

    // Increment distance (traveling forward along negative Z)
    const dist = Math.max(0, -playerZ);
    if (dist > this.distanceTraveled) {
      this.distanceTraveled = dist;
      this.score += Math.floor(delta * 10 * this.comboMultiplier);
    }

    // Spawn new segments ahead
    if (playerZ - 40 < this.currentZ) {
      this.generateNextSegment();
    }

    // Prune distant old segments behind player
    if (this.activeSegments.length > 8) {
      this.activeSegments.shift();
    }
  }

  public compileToLevelDef(): LevelDef {
    const allPlatforms: PlatformDef[] = [];
    const allAbsorbables: AbsorbableObjectDef[] = [];
    const allStars: StarCollectibleDef[] = [];

    for (const seg of this.activeSegments) {
      allPlatforms.push(...seg.platforms);
      allAbsorbables.push(...seg.absorbables);
      allStars.push(...seg.stars);
    }

    return {
      id: 'endless_track',
      worldId: 1,
      levelNumber: 999,
      title: 'Infinite Gauntlet',
      subtitle: 'Endless Obstacle Course',
      hint: 'Absorb the right elements quickly to conquer shifting hazards!',
      playerStart: { x: 0, y: 1.2, z: 8 },
      portalPosition: { x: 0, y: -999, z: -99999 }, // No portal in endless
      timePar: 999,
      platforms: allPlatforms,
      absorbables: allAbsorbables,
      stars: allStars,
    };
  }
}
