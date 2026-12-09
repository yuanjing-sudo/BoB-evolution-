/**
 * Blob Evolution - World-Aware Weather Manager
 * Generates wind gusts, snow flurries, heavy fog, and thermal updrafts across Worlds 1-8.
 */

import * as THREE from 'three';
import { WeatherType, WeatherInfo, WorldDef, Vector3D, PhysicsModifiers } from '../types/game';

interface WeatherParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
}

export class WeatherManager {
  private scene: THREE.Scene;
  public currentWeather: WeatherInfo;
  public windForce: THREE.Vector3 = new THREE.Vector3(0, 0, 0);
  public surfaceFrictionMultiplier: number = 1.0;

  private weatherTimer = 0;
  private weatherDuration = 18.0;
  private currentWorldTheme = 'meadows';
  private targetFogNear = 35;
  private targetFogFar = 95;
  private gustPhase = 0;

  private particleGroup: THREE.Group;
  private particlePoints: THREE.Points;
  private particleGeo: THREE.BufferGeometry;
  private particleMat: THREE.PointsMaterial;
  private posAttr: THREE.BufferAttribute;
  private colAttr: THREE.BufferAttribute;
  private maxParticles = 500;
  private particles: WeatherParticle[] = [];

  public onWeatherChange?: (info: WeatherInfo) => void;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.currentWeather = {
      type: 'clear',
      name: 'Gentle Breeze',
      description: 'Pleasant atmospheric conditions.',
      icon: 'Sun',
      wind: { x: 0, y: 0, z: 0 },
      fogNear: 35,
      fogFar: 95,
      intensity: 0.1,
    };

    this.particleGroup = new THREE.Group();
    this.scene.add(this.particleGroup);

    this.particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(this.maxParticles * 3);
    const colors = new Float32Array(this.maxParticles * 3);

