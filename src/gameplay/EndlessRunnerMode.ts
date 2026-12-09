/**
 * Blob Evolution - Endless Procedural Obstacle Course Mode
 * 12 distinct segment archetypes with live streaming, combo multiplier, and persisted best scores.
 */

import { LevelDef, PlatformDef, AbsorbableObjectDef, StarCollectibleDef, DestructibleDef, MechanismDef, EnemyDef } from '../types/game';

export interface EndlessSegment {
  id: string;
  zStart: number;
  zEnd: number;
  platforms: PlatformDef[];
  absorbables: AbsorbableObjectDef[];
  stars: StarCollectibleDef[];
  destructibles: DestructibleDef[];
  mechanisms: MechanismDef[];
  enemies: EnemyDef[];
}

const ENDLESS_HIGHSCORE_KEY = 'blob_evolution_endless_best_v1';

export class EndlessRunnerMode {
  public distanceTraveled = 0;
  public score = 0;
  public comboMultiplier = 1.0;
  public highScore = 0;
  public bestDistance = 0;
  public isGameOver = false;

  private currentZ = 10;
  private segmentIndex = 0;
  private comboDecayTimer = 0;
  public activeSegments: EndlessSegment[] = [];

  constructor() {
    this.loadHighScore();
    this.reset();
  }

  private loadHighScore() {
    try {
      const raw = localStorage.getItem(ENDLESS_HIGHSCORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.highScore = parsed.highScore || 0;
        this.bestDistance = parsed.bestDistance || 0;
      }
    } catch {
      // Ignore
    }
  }

  public saveHighScore() {
    if (this.score > this.highScore) this.highScore = this.score;
    const dist = Math.floor(this.distanceTraveled);
    if (dist > this.bestDistance) this.bestDistance = dist;
    try {
      localStorage.setItem(ENDLESS_HIGHSCORE_KEY, JSON.stringify({ highScore: this.highScore, bestDistance: this.bestDistance }));
    } catch {
      // Ignore
    }
  }

  public addStarComboBonus() {
    this.comboMultiplier = Math.min(5.0, Number((this.comboMultiplier + 0.5).toFixed(1)));
    this.comboDecayTimer = 8.0;
    this.score += Math.floor(150 * this.comboMultiplier);
  }

  public triggerGameOver() {
    if (this.isGameOver) return;
    this.isGameOver = true;
    this.saveHighScore();
  }

  public reset() {
    this.distanceTraveled = 0;
    this.score = 0;
    this.comboMultiplier = 1.0;
    this.comboDecayTimer = 0;
    this.isGameOver = false;
    this.currentZ = 14;
    this.segmentIndex = 0;
    this.activeSegments = [];

    this.generateSafeStartSegment();
    for (let i = 0; i < 6; i++) {
      this.generateNextSegment();
    }
  }

  private generateSafeStartSegment(): EndlessSegment {
    const zStart = this.currentZ;
    const zEnd = zStart - 20;
    this.currentZ = zEnd;
    this.segmentIndex++;

    const seg: EndlessSegment = {
      id: `seg_${this.segmentIndex}`,
      zStart,
      zEnd,
      platforms: [
        { id: 'seg_start_floor', position: { x: 0, y: 0, z: (zStart + zEnd) / 2 }, size: { x: 10, y: 1, z: 20 }, materialType: 'grass' },
      ],
      absorbables: [
        { id: 'seg_start_spring', type: 'spring', position: { x: -2, y: 1.2, z: 2 } },
        { id: 'seg_start_rubber', type: 'rubber', position: { x: 2, y: 1.2, z: 2 } },
      ],
      stars: [{ id: 'seg_start_st', position: { x: 0, y: 1.6, z: -2 } }],
      destructibles: [],
      mechanisms: [],
      enemies: [],
    };
    this.activeSegments.push(seg);
    return seg;
  }

