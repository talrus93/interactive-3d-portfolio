import * as THREE from "three";

import { createTextTexture } from "../graphics/textTexture.js";

import { tabPlacements } from "./tabPlacements.js";

import { getTabSurface } from "./tabGeometry.js";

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

function getAutomaticPlacement(tabObject) {
  const surface = getTabSurface(tabObject);

  if (!surface) {
    return null;
  }

  return new THREE.Matrix4().makeTranslation(
    surface.center.x,
    surface.center.y,
    surface.center.z,
  );
}

export function initializeTabLabels(tabRegistry, contentController) {
  let count = 0;
  const labels = [];

  for (const tab of tabRegistry.getAllTabs()) {
    let localMatrix = getAutomaticPlacement(tab.object);

    if (!localMatrix) {
      const key = `${tab.drawerNumber}:${tab.sectionId}`;
      const placement = tabPlacements[key];

      if (
        !Array.isArray(placement) ||
        placement.length !== 16 ||
        !placement.every(Number.isFinite)
      ) {
        console.warn("No label placement:", tab.object.name);
        continue;
      }

      localMatrix = new THREE.Matrix4().fromArray(placement);
    }

    const text = contentController.getTabName(tab.drawerNumber, tab.sectionId);

    if (!text) {
      continue;
    }

    const label = attachTabLabel(tab.object, text, localMatrix);

    labels.push({
      label,
      text,
      active: false,
      drawerNumber: tab.drawerNumber,
      sectionId: tab.sectionId,
    });

    count++;
  }
  console.log("Initialized tab labels:", count);

  function update({ visible, activeDrawer, activeSection }) {
    for (const entry of labels) {
      const active =
        visible &&
        entry.drawerNumber === activeDrawer &&
        entry.sectionId === activeSection;
      const text = contentController.getTabName(
        entry.drawerNumber,
        entry.sectionId,
      );

      if (entry.active === active && entry.text === text) {
        continue;
      }
      entry.active = active;
      entry.text = text;
      const previousTexture = entry.label.material.map;

      entry.label.material.map = createTextTexture(
        text,
        active ? "#a0441e" : "#302820",
      );

      previousTexture.dispose();
    }
  }
  return {
    update,
  };
}
