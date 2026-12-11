import * as THREE from "three";

import { createDocumentTexture } from "../graphics/documentTexture.js";

const PAPER_OFFSET = 0.0005;

const PAPER_ROTATION = Math.PI / 2;

function createPaperOverlay(paper) {
  paper.geometry.computeBoundingBox();

  const bounds = paper.geometry.boundingBox;
  const size = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const width = size.y * 0.96;

  const height = size.x * 0.96;

  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0 ||
    size.z > Math.min(size.x, size.y) * 0.1
  ) {
    return null;
  }

  const geometry = new THREE.PlaneGeometry(width, height);

  const material = new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });

  const overlay = new THREE.Mesh(geometry, material);

  overlay.name = `Content_${paper.name}`;

  overlay.position.set(center.x, center.y, bounds.max.z + PAPER_OFFSET);

  overlay.rotation.z = PAPER_ROTATION;

  overlay.raycast = () => {};
  overlay.visible = false;
  paper.add(overlay);

  return {
    overlay,
    aspect: width / height,
  };
}

export function createPaperContent(paperRegistry, contentController) {
  const overlays = new Map();
  for (const entry of paperRegistry.getAllPapers()) {
    const result = createPaperOverlay(entry.object);
    if (!result) {
      console.warn("Could not create paper overlay:", entry.object.name);

      continue;
    }
    overlays.set(entry.drawerNumber, result);
  }
  let displayedKey = null;
  function update({ visible, activeDrawer, activeSection, content, revision }) {
    for (const [drawer, entry] of overlays) {
      entry.overlay.visible = visible && drawer === activeDrawer;
    }
    if (!visible || !activeSection) {
      displayedKey = null;
      return;
    }
    const entry = overlays.get(activeDrawer);

    if (!entry) {
      return;
    }

    const key = `${activeDrawer}:${activeSection}:${revision}`;
    if (displayedKey === key) {
      return;
    }

    entry.document = createDocumentTexture(content, entry.aspect);

    const previousTexture = entry.overlay.material.map;

    entry.overlay.material.map = entry.document.texture;

    entry.overlay.material.needsUpdate = true;
    previousTexture?.dispose();
    displayedKey = key;
  }

  function scrollActivePaper(amount) {
    const { visible, activeDrawer } = contentController.getState();

    if (!visible) {
      return false;
    }

    const entry = overlays.get(activeDrawer);

    if (!entry?.document) {
      return false;
    }

    return entry.document.scrollBy(amount);
  }

  function canScrollActivePaper() {
    const { visible, activeDrawer } = contentController.getState();

    if (!visible) {
      return false;
    }

    const entry = overlays.get(activeDrawer);

    return (entry?.document?.maxScroll ?? 0) > 0;
  }

  function getActiveDocument() {
    const { visible, activeDrawer } = contentController.getState();

    if (!visible) {
      return null;
    }

    return overlays.get(activeDrawer) ?? null;
  }

  const unsubscribe = contentController.subscribe(update);
  function dispose() {
    unsubscribe();

    for (const { overlay } of overlays.values()) {
      overlay.removeFromParent();

      overlay.geometry.dispose();
      overlay.material.map?.dispose();
      overlay.material.dispose();
    }

    overlays.clear();
  }

  console.log("Paper overlays created:", overlays.size);

  return {
    scrollActivePaper,
    canScrollActivePaper,
    getActiveDocument,
    dispose,
  };
}
