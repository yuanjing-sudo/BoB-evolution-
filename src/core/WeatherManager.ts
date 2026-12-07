/**
 * Blob Evolution - World-Aware Weather Manager
 * Dynamically generates ambient weather events (wind gusts, snow flurries, heavy fog,
 * thermal updrafts, and electromagnetic storms) that physically push and interact with the blob.
 */

import * as THREE from 'three';
import { WeatherType, WeatherInfo, WorldDef, Vector3D } from '../types/game';

interface WeatherParticle {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  size: number;
}

export class WeatherManager {
  private scene: THREE.Scene;
  public currentWeather: WeatherInfo;
  public windForce: THREE.Vector3 = new THREE.Vector3(0, 0, 0);

  // Timers and transitions
  private weatherTimer: number = 0;
  private weatherDuration: number = 18.0;
  private currentWorldTheme: string = 'meadows';

  // Fog reference targets
  private baseFogNear: number = 35;
  private baseFogFar: number = 95;
  private targetFogNear: number = 35;
  private targetFogFar: number = 95;

  // Weather particle system
  private particleGroup: THREE.Group;
  private particlePoints: THREE.Points;
  private particleGeo: THREE.BufferGeometry;
  private posAttr: THREE.BufferAttribute;
  private colAttr: THREE.BufferAttribute;
  private maxParticles = 600;
  private particles: WeatherParticle[] = [];

  // Wind gust oscillation
  private gustPhase: number = 0;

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

