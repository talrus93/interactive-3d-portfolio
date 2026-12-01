import "./style.css";
import * as THREE from "three";

import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createViewer, frameObject } from "./core/viewer.js";
import { addDevelopmentLights } from "./environment/lighting.js";
import { createAnimationPlayer } from "./cabinet/animationPlayer.js";
import { createFolderSequences } from "./cabinet/folderSequences.js";

import { createCabinetController } from "./cabinet/cabinetController.js";
import { createCabinetInteractions } from "./cabinet/interactions.js";
import { createCabinetControls } from "./ui/cabinetControls.js";

import { createContentController } from "./content/contentController.js";
import { createTabRegistry } from "./cabinet/tabRegistry.js";
import { createFolderContent } from "./ui/folderContent.js";

import { createTabCalibration } from "./cabinet/tabCalibration.js";

import { initializeTabLabels } from "./cabinet/tabLabels.js";

const loader = new GLTFLoader();
const app = document.querySelector("#app");

const { scene, camera, renderer, controls } = createViewer(app);
addDevelopmentLights(scene);

let animationPlayer = null;
let cabinetController = null;
const timer = new THREE.Timer();

timer.connect(document);

loader.load(
  "/models/CV_3d_web_ready_v3.glb",
  (gltf) => {
    const cabinet = gltf.scene;
    const animations = gltf.animations;
    scene.add(cabinet);
    const objectList = [];
    cabinet.traverse((object) => {
      objectList.push({
        name: object.name,
        type: object.type,
        parent: object.parent?.name,
      });
    });
    console.table(objectList);

    window.inspectFolder = (drawerNumber) => {
      const id = String(drawerNumber).padStart(2, "0");
      const folder = cabinet.getObjectByName(`FLD_Set_${id}_Root`);
      if (!folder) {
        console.warn("Folder not found:", drawerNumber);
        return;
      }
      const objects = [];
      folder.traverse((object) => {
        objects.push({
          name: object.name,
          type: object.type,
          parent: object.parent?.name,
        });
      });
      console.table(objects);
    };

    animationPlayer = createAnimationPlayer(cabinet, animations);

    const sequences = createFolderSequences(animationPlayer.playAnimation);
    cabinetController = createCabinetController(sequences);

    const contentController = createContentController(cabinetController);
    const tabRegistry = createTabRegistry(cabinet);

    initializeTabLabels(tabRegistry);

    const firstTab = tabRegistry.getAllTabs()[0];

    if (firstTab) {
      firstTab.object.geometry.computeBoundingBox();

      console.log("Tab local bounds:", firstTab.object.geometry.boundingBox);

      console.log(
        "Tab world scale:",
        firstTab.object.getWorldScale(new THREE.Vector3()),
      );

      console.log("Tab local rotation:", firstTab.object.rotation);
    }
    firstTab.object.geometry.computeBoundingBox();
    console.log("Tab local bounds:", firstTab.object.geometry.boundingBox);

    console.log(
      "Tab world scale:",
      firstTab.object.getWorldScale(new THREE.Vector3()),
    );

    console.log("Tab local rotation:", firstTab.object.rotation);

    console.table(
      tabRegistry.getAllTabs().map((tab) => ({
        name: tab.object.name,
        drawer: tab.drawerNumber,
        section: tab.sectionId,
      })),
    );

    createCabinetInteractions(
      renderer.domElement,
      camera,
      cabinet,
      cabinetController,
      tabRegistry,
      contentController,
    );

    createCabinetControls(app, cabinetController);
    createFolderContent(app, contentController);

    frameObject(cabinet, camera, controls);

    const calibration = createTabCalibration(
      renderer.domElement,
      camera,
      cabinet,
      tabRegistry,
    );

    window.calibrateTab = calibration.calibrate;

    console.log("GLB loaded successfully");
    console.log("Animations:", animations);
    console.table(
      animations.map((clip) => ({
        name: clip.name,
        duration: clip.duration,
        tracks: clip.tracks.length,
      })),
    );
  },

  undefined,
  (error) => {
    console.error("GLB loading error:", error);
  },
);

function animate() {
  requestAnimationFrame(animate);
  timer.update();
  const delta = timer.getDelta();
  if (animationPlayer) {
    animationPlayer.update(delta);
  }
  controls.update();
  renderer.render(scene, camera);
}
window.selectDrawer = async (drawerNumber) => {
  if (!cabinetController) {
    console.warn("Cabinet is not ready");
    return false;
  }
  return cabinetController.selectDrawer(drawerNumber);
};
window.closeDrawer = async () => {
  if (!cabinetController) {
    return false;
  }

  return cabinetController.closeActiveDrawer();
};
window.getCabinetState = () => {
  if (!cabinetController) {
    return {
      phase: "loading",
      activeDrawer: null,
    };
  }

  return cabinetController.getState();
};
animate();
