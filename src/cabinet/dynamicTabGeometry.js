import * as THREE from "three";

import { getTabSurface } from "./tabGeometry.js";

const TAB_DEPTH = 0.02448;
const TAB_GAP = 0.002;

export function calculateTabSlots(minX, maxX, count) {
  const availableWidth = maxX - minX;

  const width = (availableWidth - TAB_GAP * (count - 1)) / count;

  return Array.from({ length: count }, (_, index) => ({
    width,

    centerX: minX + width / 2 + index * (width + TAB_GAP),
  }));
}

export function createDividerBody(sourceGeometry) {
  sourceGeometry.computeBoundingBox();

  const bounds = sourceGeometry.boundingBox;

  const size = bounds.getSize(new THREE.Vector3());

  const center = bounds.getCenter(new THREE.Vector3());
  const geometry = new THREE.BoxGeometry(size.x, size.y - TAB_DEPTH, size.z);

  geometry.translate(center.x, center.y - TAB_DEPTH / 2, center.z);

  return geometry;
}

export function createDynamicTab(anchor, sourceGeometry, slot) {
  sourceGeometry.computeBoundingBox();

  const bounds = sourceGeometry.boundingBox;

  const size = bounds.getSize(new THREE.Vector3());

  const geometry = new THREE.BoxGeometry(slot.width, TAB_DEPTH + 0.001, size.z);
  const mesh = new THREE.Mesh(geometry, anchor.material);

  mesh.position.set(
    slot.centerX,

    bounds.max.y - (TAB_DEPTH + 0.001) / 2,

    (bounds.min.z + bounds.max.z) / 2,
  );

  anchor.add(mesh);
  const originalSurface = getTabSurface({
    geometry: sourceGeometry,
  });
  const labelCenter = new THREE.Vector3(
    0,

    (originalSurface?.center.y ?? bounds.max.y - 0.02) - mesh.position.y,

    bounds.max.z - mesh.position.z + 0.0005,
  );

  return {
    object: mesh,

    surface: {
      width: slot.width,
      center: labelCenter,
    },
  };
}
