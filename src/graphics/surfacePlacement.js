import * as THREE from "three";

export function getSurfacePlacement(object, hit, camera) {
  object.updateWorldMatrix(true, false);
  hit.object.updateWorldMatrix(true, false);
  camera.updateWorldMatrix(true, false);

  const normalMatrix = new THREE.Matrix3().getNormalMatrix(
    hit.object.matrixWorld,
  );

  const normal = hit.face.normal.clone().applyMatrix3(normalMatrix).normalize();

  const cameraDirection = camera.position.clone().sub(hit.point);

  if (normal.dot(cameraDirection) < 0) {
    normal.negate();
  }

  const cameraRotation = camera.getWorldQuaternion(new THREE.Quaternion());

  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cameraRotation);

  up.addScaledVector(normal, -up.dot(normal));

  if (up.lengthSq() < 0.000001) {
    throw new Error("Cannot determine label orientation");
  }
  up.normalize();

  const right = new THREE.Vector3().crossVectors(up, normal).normalize();

  const position = hit.point.clone().addScaledVector(normal, 0.0005);

  const worldMatrix = new THREE.Matrix4()
    .makeBasis(right, up, normal)
    .setPosition(position);

  const inverseParent = object.matrixWorld.clone().invert();

  return inverseParent.multiply(worldMatrix);
}
