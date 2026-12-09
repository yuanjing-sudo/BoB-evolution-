/**
 * Blob Evolution - Three.js Renderer Helpers & Memory Safety Utilities
 */

import * as THREE from 'three';

export const SCRATCH_VEC3_A = new THREE.Vector3();
export const SCRATCH_VEC3_B = new THREE.Vector3();
export const SCRATCH_VEC3_C = new THREE.Vector3();
export const SCRATCH_BOX3 = new THREE.Box3();
export const SCRATCH_QUAT = new THREE.Quaternion();
export const SCRATCH_COLOR = new THREE.Color();

export function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    const loseExt = gl.getExtension('WEBGL_lose_context');
    if (loseExt) loseExt.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function scheduleNextTick(
  isSoftwareGl: boolean,
  callback: FrameRequestCallback
): { rafId: number; timerId: number | null } {
  if (!isSoftwareGl) {
    return {
      rafId: requestAnimationFrame(callback),
      timerId: null,
    };
  }
  const timerId = window.setTimeout(() => {
    requestAnimationFrame(callback);
  }, 16);
  return { rafId: 0, timerId };
}

export function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !mesh.geometry.userData?.sharedResource) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      for (const m of mat) {
        disposeMaterialIfOwned(m);
      }
    } else if (mat) {
      disposeMaterialIfOwned(mat);
    }
  });
}

function disposeMaterialIfOwned(mat: THREE.Material): void {
  if (mat.userData?.sharedResource) return;
  const stdMat = mat as THREE.MeshStandardMaterial;
  if (stdMat.map && !stdMat.map.userData?.sharedResource) stdMat.map.dispose();
  if (stdMat.roughnessMap && !stdMat.roughnessMap.userData?.sharedResource) stdMat.roughnessMap.dispose();
  if (stdMat.bumpMap && !stdMat.bumpMap.userData?.sharedResource) stdMat.bumpMap.dispose();
  if (stdMat.emissiveMap && !stdMat.emissiveMap.userData?.sharedResource) stdMat.emissiveMap.dispose();
  mat.dispose();
}

export function markSharedResource<T extends { userData: Record<string, unknown> }>(res: T): T {
  res.userData.sharedResource = true;
  return res;
}

export function lerpAngle(current: number, target: number, factor: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * Math.min(1, factor);
}
