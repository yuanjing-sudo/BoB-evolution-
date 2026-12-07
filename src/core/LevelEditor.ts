/**
 * Blob Evolution - Level Editor Core
 * In-browser interactive 3D level designer with grid placement, raycast editing,
 * test playing, and JSON serialization.
 */

import * as THREE from 'three';
import { LevelDef, PlatformDef, AbsorbableObjectDef, StarCollectibleDef, MechanismDef, DestructibleDef } from '../types/game';
import { ObjectFactory } from './ObjectFactory';

export type EditorTool =
  | 'platform_grass'
  | 'platform_stone'
  | 'platform_ice'
  | 'platform_metal'
  | 'platform_rubber'
  | 'platform_lava'
  | 'absorbable_spring'
  | 'absorbable_metal'
  | 'absorbable_ice'
  | 'absorbable_rubber'
  | 'absorbable_electric'
  | 'absorbable_fire'
  | 'absorbable_feather'
  | 'absorbable_magnetic'
  | 'star'
  | 'destructible_wood'
  | 'destructible_stone'
  | 'pressure_plate'
  | 'electric_switch'
  | 'wind_vent'
  | 'player_start'
  | 'portal'
  | 'delete';

export class LevelEditor {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public gridHelper: THREE.GridHelper;
  public editorGroup: THREE.Group;
  public previewMesh: THREE.Mesh | null = null;

  public activeTool: EditorTool = 'platform_grass';
  public currentLevel: LevelDef;

  // Grid cursor coordinate
  public cursorGridPos: THREE.Vector3 = new THREE.Vector3(0, 0, 0);

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    this.scene = scene;
    this.camera = camera;

    this.editorGroup = new THREE.Group();
    this.scene.add(this.editorGroup);

    // Visual snap grid
    this.gridHelper = new THREE.GridHelper(40, 40, 0x38bdf8, 0x334155);
    this.gridHelper.position.y = 0.01;
    this.editorGroup.add(this.gridHelper);

