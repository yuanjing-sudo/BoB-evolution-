/**
 * Blob Evolution - 3D Procedural Object Factory
 * Constructs composite multi-part absorbables, puzzle mechanisms, destructibles,
 * doors, star collectibles, portals, and solid rimmed / squishy platforms.
 */

import * as THREE from 'three';
import { AbsorbableType, MechanismDef, DestructibleDef, DoorDef, PlatformDef } from '../types/game';
import { EVOLUTIONS } from '../data/evolutions';
import { materialLibrary } from './MaterialLibrary';
import { markSharedResource } from './RendererHelpers';

export class ObjectFactory {
  public static isSoftwareGl = false;

  public static configure(isSoftwareGl: boolean) {
    this.isSoftwareGl = isSoftwareGl;
    materialLibrary.initialize(isSoftwareGl);
  }

  public static createAbsorbableMesh(type: AbsorbableType): THREE.Group {
    const group = new THREE.Group();
    group.userData = { type, bobOffset: Math.random() * Math.PI * 2 };

    const evoColor = EVOLUTIONS[type]?.color || '#38bdf8';
    const evoEmissive = EVOLUTIONS[type]?.emissiveColor || '#0284c7';

    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.6, 0.1, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: new THREE.Color(evoEmissive), emissiveIntensity: 0.4, roughness: 0.4 })
    );
    beacon.position.y = -0.4;
    beacon.receiveShadow = true;
    group.add(beacon);

    const halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.03, 8, 24),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(evoColor), transparent: true, opacity: 0.65 })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.38;
    group.add(halo);

    const itemCore = new THREE.Group();
    itemCore.name = 'itemCore';

    switch (type) {
      case 'spring': {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 40; i++) {
          const theta = (i / 40) * Math.PI * 2 * 3.5;
          pts.push(new THREE.Vector3(Math.cos(theta) * 0.34, -0.3 + (i / 40) * 0.7, Math.sin(theta) * 0.34));
        }
        const springMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 });
        const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.06, 8, false), springMat);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 14), springMat);
        cap.position.y = 0.42;
        itemCore.add(coil, cap);
        break;
      }
      case 'metal': {
        const mat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.92, roughness: 0.2 });
        const base = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.25, 0.5), mat);
        base.position.y = -0.18;
        const top = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.24, 0.42), mat);
        top.position.y = 0.18;
        itemCore.add(base, top);
        break;
      }
      case 'ice': {
        const mat = new THREE.MeshStandardMaterial({ color: 0xcffafe, emissive: 0x06b6d4, emissiveIntensity: 0.3, roughness: 0.1, transparent: true, opacity: 0.9 });
        const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), mat);
        shard.scale.set(0.8, 1.35, 0.8);
        itemCore.add(shard);
        break;
      }
      case 'rubber': {
        const mat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.15 });
        const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), mat);
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.05, 8, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        itemCore.add(sphere, band);
        break;
      }
      case 'electric': {
        const core = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.65, 14), new THREE.MeshStandardMaterial({ color: 0xeab308, emissive: 0xfacc15, emissiveIntensity: 0.7 }));
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.04, 8, 20), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        ring.rotation.x = Math.PI / 3;
        itemCore.add(core, ring);
        break;
      }
      case 'fire': {
        const ember = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xfef08a, emissiveIntensity: 0.95 }));
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.7, 7), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xea580c, emissiveIntensity: 0.65 }));
        flame.position.y = 0.25;
        itemCore.add(ember, flame);
        break;
      }
      case 'feather': {
        const mat = new THREE.MeshStandardMaterial({ color: 0xfdf4ff, emissive: 0xc084fc, emissiveIntensity: 0.4 });
        const plume = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.8, 0.36), mat);
        plume.rotation.z = -0.3;
        itemCore.add(plume);
        break;
      }
      case 'magnetic': {
        const magMat = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.6, roughness: 0.25 });
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.1, 10, 20, Math.PI), magMat);
        itemCore.add(arc);
        break;
      }
    }

    group.add(itemCore);
    return group;
  }

  public static createStarCollectible(): THREE.Group {
    const group = new THREE.Group();
    group.userData = { bobOffset: Math.random() * Math.PI * 2 };

    const shape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 === 0 ? 0.55 : 0.25;
      if (i === 0) shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    shape.closePath();

    const starMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, { depth: 0.15, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 }),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 0.6, metalness: 0.7, roughness: 0.15 })
    );
    starMesh.name = 'starMesh';
    starMesh.castShadow = true;
    group.add(starMesh);
    return group;
  }

  public static createPortal(): THREE.Group {
    const group = new THREE.Group();
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(1.6, 0.18, 14, 32),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85, metalness: 0.75, roughness: 0.2 })
    );
    torus.name = 'portalRing';
    torus.position.y = 1.6;
    const vortex = new THREE.Mesh(
      new THREE.CircleGeometry(1.42, 24),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.55, side: THREE.DoubleSide })
    );
    vortex.name = 'portalVortex';
    vortex.position.y = 1.6;
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.3, 18), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 }));
    ped.position.y = 0.15;
    group.add(torus, vortex, ped);
    return group;
  }

  public static createMechanismMesh(mech: MechanismDef): THREE.Group {
    const group = new THREE.Group();
    group.userData = {
      id: mech.id,
      type: mech.type,
      requiredMass: mech.requiredMass || 2.0,
      targetPosition: mech.targetPosition,
      targetMechanismId: mech.targetMechanismId,
    };

    switch (mech.type) {
      case 'pressure_plate': {
        const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.15, 2.6), new THREE.MeshStandardMaterial({ color: 0x334155 }));
        const pad = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.22, 2.2), new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.35 }));
        pad.name = 'pressurePad';
        pad.position.y = 0.2;
        group.add(base, pad);
        break;
      }
      case 'electric_switch': {
        const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.5, 12), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.7 }));
        pylon.position.y = 0.75;
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 14), new THREE.MeshStandardMaterial({ color: 0xeab308, emissive: 0xfacc15, emissiveIntensity: 0.85 }));
        orb.name = 'switchOrb';
        orb.position.y = 1.7;
        group.add(pylon, orb);
        break;
      }
      case 'heat_switch': {
        const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.6 }));
        pylon.position.y = 0.7;
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 0), new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xef4444, emissiveIntensity: 0.8 }));
        orb.name = 'heatOrb';
        orb.position.y = 1.65;
        group.add(pylon, orb);
        break;
      }
      case 'magnetic_switch': {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.2, 12), new THREE.MeshStandardMaterial({ color: 0x312e81, metalness: 0.7 }));
        base.position.y = 0.6;
        const magRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.1, 8, 20), new THREE.MeshStandardMaterial({ color: 0x818cf8, emissive: 0x4f46e5, emissiveIntensity: 0.7 }));
        magRing.name = 'magRing';
        magRing.position.y = 1.65;
        group.add(base, magRing);
        break;
      }
      case 'wind_vent': {
        const grate = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.25, 14), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8 }));
        const stream = new THREE.Mesh(
          new THREE.CylinderGeometry(1.4, 1.4, mech.size?.y || 6, 14, 1, true),
          new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
        );
        stream.position.y = (mech.size?.y || 6) / 2;
        group.add(grate, stream);
        break;
      }
      case 'spring_pad': {
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.25, 18), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7 }));
        const top = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.18, 18), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xd97706, emissiveIntensity: 0.4 }));
        top.position.y = 0.22;
        group.add(rim, top);
        break;
      }
      case 'teleporter': {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.45, 0.2, 20), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8 }));
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.1, 10, 24), new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x22d3ee, emissiveIntensity: 0.9 }));
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.2;
        const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.2, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
        beam.position.y = 1.2;
        group.add(pad, ring, beam);
        break;
      }
      case 'metal_crate': {
        const w = mech.size?.x || 1.8;
        const h = mech.size?.y || 1.8;
        const d = mech.size?.z || 1.8;
        const crate = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materialLibrary.initialize(this.isSoftwareGl).metal);
        crate.position.y = h / 2;
        crate.castShadow = true;
        crate.receiveShadow = true;
        const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.2, d + 0.08), new THREE.MeshStandardMaterial({ color: 0x4f46e5, emissive: 0x6366f1, emissiveIntensity: 0.45 }));
        band.position.y = h / 2;
        group.add(crate, band);
        break;
      }
      default: {
        const box = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
        box.position.y = 1;
        group.add(box);
        break;
      }
    }

    return group;
  }

  public static createDestructibleMesh(dest: DestructibleDef): THREE.Group {
    const group = new THREE.Group();
    group.userData = { id: dest.id, type: dest.type, broken: Boolean(dest.broken) };

    const reg = materialLibrary.initialize(this.isSoftwareGl);
    let mat: THREE.Material = reg.crackedStone;
    if (dest.type === 'wood') mat = reg.woodCrate;
    else if (dest.type === 'ice') mat = reg.iceCrate;
    else if (dest.type === 'reinforced_metal') mat = reg.reinforcedMetalCrate;

    const mainBox = new THREE.Mesh(new THREE.BoxGeometry(dest.size.x, dest.size.y, dest.size.z), mat);
    mainBox.name = 'mainBox';
    mainBox.castShadow = true;
    mainBox.receiveShadow = true;
    mainBox.position.y = dest.size.y / 2;

    const braceMat = markSharedResource(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
    const brace = new THREE.Mesh(new THREE.BoxGeometry(dest.size.x * 1.02, 0.16, dest.size.z * 1.02), braceMat);
    brace.position.y = dest.size.y / 2;

    group.add(mainBox, brace);
    return group;
  }

  public static createDoorMesh(door: DoorDef): THREE.Mesh {
    const geo = new THREE.BoxGeometry(door.size.x, door.size.y, door.size.z);
    const reg = materialLibrary.initialize(this.isSoftwareGl);
    const mat = (reg.metal as THREE.MeshStandardMaterial).clone();
    mat.color.setHex(0x475569);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = `door_${door.id}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.set(door.position.x, door.position.y, door.position.z);
    mesh.userData = {
      id: door.id,
      originPos: { ...door.position },
      openAxis: door.openAxis || 'y',
      openDistance: door.openDistance ?? 6.0,
      openProgress: door.isOpen ? 1 : 0,
      isOpen: Boolean(door.isOpen),
    };
    return mesh;
  }

  public static createPlatformMesh(plat: PlatformDef): THREE.Group {
    const group = new THREE.Group();
    group.name = `platform_${plat.id}`;
    group.position.set(plat.position.x, plat.position.y, plat.position.z);

    const reg = materialLibrary.initialize(this.isSoftwareGl);
    const halfX = plat.size.x / 2;
    const halfY = plat.size.y / 2;
    const halfZ = plat.size.z / 2;

    const foundationHeight = Math.max(2.0, plat.size.y * 2.2);
    const foundationMesh = new THREE.Mesh(
      new THREE.BoxGeometry(plat.size.x * 0.96, foundationHeight, plat.size.z * 0.96),
      reg.foundation
    );
    foundationMesh.position.y = -foundationHeight / 2 - halfY + 0.05;
    foundationMesh.receiveShadow = true;
    group.add(foundationMesh);

    const deckMesh = new THREE.Mesh(
      new THREE.BoxGeometry(plat.size.x, plat.size.y, plat.size.z),
      materialLibrary.getPlatformMaterial(plat.materialType)
    );
    deckMesh.castShadow = true;
    deckMesh.receiveShadow = true;
    group.add(deckMesh);

    // Distinct crisp rim curbs around platform perimeter
    const rimW = Math.min(0.22, plat.size.x * 0.12, plat.size.z * 0.12);
    const rimH = 0.12;
    const borderMat = plat.isHazard ? reg.stone : reg.rim;
    const nsGeo = new THREE.BoxGeometry(plat.size.x, rimH, rimW);
    const north = new THREE.Mesh(nsGeo, borderMat);
    north.position.set(0, halfY + rimH / 2, -halfZ + rimW / 2);
    const south = new THREE.Mesh(nsGeo, borderMat);
    south.position.set(0, halfY + rimH / 2, halfZ - rimW / 2);
    const ewGeo = new THREE.BoxGeometry(rimW, rimH, Math.max(0.1, plat.size.z - rimW * 2));
    const east = new THREE.Mesh(ewGeo, borderMat);
    east.position.set(halfX - rimW / 2, halfY + rimH / 2, 0);
    const west = new THREE.Mesh(ewGeo, borderMat);
    west.position.set(-halfX + rimW / 2, halfY + rimH / 2, 0);
    group.add(north, south, east, west);

    // Squishy Floor Trampoline Cushion Zone
    if (plat.isSquishy || plat.materialType === 'squishy') {
      const rx = Math.max(0.8, plat.size.x * 0.34);
      const rz = Math.max(0.8, plat.size.z * 0.34);
      const squishGeo = new THREE.CylinderGeometry(rx, rx * 1.06, 0.2, 24);
      const squishColor = plat.squishyColor ? new THREE.Color(plat.squishyColor) : null;
      const squishMat = squishColor
        ? new THREE.MeshStandardMaterial({
            color: squishColor,
            emissive: squishColor,
            emissiveIntensity: 0.4,
            roughness: 0.14,
            transparent: true,
            opacity: 0.94,
          })
        : reg.squishy;
      const squishPad = new THREE.Mesh(squishGeo, squishMat);
      squishPad.name = 'squishyPad';
      squishPad.scale.set(1, 1, rz / rx);
      squishPad.position.set(0, halfY + 0.12, 0);
      group.add(squishPad);
    }

    group.userData = {
      id: plat.id,
      isHazard: plat.isHazard,
      hazardType: plat.hazardType,
      materialType: plat.materialType,
      isSquishy: plat.isSquishy || plat.materialType === 'squishy',
      squishyBounce: plat.squishyBounce || 1.6,
      size: plat.size,
      originPos: { ...plat.position },
      movementDelta: plat.movementDelta,
      movementSpeed: plat.movementSpeed,
    };

    return group;
  }
}
