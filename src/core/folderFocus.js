import * as THREE from "three";

export function getFolderFocus(paper, folder, camera) {
  folder.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(folder);
  const center = box.getCenter(new THREE.Vector3());
  const sphere = box.getBoundingSphere(new THREE.Sphere());

  const normalMatrix = new THREE.Matrix3().getNormalMatrix(paper.matrixWorld);

  const direction = new THREE.Vector3(0, 0, 1)
    .applyMatrix3(normalMatrix)
    .normalize();

  if (Math.abs(direction.dot(camera.up)) > 0.98) {
    direction.z += 0.15;
    direction.normalize();
  }

  const verticalFov = THREE.MathUtils.degToRad(camera.fov);

  const horizontalFov =
    2 * Math.atan(Math.tan(verticalFov / 2) * camera.aspect);

  const limitingFov = Math.min(verticalFov, horizontalFov);

  const distance = (sphere.radius / Math.sin(limitingFov / 2)) * 0.6;

  const position = center.clone().addScaledVector(direction, distance);

  return {
    position,
    target: center,
  };
}
