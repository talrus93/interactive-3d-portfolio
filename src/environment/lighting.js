import * as THREE from "three";

export function addCinematicLights(scene, cabinet) {
  cabinet.updateWorldMatrix(true, true);

  const bounds = new THREE.Box3().setFromObject(cabinet);

  const center = bounds.getCenter(new THREE.Vector3());

  const size = bounds.getSize(new THREE.Vector3());

  const scale = Math.max(size.x, size.y, size.z);

  const ambientLight = new THREE.HemisphereLight(0xfff0df, 0x303038, 0.15);

  scene.add(ambientLight);

  const keyLight = new THREE.SpotLight(0xffd5a5, 20 * scale * scale);

  keyLight.position.set(
    center.x + scale * 0.65,
    bounds.max.y + scale * 0.9,
    center.z + scale * 1.1,
  );

  keyLight.target.position.copy(center);

  scene.add(keyLight.target);

  keyLight.angle = Math.PI / 7;

  keyLight.penumbra = 0.55;

  keyLight.decay = 2;

  keyLight.castShadow = true;

  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.radius = 3;

  keyLight.shadow.camera.near = scale * 0.05;

  keyLight.shadow.camera.far = scale * 6;

  keyLight.shadow.normalBias = 0.005;
  keyLight.shadow.bias = -0.0001;

  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xfff4e8, 0.15);

  fillLight.position.set(
    center.x - scale,
    center.y + scale * 0.5,
    center.z + scale * 0.5,
  );

  fillLight.target.position.copy(center);

  scene.add(fillLight.target);

  scene.add(fillLight);
}