    for (let i = 0; i < this.maxParticles; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = Math.random() * 25;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
      colors[i * 3] = 1;
      colors[i * 3 + 1] = 1;
      colors[i * 3 + 2] = 1;
      this.particles.push({
        pos: new THREE.Vector3(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]),
        vel: new THREE.Vector3(0, -2, 0),
      });
    }

    this.posAttr = new THREE.BufferAttribute(positions, 3);
    this.colAttr = new THREE.BufferAttribute(colors, 3);
    this.particleGeo.setAttribute('position', this.posAttr);
    this.particleGeo.setAttribute('color', this.colAttr);

    this.particleMat = new THREE.PointsMaterial({
      size: 0.34,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.particlePoints = new THREE.Points(this.particleGeo, this.particleMat);
    this.particlePoints.frustumCulled = false;
    this.particleGroup.add(this.particlePoints);
  }

  public setWorld(world: WorldDef) {
    this.currentWorldTheme = world.theme;
    this.pickNextWeather(true);
  }

  public pickNextWeather(immediate = false) {
    this.weatherTimer = 0;
    this.weatherDuration = 15 + Math.random() * 14;
    const rand = Math.random();

    switch (this.currentWorldTheme) {
      case 'meadows':
        if (rand < 0.45) {
          this.setWeather('clear', 'Sunny Spring Day', 'Light refreshing breeze with drifting flower spores.', 'Sun', { x: 0, y: 0, z: 0 }, 35, 95, 0.1, 'Balanced traction');
        } else if (rand < 0.8) {
          const dirX = (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 4);
          this.setWeather('wind_gust', 'Crosswind Breeze', `Brisk wind pushing blobs ${dirX > 0 ? 'East' : 'West'}.`, 'Wind', { x: dirX, y: 0, z: 0 }, 30, 85, 0.6, 'Metal resists wind');
        } else {
          this.setWeather('heavy_fog', 'Meadow Mist', 'Cool morning fog settling low across plateaus.', 'CloudFog', { x: 0, y: 0, z: 0 }, 18, 52, 0.7, 'Fire illuminates mist');
        }
        break;

      case 'frozen':
        if (rand < 0.45) {
          this.setWeather('snow_flurry', 'Blizzard Flurry', 'Slick falling snow crystals with brisk crosswinds.', 'Snowflake', { x: -6, y: -2, z: 2 }, 16, 46, 0.85, 'Slightly slicker surfaces');
        } else if (rand < 0.8) {
          this.setWeather('wind_gust', 'Glacial Gale', 'Sub-zero crosswinds sweeping the frozen ridges.', 'Wind', { x: 7, y: 0, z: -2 }, 25, 70, 0.7, 'Metal anchors tight');
        } else {
          this.setWeather('heavy_fog', 'Whiteout Mist', 'Dense frost haze shrouding deep valley edges.', 'CloudFog', { x: 0, y: -1, z: 0 }, 14, 38, 0.9);
        }
        break;

      case 'volcanic':
        if (rand < 0.5) {
          this.setWeather('thermal_updraft', 'Magma Thermal Updraft', 'Superheated air rising vertically from magma pools.', 'Flame', { x: 0, y: 12, z: 0 }, 28, 75, 0.8, 'Feather soars higher');
        } else {
          this.setWeather('wind_gust', 'Ash Storm Blast', 'Cinder winds sweeping across volcanic bridges.', 'Wind', { x: 5, y: 1, z: -4 }, 20, 56, 0.75);
        }
        break;

      case 'quantum':
      case 'cosmic':
        if (rand < 0.45) {
          this.setWeather('thermal_updraft', 'Zero-G Void Current', 'Upward tachyon currents gently lifting light blobs.', 'Zap', { x: 0, y: 9, z: 0 }, 30, 82, 0.65, 'Extended aerial hops');
        } else {
          this.setWeather('wind_gust', 'Singularity Crosswind', 'Electromagnetic jetstream across citadel platforms.', 'Wind', { x: -6, y: 0, z: -3 }, 26, 74, 0.7);
        }
        break;

      default:
        if (rand < 0.5) {
          this.setWeather('clear', 'Clear Currents', 'Calm visibility across suspended platforms.', 'Sun', { x: 0, y: 0, z: 0 }, 35, 95, 0.15);
        } else {
          this.setWeather('wind_gust', 'Altitude Jetstream', 'Steady high-altitude crosswind.', 'Wind', { x: 6, y: 0, z: 0 }, 28, 82, 0.65);
        }
        break;
    }

    if (immediate && this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.near = this.targetFogNear;
      this.scene.fog.far = this.targetFogFar;
    }
  }

  public forceWeatherType(type: WeatherType) {
    this.weatherTimer = 0;
    this.weatherDuration = 28;
    switch (type) {
      case 'wind_gust':
        this.setWeather('wind_gust', 'Gale Force Crosswind', 'Strong directional wind pushing lightweight blobs.', 'Wind', { x: 6.5, y: 0, z: -1.5 }, 28, 82, 0.7, 'Metal anchors tight');
        break;
      case 'snow_flurry':
        this.setWeather('snow_flurry', 'Blizzard Flurry', 'Sub-zero snowfall glazing platform traction.', 'Snowflake', { x: -5.5, y: -2, z: 2 }, 18, 52, 0.85, 'Lower ground friction');
        break;
      case 'heavy_fog':
        this.setWeather('heavy_fog', 'Dense Meridian Fog', 'Thick mist reducing horizon sightlines.', 'CloudFog', { x: 0, y: 0, z: 0 }, 13, 38, 0.9, 'Fire illuminates mist');
        break;
      case 'thermal_updraft':
        this.setWeather('thermal_updraft', 'Thermal Updraft', 'Warm rising currents boosting aerial hangtime.', 'Flame', { x: 0, y: 11, z: 0 }, 30, 82, 0.78, 'Feather soars higher');
        break;
      default:
        this.setWeather('clear', 'Clear Skies', 'Calm visibility and balanced traction.', 'Sun', { x: 0, y: 0, z: 0 }, 35, 95, 0.1, 'Balanced physics');
        break;
    }
    if (this.scene.fog instanceof THREE.Fog) {
      this.scene.fog.near = this.targetFogNear;
      this.scene.fog.far = this.targetFogFar;
    }
  }

  private setWeather(
    type: WeatherType,
    name: string,
    description: string,
    icon: string,
    wind: Vector3D,
    fogNear: number,
    fogFar: number,
    intensity: number,
    gameplayHint?: string
  ) {
    this.currentWeather = { type, name, description, icon, wind, fogNear, fogFar, intensity, gameplayHint };
    this.windForce.set(wind.x, wind.y, wind.z);
    this.targetFogNear = fogNear;
    this.targetFogFar = fogFar;
    this.surfaceFrictionMultiplier = type === 'snow_flurry' ? 0.62 : 1.0;

    const c = new THREE.Color(
      type === 'snow_flurry'
        ? 0xf0f9ff
        : type === 'thermal_updraft'
        ? 0xf97316
        : type === 'heavy_fog'
        ? 0x94a3b8
        : 0xe2e8f0
    );

    for (let i = 0; i < this.maxParticles; i++) {
      this.colAttr.setXYZ(i, c.r, c.g, c.b);
      this.particles[i].vel.set(
        wind.x * 1.4 + (Math.random() - 0.5) * 1.5,
        type === 'thermal_updraft' ? 4 + Math.random() * 5 : type === 'snow_flurry' ? -3 - Math.random() * 3 : -1.5,
        wind.z * 1.4 + (Math.random() - 0.5) * 1.5
      );
    }
    this.colAttr.needsUpdate = true;
    this.onWeatherChange?.(this.currentWeather);
  }

  public update(delta: number, playerPos: THREE.Vector3, activeMod?: PhysicsModifiers) {
    this.weatherTimer += delta;
    if (this.weatherTimer >= this.weatherDuration) {
      this.pickNextWeather(false);
    }

    this.gustPhase += delta * 1.3;
    if (this.currentWeather.type === 'wind_gust' || this.currentWeather.type === 'snow_flurry') {
      const gustMod = 0.75 + 0.5 * Math.sin(this.gustPhase);
      this.windForce.set(
        this.currentWeather.wind.x * gustMod,
        this.currentWeather.wind.y,
        this.currentWeather.wind.z * gustMod
      );
    } else {
      this.windForce.set(this.currentWeather.wind.x, this.currentWeather.wind.y, this.currentWeather.wind.z);
    }

    if (this.scene.fog instanceof THREE.Fog) {
      const fireBoost = activeMod?.immuneToLava ? 14 : 0;
      this.scene.fog.near = THREE.MathUtils.lerp(this.scene.fog.near, this.targetFogNear + fireBoost, delta * 0.9);
      this.scene.fog.far = THREE.MathUtils.lerp(this.scene.fog.far, this.targetFogFar + fireBoost * 1.6, delta * 0.9);
    }

    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];
      p.pos.addScaledVector(p.vel, delta);
      if (p.pos.x < playerPos.x - 30) p.pos.x += 60;
      if (p.pos.x > playerPos.x + 30) p.pos.x -= 60;
      if (p.pos.z < playerPos.z - 30) p.pos.z += 60;
      if (p.pos.z > playerPos.z + 30) p.pos.z -= 60;
      if (p.pos.y < -6) p.pos.y = 22;
      if (p.pos.y > 24) p.pos.y = -4;
      this.posAttr.setXYZ(i, p.pos.x, p.pos.y, p.pos.z);
    }
    this.posAttr.needsUpdate = true;
  }

  public dispose() {
    this.particleGeo.dispose();
    this.particleMat.dispose();
    this.scene.remove(this.particleGroup);
  }
}