  public generateNextSegment(): EndlessSegment {
    const zLength = 24.0;
    const zStart = this.currentZ;
    const zEnd = zStart - zLength;
    this.currentZ = zEnd;
    this.segmentIndex++;
    const idx = this.segmentIndex;

    const platforms: PlatformDef[] = [];
    const absorbables: AbsorbableObjectDef[] = [];
    const stars: StarCollectibleDef[] = [];
    const destructibles: DestructibleDef[] = [];
    const mechanisms: MechanismDef[] = [];
    const enemies: EnemyDef[] = [];

    const segmentType = Math.floor(Math.random() * 12);
    switch (segmentType) {
      case 0:
        platforms.push(
          { id: `seg_${idx}_p1`, position: { x: 0, y: 0, z: (zStart + zEnd) / 2 }, size: { x: 8, y: 1, z: zLength }, materialType: 'grass' },
          { id: `seg_${idx}_hi`, position: { x: 0, y: 4.5, z: zEnd + 6 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' }
        );
        absorbables.push({ id: `seg_${idx}_abs`, type: 'spring', position: { x: 0, y: 1.2, z: zStart - 4 } });
        stars.push({ id: `seg_${idx}_st`, position: { x: 0, y: 6.4, z: zEnd + 6 } });
        break;
      case 1:
        platforms.push({ id: `seg_${idx}_ice`, position: { x: 0, y: 0, z: (zStart + zEnd) / 2 }, size: { x: 8, y: 1, z: zLength }, materialType: 'ice', friction: 0.03 });
        absorbables.push({ id: `seg_${idx}_abs`, type: 'ice', position: { x: 0, y: 1.2, z: zStart - 2 } });
        stars.push({ id: `seg_${idx}_st1`, position: { x: -2.5, y: 1.5, z: (zStart + zEnd) / 2 } }, { id: `seg_${idx}_st2`, position: { x: 2.5, y: 1.5, z: zEnd + 6 } });
        break;
      case 2:
        platforms.push(
          { id: `seg_${idx}_s1`, position: { x: 0, y: 0, z: zStart - 3.5 }, size: { x: 8, y: 1, z: 7 }, materialType: 'stone' },
          { id: `seg_${idx}_lav`, position: { x: 0, y: -0.35, z: (zStart + zEnd) / 2 }, size: { x: 10, y: 0.6, z: 11 }, materialType: 'lava', isHazard: true, hazardType: 'lava' },
          { id: `seg_${idx}_s2`, position: { x: 0, y: 0, z: zEnd + 3.5 }, size: { x: 8, y: 1, z: 7 }, materialType: 'stone' }
        );
        absorbables.push({ id: `seg_${idx}_fire`, type: 'fire', position: { x: 0, y: 1.2, z: zStart - 3 } });
        stars.push({ id: `seg_${idx}_st`, position: { x: 0, y: 1.8, z: (zStart + zEnd) / 2 } });
        break;
      case 3:
        platforms.push(
          { id: `seg_${idx}_wl`, position: { x: -3.5, y: 4, z: (zStart + zEnd) / 2 }, size: { x: 1, y: 8, z: 12 }, materialType: 'rubber' },
          { id: `seg_${idx}_wr`, position: { x: 3.5, y: 4, z: (zStart + zEnd) / 2 - 4 }, size: { x: 1, y: 8, z: 12 }, materialType: 'rubber' },
          { id: `seg_${idx}_fl`, position: { x: 0, y: 0, z: (zStart + zEnd) / 2 }, size: { x: 8, y: 1, z: zLength }, materialType: 'rubber' }
        );
        absorbables.push({ id: `seg_${idx}_rb`, type: 'rubber', position: { x: 0, y: 1.2, z: zStart - 2 } });
        stars.push({ id: `seg_${idx}_st`, position: { x: 0, y: 3.2, z: (zStart + zEnd) / 2 } });
        break;
      case 4:
        platforms.push(
          { id: `seg_${idx}_sq1`, position: { x: 0, y: 0, z: zStart - 4 }, size: { x: 6, y: 1, z: 6 }, materialType: 'squishy', isSquishy: true, squishyBounce: 1.7 },
          { id: `seg_${idx}_sq2`, position: { x: 0, y: 1.5, z: (zStart + zEnd) / 2 }, size: { x: 6, y: 1, z: 6 }, materialType: 'squishy', isSquishy: true, squishyBounce: 1.7, squishyColor: '#22d3ee' },
          { id: `seg_${idx}_sq3`, position: { x: 0, y: 0, z: zEnd + 4 }, size: { x: 7, y: 1, z: 6 }, materialType: 'grass' }
        );
        stars.push({ id: `seg_${idx}_st`, position: { x: 0, y: 5.5, z: (zStart + zEnd) / 2 } });
        break;
      case 5:
        platforms.push({ id: `seg_${idx}_fl`, position: { x: 0, y: 0, z: (zStart + zEnd) / 2 }, size: { x: 8, y: 1, z: zLength }, materialType: 'stone' });
        absorbables.push({ id: `seg_${idx}_mt`, type: 'metal', position: { x: 0, y: 1.2, z: zStart - 3 } });
        destructibles.push({ id: `seg_${idx}_wall`, position: { x: 0, y: 0.5, z: (zStart + zEnd) / 2 }, size: { x: 7.5, y: 3.2, z: 1.2 }, type: 'cracked_stone' });
        stars.push({ id: `seg_${idx}_st`, position: { x: 0, y: 1.6, z: zEnd + 5 } });
        break;
      case 6:
        platforms.push(
          { id: `seg_${idx}_p1`, position: { x: -3.5, y: 0, z: zStart - 4 }, size: { x: 5.5, y: 1, z: 7 }, materialType: 'grass' },
          { id: `seg_${idx}_p2`, position: { x: 3.5, y: 3, z: zEnd + 4 }, size: { x: 5.5, y: 1, z: 7 }, materialType: 'grass' }
        );
        absorbables.push({ id: `seg_${idx}_fe`, type: 'feather', position: { x: -3.5, y: 1.2, z: zStart - 4 } });
        mechanisms.push({ id: `seg_${idx}_vent`, type: 'wind_vent', position: { x: 0, y: -0.5, z: (zStart + zEnd) / 2 }, size: { x: 4, y: 8, z: 4 } });
        stars.push({ id: `seg_${idx}_st`, position: { x: 0, y: 5.0, z: (zStart + zEnd) / 2 } });
        break;
      case 7:
        platforms.push({ id: `seg_${idx}_conv`, position: { x: 0, y: 0, z: (zStart + zEnd) / 2 }, size: { x: 8, y: 1, z: zLength }, materialType: 'conveyor', conveyorVelocity: { x: 0, y: 0, z: -6.5 } });
        absorbables.push({ id: `seg_${idx}_mag`, type: 'magnetic', position: { x: 0, y: 1.2, z: zStart - 3 } });
        stars.push({ id: `seg_${idx}_st1`, position: { x: -3, y: 1.8, z: (zStart + zEnd) / 2 } }, { id: `seg_${idx}_st2`, position: { x: 3, y: 1.8, z: zEnd + 6 } });
        break;
      case 8:
        platforms.push(
          { id: `seg_${idx}_s1`, position: { x: 0, y: 0, z: zStart - 3 }, size: { x: 7, y: 1, z: 6 }, materialType: 'stone' },
          { id: `seg_${idx}_ferry`, position: { x: 0, y: 0.4, z: (zStart + zEnd) / 2 }, size: { x: 5, y: 1, z: 6 }, materialType: 'metal', movementDelta: { x: 3.5, y: 0, z: 0 }, movementSpeed: 1.6 },
          { id: `seg_${idx}_s2`, position: { x: 0, y: 0, z: zEnd + 3 }, size: { x: 7, y: 1, z: 6 }, materialType: 'stone' }
        );
        stars.push({ id: `seg_${idx}_st`, position: { x: 0, y: 2.2, z: (zStart + zEnd) / 2 } });
        break;
      case 9:
        platforms.push({ id: `seg_${idx}_pl`, position: { x: 0, y: 0, z: (zStart + zEnd) / 2 }, size: { x: 9, y: 1, z: zLength }, materialType: 'quantum' });
        absorbables.push({ id: `seg_${idx}_el`, type: 'electric', position: { x: 0, y: 1.2, z: zStart - 3 } });
        stars.push({ id: `seg_${idx}_st`, position: { x: 0, y: 3.2, z: (zStart + zEnd) / 2 } });
        break;
      case 10:
        platforms.push(
          { id: `seg_${idx}_b1`, position: { x: 0, y: 0, z: zStart - 3 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' },
          { id: `seg_${idx}_water`, position: { x: 0, y: -0.2, z: (zStart + zEnd) / 2 }, size: { x: 9, y: 0.8, z: 12 }, materialType: 'water', isHazard: true, hazardType: 'water' },
          { id: `seg_${idx}_b2`, position: { x: 0, y: 0, z: zEnd + 3 }, size: { x: 8, y: 1, z: 6 }, materialType: 'stone' }
        );
        absorbables.push({ id: `seg_${idx}_ice`, type: 'ice', position: { x: 0, y: 1.2, z: zStart - 3 } });
        stars.push({ id: `seg_${idx}_st`, position: { x: 0, y: 1.6, z: (zStart + zEnd) / 2 } });
        break;
      default:
        platforms.push(
          { id: `seg_${idx}_p1`, position: { x: -3.5, y: 0, z: zStart - 4 }, size: { x: 5, y: 1, z: 8 }, materialType: 'void' },
          { id: `seg_${idx}_p2`, position: { x: 3.5, y: 2.2, z: zEnd + 4 }, size: { x: 5, y: 1, z: 8 }, materialType: 'void' }
        );
        mechanisms.push({ id: `seg_${idx}_sp`, type: 'spring_pad', position: { x: -3.5, y: 0.5, z: zStart - 6 } });
        stars.push({ id: `seg_${idx}_st`, position: { x: 3.5, y: 4.0, z: zEnd + 4 } });
        break;
    }

    const segment: EndlessSegment = { id: `seg_${idx}`, zStart, zEnd, platforms, absorbables, stars, destructibles, mechanisms, enemies };
    this.activeSegments.push(segment);
    return segment;
  }

  public update(playerZ: number, delta: number): { addedSegments: EndlessSegment[]; removedSegments: EndlessSegment[] } {
    const addedSegments: EndlessSegment[] = [];
    const removedSegments: EndlessSegment[] = [];
    if (this.isGameOver) return { addedSegments, removedSegments };

    if (this.comboMultiplier > 1.0) {
      this.comboDecayTimer -= delta;
      if (this.comboDecayTimer <= 0) {
        this.comboMultiplier = Math.max(1.0, Number((this.comboMultiplier - 0.5).toFixed(1)));
        this.comboDecayTimer = 5.0;
      }
    }

    const dist = Math.max(0, -playerZ + 8);
    if (dist > this.distanceTraveled) {
      const gained = dist - this.distanceTraveled;
      this.distanceTraveled = dist;
      this.score += Math.floor(gained * 5 * this.comboMultiplier + delta * 4);
    }

    while (playerZ - 55 < this.currentZ) {
      addedSegments.push(this.generateNextSegment());
    }

    while (this.activeSegments.length > 9 && this.activeSegments[0].zEnd > playerZ + 28) {
      const dropped = this.activeSegments.shift();
      if (dropped) removedSegments.push(dropped);
    }

    return { addedSegments, removedSegments };
  }

  public compileToLevelDef(): LevelDef {
    const platforms: PlatformDef[] = [];
    const absorbables: AbsorbableObjectDef[] = [];
    const stars: StarCollectibleDef[] = [];
    const destructibles: DestructibleDef[] = [];
    const mechanisms: MechanismDef[] = [];
    const enemies: EnemyDef[] = [];

    for (const seg of this.activeSegments) {
      platforms.push(...seg.platforms);
      absorbables.push(...seg.absorbables);
      stars.push(...seg.stars);
      destructibles.push(...seg.destructibles);
      mechanisms.push(...seg.mechanisms);
      enemies.push(...seg.enemies);
    }

    return {
      id: 'endless_track',
      worldId: 1,
      levelNumber: 999,
      title: 'Infinite Gauntlet',
      subtitle: 'Endless Obstacle Course',
      hint: 'Absorb elements quickly, bounce off squishy pads, and chain stars!',
      playerStart: { x: 0, y: 1.5, z: 8 },
      portalPosition: { x: 0, y: -999, z: -99999 },
      timePar: 999,
      platforms,
      absorbables,
      stars,
      destructibles,
      mechanisms,
      enemies,
    };
  }
}
