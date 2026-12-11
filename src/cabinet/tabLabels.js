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
    toneMapped: false,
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
  const labels = new Map();

  function update({ visible, activeDrawer, activeSection }) {
    const tabs = tabRegistry.getAllTabs();

    const currentObjects = new Set(tabs.map((tab) => tab.object));
    for (const [object, entry] of labels) {
      if (currentObjects.has(object)) {
        continue;
      }

      entry.label.removeFromParent();

      entry.label.geometry.dispose();

      entry.label.material.map?.dispose();

      entry.label.material.dispose();

      labels.delete(object);
    }

    for (const tab of tabs) {
      const text = contentController.getTabName(
        tab.drawerNumber,
        tab.sectionId,
      );

      if (!text) {
        continue;
      }

      const active =
        visible &&
        tab.drawerNumber === activeDrawer &&
        tab.sectionId === activeSection;
      let entry = labels.get(tab.object);
      if (!entry) {
        let localMatrix;

        if (tab.surface) {
          localMatrix = new THREE.Matrix4().makeTranslation(
            tab.surface.center.x,
            tab.surface.center.y,
            tab.surface.center.z,
          );
          const width = Math.min(0.1, tab.surface.width * 0.82);

          localMatrix.multiply(
            new THREE.Matrix4().makeScale(width / 0.1, 1, 1),
          );
        } else {
          localMatrix = getAutomaticPlacement(tab.object);

          if (!localMatrix) {
            const key = `${tab.drawerNumber}:${tab.sectionId}`;

            const placement = tabPlacements[key];

            if (
              Array.isArray(placement) &&
              placement.length === 16 &&
              placement.every(Number.isFinite)
            ) {
              localMatrix = new THREE.Matrix4().fromArray(placement);
            }
          }
        }
        if (!localMatrix) {
          continue;
        }
        const label = attachTabLabel(tab.object, text, localMatrix);

        entry = {
          label,
          text,
          active: false,
        };

        labels.set(tab.object, entry);
      }
      if (entry.text === text && entry.active === active) {
        continue;
      }

      const previousTexture = entry.label.material.map;

      entry.label.material.map = createTextTexture(
        text,
        active ? "#a0441e" : "#302820",
      );

      previousTexture.dispose();

      entry.text = text;

      entry.active = active;
    }
  }
  return {
    update,
  };
}
