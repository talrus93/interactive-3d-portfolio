export function createCameraController(camera, controls) {
  let transition = null;
  function moveTo(position, target, duration = 1.2) {
    if (!transition) {
      controls.enableDamping = false;
      controls.update();
    }

    controls.enabled = false;
    transition = {
      startPosition: camera.position.clone(),
      startTarget: controls.target.clone(),

      endPosition: position.clone(),
      endTarget: target.clone(),

      duration: Math.max(duration, 0.001),
      elapsed: 0,
    };
  }
  function update(delta) {
    if (!transition) {
      return false;
    }
    transition.elapsed += delta;
    const progress = Math.min(transition.elapsed / transition.duration, 1);
    const eased = progress * progress * (3 - 2 * progress);

    camera.position.lerpVectors(
      transition.startPosition,
      transition.endPosition,
      eased,
    );

    controls.target.lerpVectors(
      transition.startTarget,
      transition.endTarget,
      eased,
    );

    camera.lookAt(controls.target);

    if (progress === 1) {
      transition = null;

      controls.update();

      controls.enableDamping = true;
      controls.enabled = true;
    }

    return true;
  }

  return {
    moveTo,
    update,
  };
}