    // 1. Particle System Setup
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
        size: 0.25,
      });
    }

    this.posAttr = new THREE.BufferAttribute(positions, 3);
    this.colAttr = new THREE.BufferAttribute(colors, 3);
    this.particleGeo.setAttribute('position', this.posAttr);
    this.particleGeo.setAttribute('color', this.colAttr);

    const mat = new THREE.PointsMaterial({
      size: 0.35,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });

    this.particlePoints = new THREE.Points(this.particleGeo, mat);
    this.particleGroup.add(this.particlePoints);
  }

  public setWorld(world: WorldDef) {
    this.currentWorldTheme = world.theme;
    this.weatherTimer = 0;
    this.pickNextWeather(true);
  }

  public pickNextWeather(immediate: boolean = false) {
    this.weatherTimer = 0;
    this.weatherDuration = 14 + Math.random() * 16; // 14 to 30s per weather cycle

    const rand = Math.random();

    switch (this.currentWorldTheme) {
      case 'meadows':
        if (rand < 0.45) {
          this.setWeather('clear', 'Sunny Spring Day', 'Light refreshing breeze with drifting flower spores.', 'Sun', { x: 0, y: 0, z: 0 }, 35, 95, 0.1);
        } else if (rand < 0.8) {
          const dirX = (Math.random() > 0.5 ? 1 : -1) * (5 + Math.random() * 4);
          this.setWeather('wind_gust', 'Crosswind Breeze', `Brisk wind blowing across the meadows (${dirX > 0 ? 'East' : 'West'}).`, 'Wind', { x: dirX, y: 0, z: 0 }, 30, 85, 0.6);
        } else {
          this.setWeather('heavy_fog', 'Morning Meadow Mist', 'Cool ground fog settling low on the grass.', 'CloudFog', { x: 0, y: 0, z: 0 }, 18, 50, 0.7);
        }
        break;

      case 'frozen':
        if (rand < 0.4) {
          this.setWeather('snow_flurry', 'Blizzard Flurry', 'Fierce freezing winds and dense drifting snow.', 'Snowflake', { x: -6 - Math.random() * 5, y: -2, z: 2 }, 15, 45, 0.85);
        } else if (rand < 0.75) {
          this.setWeather('wind_gust', 'Glacial Gale', 'Biting sub-zero crosswinds pushing blobs sideways.', 'Wind', { x: 7 + Math.random() * 4, y: 0, z: -2 }, 25, 70, 0.7);
        } else {
          this.setWeather('heavy_fog', 'Whiteout Mist', 'Thick glacial frost severely obscuring distant ledges.', 'CloudFog', { x: 0, y: -1, z: 0 }, 12, 35, 0.9);
        }
        break;

      case 'factory':
        if (rand < 0.45) {
          this.setWeather('wind_gust', 'Exhaust Turbine Gale', 'Vigorous ventilation draft pushing from factory turbines.', 'Wind', { x: 0, y: 0, z: -8 - Math.random() * 4 }, 30, 85, 0.65);
        } else if (rand < 0.75) {
          this.setWeather('heavy_fog', 'Dense Industrial Smog', 'Yellow-gray chemical smog reducing visibility.', 'CloudFog', { x: 1, y: 0, z: 1 }, 15, 45, 0.8);
        } else {
          this.setWeather('clear', 'Filtered Airflow', 'Standard ventilation running.', 'Sun', { x: 0, y: 0, z: 0 }, 35, 90, 0.2);
        }
        break;

      case 'volcanic':
        if (rand < 0.45) {
          this.setWeather('thermal_updraft', 'Magma Thermal Updraft', 'Superheated air currents surging vertically from lava vents!', 'Flame', { x: 0, y: 12 + Math.random() * 6, z: 0 }, 28, 75, 0.8);
        } else if (rand < 0.8) {
          this.setWeather('wind_gust', 'Ash Storm Blast', 'Fiery embers and basalt ash sweeping the caldera.', 'Wind', { x: (Math.random() - 0.5) * 12, y: 2, z: (Math.random() - 0.5) * 8 }, 20, 55, 0.75);
        } else {
          this.setWeather('heavy_fog', 'Volcanic Smoke Haze', 'Thick sulfur smoke hanging over molten pools.', 'CloudFog', { x: 0, y: 1, z: 0 }, 14, 40, 0.85);
        }
        break;

      case 'magnetic':
        if (rand < 0.5) {
          this.setWeather('storm_flux', 'Electromagnetic Flux Gale', 'Pulsing magnetic crosswinds distorting momentum!', 'Zap', { x: (Math.random() - 0.5) * 14, y: 0, z: (Math.random() - 0.5) * 10 }, 25, 75, 0.8);
        } else if (rand < 0.8) {
          this.setWeather('wind_gust', 'Polarity Slipstream', 'Focused magnetic current accelerating travel.', 'Wind', { x: 8, y: 0, z: -4 }, 30, 85, 0.6);
        } else {
          this.setWeather('clear', 'Stable Magnetic Field', 'Calm quantum equilibrium.', 'Sun', { x: 0, y: 0, z: 0 }, 35, 95, 0.2);
        }
        break;

      case 'sky':
        if (rand < 0.45) {
          this.setWeather('wind_gust', 'High-Altitude Jetstream', 'Tremendous howling winds sweeping across floating sky islands!', 'Wind', { x: (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 5), y: 0, z: 2 }, 30, 80, 0.85);
        } else if (rand < 0.8) {
          this.setWeather('heavy_fog', 'Cumulus Cloud Bank', 'Submerged inside a dense cloud bank. Fog envelops the realm.', 'CloudFog', { x: 2, y: 0, z: 2 }, 12, 32, 0.9);
        } else {
          this.setWeather('thermal_updraft', 'Zephyr Soaring Draft', 'Upward aerodynamic thermals providing effortless flight!', 'Compass', { x: 0, y: 14, z: 0 }, 35, 95, 0.75);
        }
        break;

      default:
        this.setWeather('clear', 'Clear Sky', 'Calm ambient breeze.', 'Sun', { x: 0, y: 0, z: 0 }, 35, 95, 0.1);
        break;
    }

    if (immediate) {
      if (this.scene.fog && 'near' in this.scene.fog) {
        this.scene.fog.near = this.targetFogNear;
        this.scene.fog.far = this.targetFogFar;
      }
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
    intensity: number
  ) {
    this.currentWeather = {
      type,
      name,
      description,
      icon,
      wind,
      fogNear,
      fogFar,
      intensity,
    };
    this.targetFogNear = fogNear;
    this.targetFogFar = fogFar;

    // Configure particle colors matching weather
    const colArr = this.colAttr.array as Float32Array;
    let r = 1, g = 1, b = 1;
    if (type === 'snow_flurry') {
      r = 0.85; g = 0.95; b = 1.0;
    } else if (type === 'thermal_updraft') {
      r = 1.0; g = 0.55; b = 0.15;
    } else if (type === 'storm_flux') {
      r = 0.7; g = 0.4; b = 1.0;
    } else if (type === 'heavy_fog') {
      r = 0.85; g = 0.88; b = 0.92;
    } else {
      r = 0.9; g = 1.0; b = 0.8;
    }

    for (let i = 0; i < this.maxParticles; i++) {
      colArr[i * 3] = r;
      colArr[i * 3 + 1] = g;
      colArr[i * 3 + 2] = b;
    }
    this.colAttr.needsUpdate = true;

    if (this.onWeatherChange) {
      this.onWeatherChange(this.currentWeather);
    }
  }

  // --- Per-Frame Physics & Particle Update ---

  public update(delta: number, playerPos: THREE.Vector3) {
    this.weatherTimer += delta;
    this.gustPhase += delta * 1.8;

    // Periodic weather change
    if (this.weatherTimer >= this.weatherDuration) {
      this.pickNextWeather();
    }

    // Smoothly calculate oscillating physical wind force
    const gustFactor = 0.7 + Math.sin(this.gustPhase) * 0.3; // natural breathing variation
    const targetWindX = this.currentWeather.wind.x * gustFactor;
    const targetWindY = this.currentWeather.wind.y * gustFactor;
    const targetWindZ = this.currentWeather.wind.z * gustFactor;

    this.windForce.x = THREE.MathUtils.damp(this.windForce.x, targetWindX, 3.0, delta);
    this.windForce.y = THREE.MathUtils.damp(this.windForce.y, targetWindY, 3.0, delta);
    this.windForce.z = THREE.MathUtils.damp(this.windForce.z, targetWindZ, 3.0, delta);

    // Smooth fog transition
    if (this.scene.fog && 'near' in this.scene.fog) {
      this.scene.fog.near = THREE.MathUtils.damp(this.scene.fog.near, this.targetFogNear, 1.5, delta);
      this.scene.fog.far = THREE.MathUtils.damp(this.scene.fog.far, this.targetFogFar, 1.5, delta);
    }

    // Update weather particles around player viewport
    const posArr = this.posAttr.array as Float32Array;

    for (let i = 0; i < this.maxParticles; i++) {
      const p = this.particles[i];

      // Move with wind and gravity
      p.pos.x += (this.windForce.x * 1.5 + (Math.sin(i + this.gustPhase) * 0.5)) * delta;
      p.pos.y += (this.windForce.y * 0.8 - (this.currentWeather.type === 'snow_flurry' ? 4 : 2)) * delta;
      p.pos.z += (this.windForce.z * 1.5 + (Math.cos(i + this.gustPhase) * 0.5)) * delta;

      // Wrap around player position
      if (p.pos.y < -2) {
        p.pos.y = 22 + Math.random() * 5;
        p.pos.x = playerPos.x + (Math.random() - 0.5) * 50;
        p.pos.z = playerPos.z + (Math.random() - 0.5) * 50;
      }
      if (Math.abs(p.pos.x - playerPos.x) > 30) {
        p.pos.x = playerPos.x - Math.sign(p.pos.x - playerPos.x) * 28;
      }
      if (Math.abs(p.pos.z - playerPos.z) > 30) {
        p.pos.z = playerPos.z - Math.sign(p.pos.z - playerPos.z) * 28;
      }

      posArr[i * 3] = p.pos.x;
      posArr[i * 3 + 1] = p.pos.y;
      posArr[i * 3 + 2] = p.pos.z;
    }

    this.posAttr.needsUpdate = true;
  }

  public dispose() {
    this.scene.remove(this.particleGroup);
  }
}