    // Initial default level template
    this.currentLevel = {
      id: 'custom_lvl_' + Date.now(),
      worldId: 1,
      levelNumber: 99,
      title: 'My Custom Realm',
      subtitle: 'Constructed in Level Editor',
      hint: 'Craft your own physics puzzles and share with friends!',
      playerStart: { x: 0, y: 1.2, z: 8 },
      portalPosition: { x: 0, y: 1.2, z: -10 },
      timePar: 20,
      platforms: [
        { id: 'p_start', position: { x: 0, y: 0, z: 8 }, size: { x: 6, y: 1, z: 6 }, materialType: 'grass' },
        { id: 'p_goal', position: { x: 0, y: 0, z: -10 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [
        { id: 'abs_1', type: 'spring', position: { x: 0, y: 1.2, z: 6 } },
      ],
      stars: [
        { id: 'st_1', position: { x: 0, y: 1.5, z: 0 } },
      ],
    };

    this.rebuildScene();
  }

  public setTool(tool: EditorTool) {
    this.activeTool = tool;
  }

  public updateCursor(raycaster: THREE.Raycaster) {
    // Intersect plane at Y=0
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const target = new THREE.Vector3();
    const hit = raycaster.ray.intersectPlane(plane, target);

    if (hit) {
      // Snap to whole grid units (2-unit grid steps)
      this.cursorGridPos.x = Math.round(target.x / 2) * 2;
      this.cursorGridPos.y = 0;
      this.cursorGridPos.z = Math.round(target.z / 2) * 2;
    }
  }

  public handleClick() {
    const pos = { x: this.cursorGridPos.x, y: 0, z: this.cursorGridPos.z };

    if (this.activeTool === 'delete') {
      // Find nearest item and delete
      this.currentLevel.platforms = this.currentLevel.platforms.filter(
        (p) => Math.hypot(p.position.x - pos.x, p.position.z - pos.z) > 1.8
      );
      this.currentLevel.absorbables = this.currentLevel.absorbables.filter(
        (a) => Math.hypot(a.position.x - pos.x, a.position.z - pos.z) > 1.8
      );
      this.currentLevel.stars = this.currentLevel.stars.filter(
        (s) => Math.hypot(s.position.x - pos.x, s.position.z - pos.z) > 1.8
      );
      this.rebuildScene();
      return;
    }

    if (this.activeTool.startsWith('platform_')) {
      const matType = this.activeTool.replace('platform_', '') as PlatformDef['materialType'];
      const isLava = matType === 'lava';

      this.currentLevel.platforms.push({
        id: 'plat_' + Date.now() + Math.random().toString(36).substring(2, 5),
        position: { x: pos.x, y: 0, z: pos.z },
        size: { x: 4, y: 1, z: 4 },
        materialType: matType,
        isHazard: isLava,
        hazardType: isLava ? 'lava' : undefined,
      });
      this.rebuildScene();
    } else if (this.activeTool.startsWith('absorbable_')) {
      const type = this.activeTool.replace('absorbable_', '') as AbsorbableObjectDef['type'];
      this.currentLevel.absorbables.push({
        id: 'abs_' + Date.now(),
        type,
        position: { x: pos.x, y: 1.2, z: pos.z },
      });
      this.rebuildScene();
    } else if (this.activeTool === 'star') {
      this.currentLevel.stars.push({
        id: 'star_' + Date.now(),
        position: { x: pos.x, y: 1.5, z: pos.z },
      });
      this.rebuildScene();
    } else if (this.activeTool === 'portal') {
      this.currentLevel.portalPosition = { x: pos.x, y: 1.2, z: pos.z };
      this.rebuildScene();
    } else if (this.activeTool === 'player_start') {
      this.currentLevel.playerStart = { x: pos.x, y: 1.2, z: pos.z };
      this.rebuildScene();
    }
  }

  public rebuildScene() {
    // Clear old visual meshes except grid
    while (this.editorGroup.children.length > 1) {
      this.editorGroup.remove(this.editorGroup.children[1]);
    }

    // Draw platforms
    for (const p of this.currentLevel.platforms) {
      const mesh = ObjectFactory.createPlatformMesh(p);
      this.editorGroup.add(mesh);
    }

    // Draw absorbables
    for (const a of this.currentLevel.absorbables) {
      const mesh = ObjectFactory.createAbsorbableMesh(a.type);
      mesh.position.set(a.position.x, a.position.y, a.position.z);
      this.editorGroup.add(mesh);
    }

    // Draw stars
    for (const s of this.currentLevel.stars) {
      const mesh = ObjectFactory.createStarCollectible();
      mesh.position.set(s.position.x, s.position.y, s.position.z);
      this.editorGroup.add(mesh);
    }

    // Draw Portal
    const portal = ObjectFactory.createPortal();
    portal.position.set(
      this.currentLevel.portalPosition.x,
      this.currentLevel.portalPosition.y,
      this.currentLevel.portalPosition.z
    );
    this.editorGroup.add(portal);

    // Draw Player Start Indicator
    const startGeo = new THREE.SphereGeometry(0.7, 16, 16);
    const startMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true });
    const startMarker = new THREE.Mesh(startGeo, startMat);
    startMarker.position.set(
      this.currentLevel.playerStart.x,
      this.currentLevel.playerStart.y,
      this.currentLevel.playerStart.z
    );
    this.editorGroup.add(startMarker);
  }

  public exportLevelJSON(): string {
    return JSON.stringify(this.currentLevel, null, 2);
  }

  public importLevelJSON(jsonStr: string): boolean {
    try {
      const parsed = JSON.parse(jsonStr);
      if (parsed.platforms && parsed.playerStart && parsed.portalPosition) {
        this.currentLevel = parsed;
        this.rebuildScene();
        return true;
      }
    } catch {
      // Invalid JSON
    }
    return false;
  }

  public clearAll() {
    this.currentLevel.platforms = [];
    this.currentLevel.absorbables = [];
    this.currentLevel.stars = [];
    this.rebuildScene();
  }

  public dispose() {
    while (this.editorGroup.children.length > 0) {
      this.editorGroup.remove(this.editorGroup.children[0]);
    }
    this.scene.remove(this.editorGroup);
  }
}
