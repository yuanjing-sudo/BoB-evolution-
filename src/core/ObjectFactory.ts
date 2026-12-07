/**
 * Blob Evolution - 3D Object Factory
 * Assembles 3-12 part procedural models for absorbable objects, puzzle mechanisms,
 * destructibles, star collectibles, and level exit portals.
 */

import * as THREE from 'three';
import { AbsorbableType, MechanismDef, DestructibleDef, DoorDef, PlatformDef } from '../types/game';
import { EVOLUTIONS } from '../data/evolutions';

export class ObjectFactory {
  // Reusable materials
  private static stoneMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.8, metalness: 0.1 });
  private static grassMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.6, metalness: 0.05 });
  private static iceMat = new THREE.MeshPhysicalMaterial({ color: 0xa5f3fc, roughness: 0.05, metalness: 0.1, transmission: 0.7, transparent: true, opacity: 0.9 });
  private static metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.9 });
  private static lavaMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xf97316, emissiveIntensity: 0.8, roughness: 0.3 });
  private static rubberMat = new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.2, metalness: 0.05 });
  private static rimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.3 });
  private static foundationMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0.1 });
  private static squishyMat = new THREE.MeshPhysicalMaterial({
    color: 0xd946ef,
    emissive: 0xa21caf,
    emissiveIntensity: 0.35,
    roughness: 0.1,
    transmission: 0.4,
    transparent: true,
    opacity: 0.95,
  });

  /**
   * Creates a 3D absorbable pickup item based on evolution type
   */
  public static createAbsorbableMesh(type: AbsorbableType): THREE.Group {
    const group = new THREE.Group();
    group.userData = { type, bobOffset: Math.random() * Math.PI * 2 };

    // 1. Floating glowing pedestal beacon
    const beaconGeo = new THREE.CylinderGeometry(0.5, 0.6, 0.1, 16);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: new THREE.Color(EVOLUTIONS[type]?.emissiveColor || 0x38bdf8),
      emissiveIntensity: 0.4,
      roughness: 0.4,
    });
    const beacon = new THREE.Mesh(beaconGeo, beaconMat);
    beacon.position.y = -0.4;
    beacon.receiveShadow = true;
    group.add(beacon);

    // 2. Halo ring around beacon
    const haloGeo = new THREE.TorusGeometry(0.7, 0.03, 8, 24);
    const haloMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(EVOLUTIONS[type]?.color || 0x38bdf8),
      transparent: true,
      opacity: 0.6,
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = -0.38;
    group.add(halo);

    // 3. Central Item Mesh (3-6 parts)
    const itemCore = new THREE.Group();
    itemCore.name = 'itemCore';

    switch (type) {
      case 'spring': {
        // Coiled steel spring
        const curvePoints: THREE.Vector3[] = [];
        for (let i = 0; i <= 48; i++) {
          const theta = (i / 48) * Math.PI * 2 * 3.5;
          const r = 0.35;
          const y = -0.3 + (i / 48) * 0.7;
          curvePoints.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r));
        }
        const springGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePoints), 48, 0.06, 8, false);
        const springMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.85, roughness: 0.2 });
        const springMesh = new THREE.Mesh(springGeo, springMat);
        springMesh.castShadow = true;

        const capGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.06, 16);
        const topCap = new THREE.Mesh(capGeo, springMat);
        topCap.position.y = 0.42;
        const btmCap = new THREE.Mesh(capGeo, springMat);
        btmCap.position.y = -0.32;

        itemCore.add(springMesh, topCap, btmCap);
        break;
      }

      case 'metal': {
        // Heavy iron anvil
        const baseGeo = new THREE.BoxGeometry(0.7, 0.25, 0.5);
        const waistGeo = new THREE.CylinderGeometry(0.18, 0.25, 0.25, 8);
        const topGeo = new THREE.BoxGeometry(0.85, 0.25, 0.4);
        const hornGeo = new THREE.ConeGeometry(0.2, 0.45, 8);

        const ironMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.95, roughness: 0.2 });
        const base = new THREE.Mesh(baseGeo, ironMat);
        base.position.y = -0.2;
        const waist = new THREE.Mesh(waistGeo, ironMat);
        waist.position.y = 0.05;
        const top = new THREE.Mesh(topGeo, ironMat);
        top.position.y = 0.25;
        const horn = new THREE.Mesh(hornGeo, ironMat);
        horn.rotation.z = -Math.PI / 2;
        horn.position.set(0.5, 0.25, 0);

        itemCore.add(base, waist, top, horn);
        break;
      }

      case 'ice': {
        // Crystalline ice cluster
        const crystalMat = new THREE.MeshPhysicalMaterial({
          color: 0xcffafe,
          roughness: 0.05,
          transmission: 0.9,
          transparent: true,
          opacity: 0.9,
          ior: 1.31,
        });
        const coneGeo = new THREE.ConeGeometry(0.22, 0.7, 6);

        const c1 = new THREE.Mesh(coneGeo, crystalMat);
        c1.position.y = 0.1;

        const c2 = new THREE.Mesh(coneGeo, crystalMat);
        c2.scale.set(0.7, 0.7, 0.7);
        c2.rotation.z = 0.4;
        c2.position.set(0.2, 0.0, 0.1);

        const c3 = new THREE.Mesh(coneGeo, crystalMat);
        c3.scale.set(0.65, 0.65, 0.65);
        c3.rotation.z = -0.4;
        c3.position.set(-0.2, 0.0, -0.1);

        itemCore.add(c1, c2, c3);
        break;
      }

      case 'rubber': {
        // Striped bouncy rubber ball
        const ballGeo = new THREE.SphereGeometry(0.4, 20, 20);
        const rubberBallMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.15, metalness: 0.05 });
        const ball = new THREE.Mesh(ballGeo, rubberBallMat);

        const stripeGeo = new THREE.TorusGeometry(0.405, 0.03, 8, 24);
        const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.15 });
        const stripe = new THREE.Mesh(stripeGeo, stripeMat);
        stripe.rotation.x = Math.PI / 2;

        itemCore.add(ball, stripe);
        break;
      }

      case 'electric': {
        // Sci-fi battery energy cell
        const cylGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.65, 16);
        const cylMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.3 });
        const cyl = new THREE.Mesh(cylGeo, cylMat);

        const ringGeo = new THREE.TorusGeometry(0.23, 0.03, 8, 16);
        const ringMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 1 });
        const r1 = new THREE.Mesh(ringGeo, ringMat);
        r1.rotation.x = Math.PI / 2;
        r1.position.y = 0.15;
        const r2 = new THREE.Mesh(ringGeo, ringMat);
        r2.rotation.x = Math.PI / 2;
        r2.position.y = -0.15;

        const terminalGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.1, 12);
        const termMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9 });
        const term = new THREE.Mesh(terminalGeo, termMat);
        term.position.y = 0.37;

        itemCore.add(cyl, r1, r2, term);
        break;
      }

      case 'fire': {
        // Brazier torch with burning flame
        const brazierGeo = new THREE.CylinderGeometry(0.35, 0.2, 0.3, 8);
        const brazierMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.4 });
        const brazier = new THREE.Mesh(brazierGeo, brazierMat);
        brazier.position.y = -0.1;

        const flameGeo = new THREE.ConeGeometry(0.24, 0.6, 8);
        const flameMat = new THREE.MeshStandardMaterial({
          color: 0xf97316,
          emissive: 0xef4444,
          emissiveIntensity: 0.9,
        });
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.y = 0.25;

        itemCore.add(brazier, flame);
        break;
      }

      case 'feather': {
        // Golden soaring feather
        const featherShape = new THREE.Shape();
        featherShape.moveTo(0, -0.4);
        featherShape.quadraticCurveTo(0.25, 0, 0, 0.45);
        featherShape.quadraticCurveTo(-0.25, 0, 0, -0.4);

        const featherGeo = new THREE.ExtrudeGeometry(featherShape, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01 });
        const featherMat = new THREE.MeshStandardMaterial({
          color: 0xfef08a,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.3,
          roughness: 0.5,
        });
        const feather = new THREE.Mesh(featherGeo, featherMat);
        feather.rotation.z = 0.3;

        itemCore.add(feather);
        break;
      }

      case 'magnetic': {
        // Red and Blue horseshoe magnet
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.3, -0.2, 0),
          new THREE.Vector3(-0.3, 0.2, 0),
          new THREE.Vector3(0, 0.35, 0),
          new THREE.Vector3(0.3, 0.2, 0),
          new THREE.Vector3(0.3, -0.2, 0),
        ]);
        const tubeGeo = new THREE.TubeGeometry(curve, 16, 0.08, 8, false);
        const magMat = new THREE.MeshStandardMaterial({ color: 0x4f46e5, metalness: 0.8, roughness: 0.2 });
        const magnet = new THREE.Mesh(tubeGeo, magMat);

        const poleGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.15, 8);
        const redTip = new THREE.Mesh(poleGeo, new THREE.MeshBasicMaterial({ color: 0xef4444 }));
        redTip.position.set(-0.3, -0.2, 0);

        const blueTip = new THREE.Mesh(poleGeo, new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
        blueTip.position.set(0.3, -0.2, 0);

        itemCore.add(magnet, redTip, blueTip);
        break;
      }

      default:
        break;
    }

    group.add(itemCore);
    return group;
  }

  /**
   * Creates a collectible Star Fragment
   */
  public static createStarCollectible(): THREE.Group {
    const group = new THREE.Group();
    group.userData = { bobOffset: Math.random() * Math.PI * 2 };

    // 5-Pointed Star Shape
    const starShape = new THREE.Shape();
    const points = 5;
    const outerR = 0.45;
    const innerR = 0.22;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();

    const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04 });
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 0.6,
      metalness: 0.8,
      roughness: 0.2,
    });
    const starMesh = new THREE.Mesh(starGeo, starMat);
    starMesh.name = 'starMesh';
    starMesh.castShadow = true;
    group.add(starMesh);

    // Glowing sparkle halo
    const haloGeo = new THREE.TorusGeometry(0.55, 0.02, 8, 24);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.5 });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.name = 'halo';
    group.add(halo);

    return group;
  }

  /**
   * Creates the Level Exit Portal with swirling energy rings
   */
  public static createPortal(): THREE.Group {
    const group = new THREE.Group();

    // 1. Solid stone portal base
    const baseGeo = new THREE.CylinderGeometry(1.6, 1.8, 0.3, 16);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7, metalness: 0.2 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -0.15;
    base.receiveShadow = true;
    group.add(base);

    // 2. Swirling portal ring
    const ringGeo = new THREE.TorusGeometry(1.2, 0.12, 16, 32);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.8,
      metalness: 0.5,
      roughness: 0.2,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.name = 'portalRing';
    ring.position.y = 1.3;
    group.add(ring);

    // 3. Central glowing vortex
    const vortexGeo = new THREE.CircleGeometry(1.1, 24);
    const vortexMat = new THREE.MeshBasicMaterial({
      color: 0xec4899,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    });
    const vortex = new THREE.Mesh(vortexGeo, vortexMat);
    vortex.name = 'portalVortex';
    vortex.position.y = 1.3;
    group.add(vortex);

    // 4. Vertical light beam
    const beamGeo = new THREE.CylinderGeometry(0.8, 0.8, 4.0, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.25,
      side: THREE.DoubleSide,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.y = 2.0;
    group.add(beam);

    return group;
  }

  /**
   * Creates a puzzle mechanism (Pressure Plate, Electric Switch, Wind Vent, etc.)
   */
  public static createMechanismMesh(mech: MechanismDef): THREE.Group {
    const group = new THREE.Group();
    group.userData = { id: mech.id, type: mech.type };

    switch (mech.type) {
      case 'pressure_plate': {
        const rimGeo = new THREE.BoxGeometry(2.6, 0.25, 2.6);
        const rimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.6 });
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.position.y = 0.1;

        const padGeo = new THREE.BoxGeometry(2.1, 0.2, 2.1);
        const padMat = new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xd97706,
          emissiveIntensity: 0.3,
          roughness: 0.3,
        });
        const pad = new THREE.Mesh(padGeo, padMat);
        pad.name = 'pressurePad';
        pad.position.y = 0.2;

        group.add(rim, pad);
        break;
      }

      case 'electric_switch': {
        const poleGeo = new THREE.CylinderGeometry(0.2, 0.3, 1.8, 12);
        const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 });
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.y = 0.9;

        const orbGeo = new THREE.SphereGeometry(0.35, 16, 16);
        const orbMat = new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xeab308,
          emissiveIntensity: 0.8,
        });
        const orb = new THREE.Mesh(orbGeo, orbMat);
        orb.name = 'switchOrb';
        orb.position.y = 1.9;

        group.add(pole, orb);
        break;
      }

      case 'wind_vent': {
        const grateGeo = new THREE.BoxGeometry(mech.size?.x || 3, 0.2, mech.size?.z || 3);
        const grateMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.2 });
        const grate = new THREE.Mesh(grateGeo, grateMat);
        grate.position.y = 0.1;

        // Animated air stream cylinder
        const windStreamGeo = new THREE.CylinderGeometry(
          (mech.size?.x || 3) * 0.45,
          (mech.size?.x || 3) * 0.45,
          mech.size?.y || 6,
          16,
          1,
          true
        );
        const windStreamMat = new THREE.MeshBasicMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.25,
          side: THREE.DoubleSide,
        });
        const stream = new THREE.Mesh(windStreamGeo, windStreamMat);
        stream.name = 'windStream';
        stream.position.y = (mech.size?.y || 6) * 0.5;

        group.add(grate, stream);
        break;
      }

      default:
        break;
    }

    return group;
  }

  /**
   * Creates a destructible block (wood or cracked stone)
   */
  public static createDestructibleMesh(dest: DestructibleDef): THREE.Group {
    const group = new THREE.Group();
    group.userData = { id: dest.id, broken: false };

    const color = dest.type === 'wood' ? 0x92400e : dest.type === 'ice' ? 0xa5f3fc : 0x78716c;
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: dest.type === 'ice' ? 0.1 : 0.8,
      metalness: 0.05,
    });

    const boxGeo = new THREE.BoxGeometry(dest.size.x, dest.size.y, dest.size.z);
    const mainBox = new THREE.Mesh(boxGeo, mat);
    mainBox.name = 'mainBox';
    mainBox.castShadow = true;
    mainBox.receiveShadow = true;
    mainBox.position.y = dest.size.y / 2;

    group.add(mainBox);
    return group;
  }

  /**
   * Creates an animated puzzle Door
   */
  public static createDoorMesh(door: DoorDef): THREE.Mesh {
    const geo = new THREE.BoxGeometry(door.size.x, door.size.y, door.size.z);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.7,
      roughness: 0.3,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = `door_${door.id}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.position.set(door.position.x, door.position.y, door.position.z);
    mesh.userData = { id: door.id, originalY: door.position.y, isOpen: false };
    return mesh;
  }

  /**
   * Creates a level platform mesh with solid foundation, clear beveled perimeter rims,
   * and optional squishy floor zones.
   */
  public static createPlatformMesh(plat: PlatformDef): THREE.Group {
    const group = new THREE.Group();
    group.name = `platform_${plat.id}`;
    group.position.set(plat.position.x, plat.position.y, plat.position.z);

    const halfX = plat.size.x / 2;
    const halfY = plat.size.y / 2;
    const halfZ = plat.size.z / 2;

    // 1. Deep Solid Under-Slab Foundation (gives substantial physical grounding)
    const foundationHeight = Math.max(2.0, plat.size.y * 2.2);
    const foundationGeo = new THREE.BoxGeometry(plat.size.x * 0.96, foundationHeight, plat.size.z * 0.96);
    const foundationMesh = new THREE.Mesh(foundationGeo, this.foundationMat);
    foundationMesh.position.y = -foundationHeight / 2 - halfY + 0.05;
    foundationMesh.receiveShadow = true;
    group.add(foundationMesh);

    // 2. Main Top Deck Surface
    const deckGeo = new THREE.BoxGeometry(plat.size.x, plat.size.y, plat.size.z);
    let mat = this.stoneMat;

    switch (plat.materialType) {
      case 'grass':
        mat = this.grassMat;
        break;
      case 'ice':
        mat = this.iceMat;
        break;
      case 'metal':
        mat = this.metalMat;
        break;
      case 'lava':
        mat = this.lavaMat;
        break;
      case 'rubber':
      case 'bouncy':
        mat = this.rubberMat;
        break;
      case 'squishy':
        mat = this.squishyMat;
        break;
      default:
        mat = this.stoneMat;
        break;
    }

    const deckMesh = new THREE.Mesh(deckGeo, mat);
    deckMesh.castShadow = true;
    deckMesh.receiveShadow = true;
    group.add(deckMesh);

    // 3. Crisp, Distinct Solid Perimeter Border / Rim Curbs
    const rimWidth = 0.2;
    const rimHeight = 0.12;
    const borderMat = plat.isHazard ? this.stoneMat : this.rimMat;

    // North & South rims
    const nsGeo = new THREE.BoxGeometry(plat.size.x, rimHeight, rimWidth);
    const northRim = new THREE.Mesh(nsGeo, borderMat);
    northRim.position.set(0, halfY + rimHeight / 2, -halfZ + rimWidth / 2);
    northRim.castShadow = true;
    northRim.receiveShadow = true;

    const southRim = new THREE.Mesh(nsGeo, borderMat);
    southRim.position.set(0, halfY + rimHeight / 2, halfZ - rimWidth / 2);
    southRim.castShadow = true;
    southRim.receiveShadow = true;

    // East & West rims
    const ewGeo = new THREE.BoxGeometry(rimWidth, rimHeight, Math.max(0.1, plat.size.z - rimWidth * 2));
    const eastRim = new THREE.Mesh(ewGeo, borderMat);
    eastRim.position.set(halfX - rimWidth / 2, halfY + rimHeight / 2, 0);
    eastRim.castShadow = true;
    eastRim.receiveShadow = true;

    const westRim = new THREE.Mesh(ewGeo, borderMat);
    westRim.position.set(-halfX + rimWidth / 2, halfY + rimHeight / 2, 0);
    westRim.castShadow = true;
    westRim.receiveShadow = true;

    group.add(northRim, southRim, eastRim, westRim);

    // 4. Squishy Floor Zone (if designated or material is squishy)
    if (plat.isSquishy || plat.materialType === 'squishy') {
      const squishRadX = Math.max(0.8, plat.size.x * 0.32);
      const squishRadZ = Math.max(0.8, plat.size.z * 0.32);
      const squishH = 0.18;

      const squishGeo = new THREE.CylinderGeometry(squishRadX, squishRadX * 1.05, squishH, 20);
      const squishMat = new THREE.MeshPhysicalMaterial({
        color: plat.squishyColor ? new THREE.Color(plat.squishyColor) : 0xd946ef, // Neon Magenta Jelly
        emissive: plat.squishyColor ? new THREE.Color(plat.squishyColor) : 0xa21caf,
        emissiveIntensity: 0.45,
        roughness: 0.08,
        transmission: 0.5,
        transparent: true,
        opacity: 0.95,
      });

      const squishPad = new THREE.Mesh(squishGeo, squishMat);
      squishPad.name = 'squishyPad';
      squishPad.scale.set(1, 1, squishRadZ / squishRadX);
      squishPad.position.set(0, halfY + squishH / 2 + 0.02, 0);
      squishPad.castShadow = true;
      squishPad.receiveShadow = true;
      group.add(squishPad);
    }

    group.userData = {
      isHazard: plat.isHazard,
      hazardType: plat.hazardType,
      materialType: plat.materialType,
      isSquishy: plat.isSquishy || plat.materialType === 'squishy',
      squishyBounce: plat.squishyBounce || 0.88,
      size: plat.size,
    };

    return group;
  }
}
