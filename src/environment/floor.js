import * as THREE from "three";

export function createFloor(scene, cabinet) {
  cabinet.updateWorldMatrix(true, true);

  const bounds = new THREE.Box3().setFromObject(cabinet);
  const center = bounds.getCenter(new THREE.Vector3());

  const geometry = new THREE.PlaneGeometry(100, 100);

  const material = new THREE.MeshStandardMaterial({
    color: 0x292622,
    roughness: 0.65,
    metalness: 0,
  });

  const floor = new THREE.Mesh(geometry, material);

  floor.name = "Environment_Floor";

  floor.rotation.x = -Math.PI / 2;

  floor.position.set(center.x, bounds.min.y - 0.001, center.z);

  floor.receiveShadow = true;

  scene.add(floor);

  return floor;
}
