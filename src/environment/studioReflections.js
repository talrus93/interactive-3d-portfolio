import * as THREE from "three";

import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function createStudioReflections(renderer) {
  const room = new RoomEnvironment();

  const generator = new THREE.PMREMGenerator(renderer);

  const target = generator.fromScene(room, 0.04);

  room.dispose();

  generator.dispose();

  return target;
}
