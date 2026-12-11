import * as THREE from "three";

export function applyFolderMaterials(cabinet) {
  cabinet.traverse((object) => {
    if (!object.isMesh) {
      return;
    }

    const isPaper = /^FLD_Set_0[1-4]_Paper$/.test(object.name);
    const isFolder = object.name.startsWith("FLD_") && !isPaper;
    if (isPaper) {
      object.material = new THREE.MeshBasicMaterial({
        color: 0xf5f2e9,
        toneMapped: false,
      });

      return;
    }

    if (isFolder && object.material?.isMeshStandardMaterial) {
      const material = object.material.clone();

      material.color.setHex(0x928263);

      material.roughness = 0.95;

      material.metalness = 0;

      object.material = material;
    }
  });
}
