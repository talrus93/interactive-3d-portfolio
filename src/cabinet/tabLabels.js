import * as THREE from "three";

import { createTextTexture } from "../graphics/textTexture.js";

export function createTabLabel(text) {
  const texture = createTextTexture(text);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
  });

  const geometry = new THREE.PlaneGeometry(0.1, 0.018);

  const label = new THREE.Mesh(geometry, material);

  label.name = "DynamicTabLabel";

  label.raycast = () => {};

  return label;
}
