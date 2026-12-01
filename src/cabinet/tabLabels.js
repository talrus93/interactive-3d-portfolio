import * as THREE from "three";

import { createTextTexture } from "../graphics/textTexture.js";

import { sections } from "../content/portfolioData.js";

import { tabPlacements } from "./tabPlacements.js";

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

export function attachTabLabel(tabObject, text, localMatrix) {
  const label = createTabLabel(text);
  label.name = `Label_${tabObject.name}`;
  label.matrixAutoUpdate = false;
  label.matrix.copy(localMatrix);
  tabObject.add(label);

  return label;
}

export function initializeTabLabels(tabRegistry) {
  let count = 0;
  for (const tab of tabRegistry.getAllTabs()) {
    const key = `${tab.drawerNumber}:${tab.sectionId}`;
    const placement = tabPlacements[key];
    if (
      !Array.isArray(placement) ||
      placement.length !== 16 ||
      !placement.every(Number.isFinite)
    ) {
      continue;
    }

    const section = sections.find((entry) => entry.id === tab.sectionId);

    if (!section) {
      continue;
    }

    const localMatrix = new THREE.Matrix4().fromArray(placement);

    attachTabLabel(tab.object, section.label, localMatrix);

    count++;
  }
  console.log("Initialized tab labels:", count);
}
