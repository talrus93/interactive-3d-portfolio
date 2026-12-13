import * as THREE from "three";
const surfaceTexture = createFloorTexture();

const material = new THREE.MeshStandardMaterial({
  color: 0x181818,
  roughness: 0.5,
  metalness: 0,

  bumpMap: surfaceTexture,
  bumpScale: 0.015,
});

export function createFloor(scene, cabinet) {
  cabinet.updateWorldMatrix(true, true);

  const bounds = new THREE.Box3().setFromObject(cabinet);
  const center = bounds.getCenter(new THREE.Vector3());

  const geometry = new THREE.PlaneGeometry(100, 100);

  const surfaceTexture = createFloorTexture();

  const material = new THREE.MeshStandardMaterial({
    color: 0x181818,
    roughness: 0.85,
    metalness: 0,

    bumpMap: surfaceTexture,
    bumpScale: 0.015,
    roughnessMap: surfaceTexture,
  });

  const floor = new THREE.Mesh(geometry, material);

  floor.name = "Environment_Floor";

  floor.rotation.x = -Math.PI / 2;

  floor.position.set(center.x, bounds.min.y - 0.001, center.z);

  floor.receiveShadow = true;

  scene.add(floor);

  return floor;
}
