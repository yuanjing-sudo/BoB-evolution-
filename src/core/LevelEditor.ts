/**
 * Blob Evolution - Interactive 3D Level Workshop Editor
 * Grid-snapped placement, adjustable Y-elevation, Undo/Redo history, custom save slots, JSON export/import.
 */

import * as THREE from 'three';
import {
  LevelDef,
  PlatformMaterialType,
  AbsorbableType,
  CustomLevelSlot,
} from '../types/game';
import { ObjectFactory } from './ObjectFactory';
import { disposeObject3D } from './RendererHelpers';

export type EditorTool =
  | 'platform_grass'
  | 'platform_stone'
  | 'platform_ice'
  | 'platform_metal'
  | 'platform_lava'
  | 'platform_water'
  | 'platform_rubber'
  | 'platform_squishy'
  | 'platform_conveyor'
  | 'absorbable_spring'
  | 'absorbable_metal'
  | 'absorbable_ice'
  | 'absorbable_rubber'
  | 'absorbable_electric'
  | 'absorbable_fire'
  | 'absorbable_feather'
  | 'absorbable_magnetic'
  | 'destructible_wood'
  | 'destructible_cracked_stone'
  | 'destructible_ice'
  | 'pressure_plate'
  | 'electric_switch'
  | 'heat_switch'
  | 'wind_vent'
  | 'spring_pad'
  | 'enemy_slime'
  | 'star'
  | 'player_start'
  | 'portal'
  | 'delete';

const CUSTOM_SLOTS_KEY = 'blob_evolution_workshop_slots_v1';

export class LevelEditor {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private raycaster = new THREE.Raycaster();
  private mouseNDC = new THREE.Vector2();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  public editorGroup: THREE.Group;
  private gridHelper: THREE.GridHelper;
  private cursorMesh: THREE.Mesh;

  public currentTool: EditorTool = 'platform_grass';
  public currentElevation = 0;

  private levelData: LevelDef;
  private undoStack: string[] = [];
  private redoStack: string[] = [];
  private idCounter = 1;

  public onHistoryChange?: () => void;

