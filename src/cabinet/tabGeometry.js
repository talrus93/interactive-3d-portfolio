import * as THREE from "three";

const TAB_HEIGHT = 0.02448;
const SURFACE_OFFSET = 0.0005;
const EPSILON = 0.00001;

export function getTabSurface(object) {
  const geometry = object.geometry;

  geometry.computeBoundingBox();

  const bounds = geometry.boundingBox;

  const positions = geometry.getAttribute("position");

  const topY = bounds.max.y;
  let minX = Infinity;
  let maxX = -Infinity;
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    if (y >= topY - EPSILON) {
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
    }
  }

  const width = maxX - minX;

  if (!Number.isFinite(width) || width < 0.1 || width > 0.15) {
    return null;
  }

  const centerX = (minX + maxX) / 2;
  const centerY = topY - TAB_HEIGHT / 2;
  const centerZ = bounds.max.z + SURFACE_OFFSET;

  return {
    width,
    height: TAB_HEIGHT,
    center: new THREE.Vector3(centerX, centerY, centerZ),
  };
}
