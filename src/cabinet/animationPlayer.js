import * as THREE from "three";

export function createAnimationPlayer(root, animations) {
  const mixer = new THREE.AnimationMixer(root);
  let animationInProgress = false;
  mixer.addEventListener("finished", (event) => {
    console.log(
      "Animation finished:",
      event.action.getClip().name,
      "Direction:",
      event.direction,
    );
  });

  async function playAnimation(name, direction = 1) {
    if (direction !== 1 && direction !== -1) {
      console.warn("Invalid animation direction:", direction);
      return false;
    }

    const clip = animations.find((clip) => clip.name === name);
    if (!clip) {
      console.warn("Animation not found:", name);
      return false;
    }

    if (animationInProgress) {
      console.warn("Another animation is already playing");
      return false;
    }

    const action = mixer.clipAction(clip);
    action.reset();
    action.time = direction === 1 ? 0 : clip.duration;
    action.setEffectiveTimeScale(direction);
    action.setEffectiveWeight(1);
    action.setLoop(THREE.LoopOnce, 1);
    action.clampWhenFinished = true;
    animationInProgress = true;
    return new Promise((resolve) => {
      function onFinished(event) {
        if (event.action !== action) {
          return;
        }
        mixer.removeEventListener("finished", onFinished);
        animationInProgress = false;
        resolve(true);
      }
      mixer.addEventListener("finished", onFinished);
      action.play();
      console.log("Playing animation:", clip.name);
    });
  }

  function update(delta) {
    mixer.update(delta);
  }

  return {
    playAnimation,
    update,
  };
}