  constructor(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    this.scene = scene;
    this.camera = camera;
    this.editorGroup = new THREE.Group();
    this.scene.add(this.editorGroup);

    this.gridHelper = new THREE.GridHelper(60, 30, 0x38bdf8, 0x1e293b);
    this.gridHelper.position.y = 0.02;
    this.editorGroup.add(this.gridHelper);

    this.cursorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(4, 1, 4),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.75 })
    );
    this.editorGroup.add(this.cursorMesh);

    this.levelData = this.createBlankLevel();
    this.rebuildPreview();
  }

  private createBlankLevel(): LevelDef {
    return {
      id: `custom_${Date.now()}`,
      worldId: 1,
      levelNumber: 1,
      title: 'My Custom World',
      subtitle: 'Workshop 3D Creation',
      hint: 'Explore your custom obstacle creation!',
      playerStart: { x: 0, y: 1.5, z: 6 },
      portalPosition: { x: 0, y: 1.5, z: -12 },
      timePar: 45,
      platforms: [
        { id: 'ed_start', position: { x: 0, y: 0, z: 6 }, size: { x: 6, y: 1, z: 6 }, materialType: 'grass' },
        { id: 'ed_end', position: { x: 0, y: 0, z: -12 }, size: { x: 6, y: 1, z: 6 }, materialType: 'stone' },
      ],
      absorbables: [{ id: 'ed_abs_1', type: 'spring', position: { x: 0, y: 1.2, z: 4 } }],
      mechanisms: [],
      destructibles: [],
      doors: [],
      enemies: [],
      stars: [{ id: 'ed_star_1', position: { x: 0, y: 1.8, z: -3 } }],
    };
  }

  public setTool(tool: EditorTool) {
    this.currentTool = tool;
    const isPlat = tool.startsWith('platform_');
    this.cursorMesh.scale.set(isPlat ? 1 : 0.45, isPlat ? 1 : 0.9, isPlat ? 1 : 0.45);
    const mat = this.cursorMesh.material as THREE.MeshBasicMaterial;
    mat.color.setHex(tool === 'delete' ? 0xef4444 : 0x38bdf8);
  }

  public setElevation(y: number) {
    this.currentElevation = THREE.MathUtils.clamp(y, -4, 12);
    this.groundPlane.constant = -this.currentElevation;
    this.gridHelper.position.y = this.currentElevation + 0.02;
    this.cursorMesh.position.y = this.currentElevation;
  }

  public setLevelTitle(title: string) {
    this.levelData.title = title;
  }

  public getLevelTitle(): string {
    return this.levelData.title;
  }

  public updateCursor(clientX: number, clientY: number, rect: DOMRect) {
    this.mouseNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);

    const hitPoint = new THREE.Vector3();
    if (this.raycaster.ray.intersectPlane(this.groundPlane, hitPoint)) {
      const snappedX = Math.round(hitPoint.x / 2) * 2;
      const snappedZ = Math.round(hitPoint.z / 2) * 2;
      this.cursorMesh.position.set(snappedX, this.currentElevation, snappedZ);
    }
  }

  private pushUndoSnapshot() {
    this.undoStack.push(JSON.stringify(this.levelData));
    if (this.undoStack.length > 35) this.undoStack.shift();
    this.redoStack = [];
    this.onHistoryChange?.();
  }

  public canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  public canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  public undo() {
    const snap = this.undoStack.pop();
    if (!snap) return;
    this.redoStack.push(JSON.stringify(this.levelData));
    this.levelData = JSON.parse(snap);
    this.rebuildPreview();
    this.onHistoryChange?.();
  }

  public redo() {
    const snap = this.redoStack.pop();
    if (!snap) return;
    this.undoStack.push(JSON.stringify(this.levelData));
    this.levelData = JSON.parse(snap);
    this.rebuildPreview();
    this.onHistoryChange?.();
  }

  public placeAtCursor() {
    const pos = {
      x: this.cursorMesh.position.x,
      y: this.currentElevation,
      z: this.cursorMesh.position.z,
    };

    this.pushUndoSnapshot();
    const uid = `ed_${Date.now()}_${this.idCounter++}`;

    if (this.currentTool === 'delete') {
      const within = (p: { x: number; y: number; z: number }, r = 2.6) =>
        Math.hypot(p.x - pos.x, p.z - pos.z) < r && Math.abs(p.y - pos.y) < 3.5;

      this.levelData.platforms = this.levelData.platforms.filter((p) => !within(p.position, 2.8));
      this.levelData.absorbables = this.levelData.absorbables.filter((a) => !within(a.position, 2.0));
      this.levelData.destructibles = (this.levelData.destructibles || []).filter((d) => !within(d.position, 2.2));
      this.levelData.mechanisms = (this.levelData.mechanisms || []).filter((m) => !within(m.position, 2.2));
      this.levelData.enemies = (this.levelData.enemies || []).filter((e) => !within(e.position, 2.2));
      this.levelData.stars = this.levelData.stars.filter((s) => !within(s.position, 2.0));
      this.rebuildPreview();
      return;
    }

    if (this.currentTool.startsWith('platform_')) {
      const matType = this.currentTool.replace('platform_', '') as PlatformMaterialType;
      const isLava = matType === 'lava';
      const isWater = matType === 'water';
      const isSquishy = matType === 'squishy';
      this.levelData.platforms.push({
        id: uid,
        position: { ...pos },
        size: { x: 4, y: 1, z: 4 },
        materialType: matType,
        isHazard: isLava || isWater,
        hazardType: isLava ? 'lava' : isWater ? 'water' : undefined,
        isSquishy,
        squishyBounce: isSquishy ? 1.7 : undefined,
        conveyorVelocity: matType === 'conveyor' ? { x: 0, y: 0, z: -6 } : undefined,
      });
    } else if (this.currentTool.startsWith('absorbable_')) {
      const absType = this.currentTool.replace('absorbable_', '') as AbsorbableType;
      this.levelData.absorbables.push({ id: uid, type: absType, position: { x: pos.x, y: pos.y + 1.2, z: pos.z } });
    } else if (this.currentTool.startsWith('destructible_')) {
      const dType = this.currentTool.replace('destructible_', '') as 'wood' | 'cracked_stone' | 'ice';
      if (!this.levelData.destructibles) this.levelData.destructibles = [];
      this.levelData.destructibles.push({ id: uid, type: dType, position: { x: pos.x, y: pos.y + 0.5, z: pos.z }, size: { x: 3.6, y: 2.5, z: 1.4 } });
    } else if (
      this.currentTool === 'pressure_plate' ||
      this.currentTool === 'electric_switch' ||
      this.currentTool === 'heat_switch' ||
      this.currentTool === 'wind_vent' ||
      this.currentTool === 'spring_pad'
    ) {
      if (!this.levelData.mechanisms) this.levelData.mechanisms = [];
      this.levelData.mechanisms.push({
        id: uid,
        type: this.currentTool,
        position: { x: pos.x, y: pos.y + 0.55, z: pos.z },
        size: this.currentTool === 'wind_vent' ? { x: 3, y: 7, z: 3 } : undefined,
      });
    } else if (this.currentTool === 'enemy_slime') {
      if (!this.levelData.enemies) this.levelData.enemies = [];
      this.levelData.enemies.push({
        id: uid,
        type: 'patrol_slime',
        position: { x: pos.x, y: pos.y + 1.1, z: pos.z },
        patrolDelta: { x: 2.5, y: 0, z: 0 },
        speed: 1.8,
      });
    } else if (this.currentTool === 'star') {
      this.levelData.stars.push({ id: uid, position: { x: pos.x, y: pos.y + 1.6, z: pos.z } });
    } else if (this.currentTool === 'player_start') {
      this.levelData.playerStart = { x: pos.x, y: pos.y + 1.5, z: pos.z };
    } else if (this.currentTool === 'portal') {
      this.levelData.portalPosition = { x: pos.x, y: pos.y + 0.5, z: pos.z };
    }

    this.rebuildPreview();
  }

  public rebuildPreview() {
    const keep = new Set<THREE.Object3D>([this.gridHelper, this.cursorMesh]);
    const toRemove = this.editorGroup.children.filter((c) => !keep.has(c));
    toRemove.forEach((c) => {
      this.editorGroup.remove(c);
      disposeObject3D(c);
    });

    for (const plat of this.levelData.platforms) {
      const m = ObjectFactory.createPlatformMesh(plat);
      this.editorGroup.add(m);
    }
    for (const abs of this.levelData.absorbables) {
      const m = ObjectFactory.createAbsorbableMesh(abs.type);
      m.position.set(abs.position.x, abs.position.y, abs.position.z);
      this.editorGroup.add(m);
    }
    for (const dest of this.levelData.destructibles || []) {
      const m = ObjectFactory.createDestructibleMesh(dest);
      m.position.set(dest.position.x, dest.position.y, dest.position.z);
      this.editorGroup.add(m);
    }
    for (const mech of this.levelData.mechanisms || []) {
      const m = ObjectFactory.createMechanismMesh(mech);
      m.position.set(mech.position.x, mech.position.y, mech.position.z);
      this.editorGroup.add(m);
    }
    for (const star of this.levelData.stars) {
      const m = ObjectFactory.createStarCollectible();
      m.position.set(star.position.x, star.position.y, star.position.z);
      this.editorGroup.add(m);
    }
    const startMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7 })
    );
    startMarker.position.set(this.levelData.playerStart.x, this.levelData.playerStart.y, this.levelData.playerStart.z);
    this.editorGroup.add(startMarker);

    const portal = ObjectFactory.createPortal();
    portal.position.set(this.levelData.portalPosition.x, this.levelData.portalPosition.y, this.levelData.portalPosition.z);
    this.editorGroup.add(portal);
  }

  public clearAll() {
    this.pushUndoSnapshot();
    this.levelData = this.createBlankLevel();
    this.rebuildPreview();
  }

  public exportJSON(): string {
    return JSON.stringify(this.levelData, null, 2);
  }

  public importJSON(rawJson: string): boolean {
    try {
      const parsed = JSON.parse(rawJson) as LevelDef;
      if (!parsed || !Array.isArray(parsed.platforms) || !parsed.playerStart || !parsed.portalPosition) {
        return false;
      }
      this.pushUndoSnapshot();
      this.levelData = parsed;
      this.rebuildPreview();
      return true;
    } catch {
      return false;
    }
  }

  public saveToLocalSlot(name: string): CustomLevelSlot[] {
    this.levelData.title = name.trim() || 'Untitled Creation';
    const slots = this.loadCustomSlots();
    const existingIdx = slots.findIndex((s) => s.id === this.levelData.id);
    const slot: CustomLevelSlot = {
      id: this.levelData.id,
      name: this.levelData.title,
      updatedAt: new Date().toLocaleDateString(),
      level: JSON.parse(JSON.stringify(this.levelData)),
    };
    if (existingIdx >= 0) slots[existingIdx] = slot;
    else slots.unshift(slot);
    try {
      localStorage.setItem(CUSTOM_SLOTS_KEY, JSON.stringify(slots));
    } catch {
      // Ignore quota
    }
    return slots;
  }

  public loadCustomSlots(): CustomLevelSlot[] {
    try {
      const raw = localStorage.getItem(CUSTOM_SLOTS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  public loadFromLevelDef(lvl: LevelDef) {
    this.pushUndoSnapshot();
    this.levelData = JSON.parse(JSON.stringify(lvl));
    this.rebuildPreview();
  }

  public deleteCustomSlot(id: string): CustomLevelSlot[] {
    const next = this.loadCustomSlots().filter((s) => s.id !== id);
    try {
      localStorage.setItem(CUSTOM_SLOTS_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
    return next;
  }

  public compileToLevelDef(): LevelDef {
    return JSON.parse(JSON.stringify(this.levelData));
  }

  public dispose() {
    this.scene.remove(this.editorGroup);
    disposeObject3D(this.editorGroup);
  }
}
