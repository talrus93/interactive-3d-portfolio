import * as THREE from "three";

export function applyCabinetMaterials(cabinet, environmentMap) {
  cabinet.traverse((object) => {
    if (!object.isMesh) {
      return;
    }
    const isBody = object.name === "CAB_Body";

    const isDrawerFront = /^DRW_0[1-4]_Front$/.test(object.name);

    const isHandle = /^DRW_0[1-4]_Handle$/.test(object.name);

    if (!isBody && !isDrawerFront && !isHandle) {
      return;
    }

    const originalMaterial = object.material;

    if (!originalMaterial?.isMeshStandardMaterial) {
      return;
    }

    const material = originalMaterial.clone();

    object.material = material;
    material.envMap = environmentMap;

    material.envMapIntensity = isHandle ? 0.9 : 0.35;
    if (isBody || isDrawerFront) {
      material.color.setHex(isBody ? 0x9e4319 : 0xbc591f);

      material.metalness = 0.25;

      material.roughness = 0.45;
      if (material.normalMap) {
        material.normalScale.set(0.3, 0.3);
      }
    }
    if (isHandle) {
      material.color.setHex(0x454545);

      material.metalness = 0.9;

      material.roughness = 0.3;
    }
  });
}
