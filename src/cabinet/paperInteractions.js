import * as THREE from "three";

export function createPaperInteractions(
  canvas,
  camera,
  cabinet,
  paperRegistry,
  paperContent,
  contentController,
) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function isOverActivePaper(event) {
    const { visible, activeDrawer } = contentController.getState();

    if (!visible) {
      return false;
    }

    const paper = paperRegistry.getPaper(activeDrawer);

    if (!paper) {
      return false;
    }

    const rect = canvas.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;

    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    camera.updateWorldMatrix(true, false);
    cabinet.updateWorldMatrix(true, true);

    raycaster.setFromCamera(pointer, camera);

    const hit = raycaster.intersectObject(cabinet, true)[0];

    return hit?.object === paper;
  }
  function onWheel(event) {
    if (
      event.ctrlKey ||
      !paperContent.canScrollActivePaper() ||
      !isOverActivePaper(event)
    ) {
      return;
    }
    event.preventDefault();

    event.stopImmediatePropagation();

    let amount = event.deltaY;

    if (event.deltaMode === 1) {
      amount *= 16;
    } else if (event.deltaMode === 2) {
      amount *= 800;
    }

    paperContent.scrollActivePaper(amount * 1.5);
  }

  canvas.addEventListener("wheel", onWheel, {
    capture: true,
    passive: false,
  });

  function dispose() {
    canvas.removeEventListener("wheel", onWheel, true);
  }

  return {
    dispose,
  };
}
