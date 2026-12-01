import * as THREE from "three";

export function addDevelopmentLights(scene) {
  const ambientLight = new THREE.HemisphereLight(0xffffff, 0x444444, 2);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 3);
  keyLight.position.set(3, 4, 5);
  scene.add(keyLight);
}
