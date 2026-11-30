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

loader.load(
  "/models/CV_3d_web_ready_v3.glb",
  (gltf) => {
    cabinet = gltf.scene;
    animations = gltf.animations;
    scene.add(cabinet);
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
  },

  undefined,
  (error) => {
    console.error("GLB loading error:", error);
  },
);

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

animate();
