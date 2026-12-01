import * as THREE from "three";

export function createCabinetInteractions(canvas, camera, cabinet, controller) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function getClickedObject(event) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;

    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    camera.updateWorldMatrix(true, false);
    cabinet.updateWorldMatrix(true, true);

    raycaster.setFromCamera(pointer, camera);

    const intersections = raycaster.intersectObject(cabinet, true);

    if (intersections.length === 0) {
      return null;
    }
    return intersections[0].object;
  }

  function getDrawerNumber(object) {
    let current = object;
    while (current && current !== cabinet) {
      const match = current.name.match(/^DRW_0([1-4])_Root$/);
      if (match) {
        return Number(match[1]);
      }
      current = current.parent;
    }
    return null;
  }

  function canInteract() {
    const { phase } = controller.getState();

    return phase === "closed" || phase === "open";
  }

  function updateHover(event) {
    if (!canInteract()) {
      return;
    }

    const object = getClickedObject(event);
    const drawerNumber = getDrawerNumber(object);

    canvas.style.cursor = drawerNumber !== null ? "pointer" : "default";
  }

  let pointerStart = null;
  const dragThreshold = 6;

  function onPointerDown(event) {
    if (!event.isPrimary) {
      pointerStart = null;
      return;
    }
    if (event.button !== 0) {
      return;
    }

    pointerStart = {
      x: event.clientX,
      y: event.clientY,
      id: event.pointerId,
      dragged: false,
    };
  }
  function onPointerMove(event) {
    if (!pointerStart) {
      if (event.pointerType === "mouse" && event.buttons === 0) {
        updateHover(event);
      }

      return;
    }

    if (event.pointerId !== pointerStart.id) {
      return;
    }
    const distance = Math.hypot(
      event.clientX - pointerStart.x,
      event.clientY - pointerStart.y,
    );
    if (distance > dragThreshold) {
      pointerStart.dragged = true;
    }
  }

  function onPointerUp(event) {
    if (!pointerStart || event.pointerId !== pointerStart.id) {
      return;
    }
    onPointerMove(event);
    const wasDragged = pointerStart.dragged;
    pointerStart = null;
    if (wasDragged) {
      return;
    }

    const object = getClickedObject(event);
    if (!object) {
      return;
    }
    const drawerNumber = getDrawerNumber(object);
    console.log("Clicked object:", object.name);
    console.log("Drawer number:", drawerNumber);
    if (drawerNumber !== null) {
      controller.selectDrawer(drawerNumber);
    }
  }

  function cancelPointer() {
    pointerStart = null;

    if (canInteract()) {
      canvas.style.cursor = "default";
    }
  }
  const unsubscribe = controller.subscribe(({ phase }) => {
    if (phase === "error") {
      canvas.style.cursor = "not-allowed";
    } else if (canInteract()) {
      canvas.style.cursor = "default";
    } else {
      canvas.style.cursor = "wait";
    }
  });

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", cancelPointer);
  canvas.addEventListener("pointerleave", cancelPointer);
  canvas.addEventListener("lostpointercapture", cancelPointer);

  function dispose() {
    unsubscribe();

    canvas.style.cursor = "default";
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", cancelPointer);
    canvas.removeEventListener("pointerleave", cancelPointer);
    canvas.removeEventListener("lostpointercapture", cancelPointer);

    pointerStart = null;
  }
  return {
    dispose,
  };
}
