import "./style.css";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xeeeeee);

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.01,
  100,
);

camera.position.set(2, 1.5, 3);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
});

renderer.setPixelRatio(1);

renderer.setSize(window.innerWidth, window.innerHeight);

document.querySelector("#app").appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const loader = new GLTFLoader();

const ambientLight = new THREE.HemisphereLight(0xffffff, 0x444444, 2);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 3);
keyLight.position.set(3, 4, 5);
scene.add(keyLight);

let cabinet = null;
let animations = [];
let mixer = null;
let animationInProgress = false;
const timer = new THREE.Timer();

timer.connect(document);

loader.load(
  "/models/CV_3d_web_ready_v3.glb",
  (gltf) => {
    cabinet = gltf.scene;
    animations = gltf.animations;
    scene.add(cabinet);
    mixer = new THREE.AnimationMixer(cabinet);

    mixer.addEventListener("finished", (event) => {
      console.log(
        "Animation finished:",
        event.action.getClip().name,
        "Direction:",
        event.direction,
      );
    });
    cabinet.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(cabinet);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxSize = Math.max(size.x, size.y, size.z);
    controls.target.copy(center);

    camera.position.set(
      center.x + maxSize,
      center.y + maxSize * 0.6,
      center.z + maxSize * 1.5,
    );

    camera.lookAt(center);
    controls.update();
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

function playAnimation(name, direction = 1) {
  if (direction !== 1 && direction !== -1) {
    console.warn("Invalid animation direction:", direction);
    return;
  }

  if (!mixer) {
    console.warn("Cabinet is not loaded yet");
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
window.playAnimation = playAnimation;

async function openFolderSequence() {
  if (!(await playAnimation("DRW_01_Open", 1))) {
    return;
  }
  if (!(await playAnimation("FLD_01_Present", 1))) {
    return;
  }
  await playAnimation("FLD_01_Cover", 1);
}

async function closeFolderSequence() {
  if (!(await playAnimation("FLD_01_Cover", -1))) {
    return;
  }
  if (!(await playAnimation("FLD_01_Present", -1))) {
    return;
  }
  await playAnimation("DRW_01_Open", -1);
}

window.openFolderSequence = openFolderSequence;
window.closeFolderSequence = closeFolderSequence;

function animate() {
  requestAnimationFrame(animate);
  timer.update();
  const delta = timer.getDelta();
  if (mixer) {
    mixer.update(delta);
  }
  controls.update();
  renderer.render(scene, camera);
}

animate();
