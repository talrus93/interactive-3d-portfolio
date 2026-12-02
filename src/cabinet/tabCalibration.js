import * as THREE from "three";

import { getSurfacePlacement } from "../graphics/surfacePlacement.js";

import { attachTabLabel } from "./tabLabels.js";

import { sections } from "../content/portfolioData.js";

import { tabPlacements } from "./tabPlacements.js";

export function createTabCalibration(canvas, camera, cabinet, tabRegistry) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const calibratedPlacements = {
    ...tabPlacements,
  };
  let activeCalibrationListener = null;
  function cancelCalibration() {
    if (activeCalibrationListener) {
      canvas.removeEventListener("pointerup", activeCalibrationListener);

      activeCalibrationListener = null;
    }
  }

  function calibrate(drawerNumber, sectionId) {
    cancelCalibration();
    const tab = tabRegistry
      .getAllTabs()
      .find(
        (entry) =>
          entry.drawerNumber === drawerNumber && entry.sectionId === sectionId,
      );
    if (!tab) {
      console.warn("Calibration tab not found");
      return;
    }
    const section = sections.find((entry) => entry.id === sectionId);
    if (!section) {
      return;
    }
    function onCalibrationClick(event) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;

      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      camera.updateWorldMatrix(true, false);
      cabinet.updateWorldMatrix(true, true);

      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(cabinet, true)[0];

      const clickedTab = hit ? tabRegistry.findTab(hit.object) : null;

      console.log("Calibration diagnostics:", {
        requestedDrawer: drawerNumber,
        requestedSection: sectionId,
        hitObject: hit?.object?.name,
        hasFace: Boolean(hit?.face),
        detectedTab: clickedTab,
      });

      if (
        !hit?.face ||
        clickedTab?.drawerNumber !== drawerNumber ||
        clickedTab?.sectionId !== sectionId
      ) {
        console.warn("Click the requested physical tab");
        return;
      }

      const localMatrix = getSurfacePlacement(tab.object, hit, camera);

      localMatrix.multiply(new THREE.Matrix4().makeRotationZ(-Math.PI / 2));

      const previousLabel = tab.object.getObjectByName(
        `Label_${tab.object.name}`,
      );

      if (previousLabel) {
        previousLabel.removeFromParent();

        previousLabel.geometry.dispose();
        previousLabel.material.map.dispose();
        previousLabel.material.dispose();
      }

      attachTabLabel(tab.object, section.label, localMatrix);
      const key = `${drawerNumber}:${sectionId}`;
      calibratedPlacements[key] = localMatrix.toArray();

      console.log(
        "Label placement:",
        `${drawerNumber}:${sectionId}`,
        JSON.stringify(localMatrix.toArray()),
      );

      cancelCalibration();
    }

    canvas.addEventListener("pointerup", onCalibrationClick);
    activeCalibrationListener = onCalibrationClick;

    console.log("Click the center of the tab:", tab.object.name);
  }

  function exportPlacements() {
    return JSON.stringify(calibratedPlacements, null, 2);
  }

  return {
    calibrate,
    exportPlacements,
    cancelCalibration,
  };
}
