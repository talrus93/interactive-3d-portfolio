import "./style.css";
import * as THREE from "three";

import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { createViewer, frameObject } from "./core/viewer.js";

import { createCameraController } from "./core/cameraController.js";

import { getFolderFocus } from "./core/folderFocus.js";

import { addCinematicLights } from "./environment/lighting.js";
import { createFloor } from "./environment/floor.js";
import { applyCabinetMaterials } from "./environment/cabinetMaterials.js";
import { createStudioReflections } from "./environment/studioReflections.js";
import { applyFolderMaterials } from "./environment/folderMaterials.js";
import { createAnimationPlayer } from "./cabinet/animationPlayer.js";
import { createFolderSequences } from "./cabinet/folderSequences.js";

import { createCabinetController } from "./cabinet/cabinetController.js";
import { createCabinetInteractions } from "./cabinet/interactions.js";
import { createCabinetControls } from "./ui/cabinetControls.js";

import { createContentController } from "./content/contentController.js";
import { downloadJson } from "./content/documentExport.js";
import { createTabRegistry } from "./cabinet/tabRegistry.js";
import { createFolderContent } from "./ui/folderContent.js";

import { initializeTabLabels } from "./cabinet/tabLabels.js";

import { getTabSurface } from "./cabinet/tabGeometry.js";

import { createPaperRegistry } from "./cabinet/paperRegistry.js";

import { createPaperContent } from "./cabinet/paperContent.js";

import { createPaperInteractions } from "./cabinet/paperInteractions.js";

const loader = new GLTFLoader();
const app = document.querySelector("#app");

const { scene, camera, renderer, controls } = createViewer(app);
const cameraController = createCameraController(camera, controls);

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

    cabinet.traverse((object) => {
      if (object.isMesh) {
        object.castShadow = true;

        object.receiveShadow = true;
        if (object.material?.normalMap) {
          object.material.normalScale.set(0.3, 0.3);
        }
      }
    });
    createFloor(scene, cabinet);
    addCinematicLights(scene, cabinet);
    const studioReflections = createStudioReflections(renderer);

    applyCabinetMaterials(cabinet, studioReflections.texture);
    applyFolderMaterials(cabinet);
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

    const contentController = createContentController(
      cabinetController,
      window.localStorage,
    );

    if (import.meta.env.DEV) {
      window.exportPortfolio = () => {
        const data = contentController.exportDocuments();

        downloadJson(data, "portfolio.json");
      };
    }
    const tabRegistry = createTabRegistry(cabinet);

    const paperRegistry = createPaperRegistry(cabinet);
    console.table(
      paperRegistry.getAllPapers().map(({ drawerNumber, object }) => {
        object.geometry.computeBoundingBox();

        const size = object.geometry.boundingBox.getSize(new THREE.Vector3());
        return {
          drawer: drawerNumber,
          name: object.name,
          widthX: size.x,
          heightY: size.y,
          thicknessZ: size.z,
        };
      }),
    );

    const tabLabels = initializeTabLabels(tabRegistry, contentController);

    contentController.subscribe((state) => {
      for (let drawer = 1; drawer <= 4; drawer++) {
        tabRegistry.syncDrawer(drawer, contentController.getTabs(drawer));
      }

      tabLabels.update(state);
    });

    const surfaceResults = tabRegistry.getAllTabs().map((tab) => {
      const surface = getTabSurface(tab.object);
      return {
        drawer: tab.drawerNumber,
        section: tab.sectionId,
        width: surface?.width,
        x: surface?.center.x,
        y: surface?.center.y,
        z: surface?.center.z,
      };
    });
    console.table(surfaceResults);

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

    console.table(
      tabRegistry.getAllTabs().map((tab) => ({
        name: tab.object.name,
        drawer: tab.drawerNumber,
        section: tab.sectionId,
      })),
    );

    window.inspectTabGeometry = () => {
      const results = [];
      for (const tab of tabRegistry.getAllTabs()) {
        const object = tab.object;
        object.geometry.computeBoundingBox();
        const size = object.geometry.boundingBox.getSize(new THREE.Vector3());
        const center = object.geometry.boundingBox.getCenter(
          new THREE.Vector3(),
        );
        const scale = object.getWorldScale(new THREE.Vector3());
        results.push({
          drawer: tab.drawerNumber,
          section: tab.sectionId,
          name: object.name,
          geometry: object.geometry.uuid,

          sizeX: size.x.toFixed(5),
          sizeY: size.y.toFixed(5),
          sizeZ: size.z.toFixed(5),

          centerX: center.x.toFixed(5),
          centerY: center.y.toFixed(5),
          centerZ: center.z.toFixed(5),

          scaleX: scale.x.toFixed(5),
          scaleY: scale.y.toFixed(5),
          scaleZ: scale.z.toFixed(5),
        });
      }

      console.table(results);
    };

    createCabinetControls(app, cabinetController);
    createFolderContent(app, contentController);

    const paperContent = createPaperContent(paperRegistry, contentController);

    createCabinetInteractions(
      renderer.domElement,
      camera,
      cabinet,
      cabinetController,
      tabRegistry,
      contentController,
      paperContent,
    );
    createPaperInteractions(
      renderer.domElement,
      camera,
      cabinet,
      paperRegistry,
      paperContent,
      contentController,
    );
    window.scrollPaper = paperContent.scrollActivePaper;

    frameObject(cabinet, camera, controls);

    const overviewPosition = camera.position.clone();

    const overviewTarget = controls.target.clone();

    let focusedDrawer = null;
    cabinetController.subscribe(({ phase, activeDrawer }) => {
      if (phase === "open" && activeDrawer !== focusedDrawer) {
        const paper = paperRegistry.getPaper(activeDrawer);
        const id = String(activeDrawer).padStart(2, "0");
        const folder = cabinet.getObjectByName(`FLD_Set_${id}_Root`);
        if (!paper || !folder) {
          return;
        }
        const focus = getFolderFocus(paper, folder, camera);
        cameraController.moveTo(focus.position, focus.target, 1.2);
        focusedDrawer = activeDrawer;

        return;
      }

      if (phase === "closing" || phase === "switching" || phase === "closed") {
        if (focusedDrawer === null) {
          return;
        }
        focusedDrawer = null;

        cameraController.moveTo(overviewPosition, overviewTarget, 1.2);
      }
    });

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
  if (!cameraController.update(delta)) {
    controls.update();
  }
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
