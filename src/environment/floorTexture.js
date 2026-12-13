import * as THREE from "three";

export function createFloorTexture() {
  const size = 512;

  const canvas = document.createElement("canvas");

  canvas.width = size;
  canvas.height = size;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not create floor texture");
  }

  const image = context.createImageData(size, size);

  for (let i = 0; i < image.data.length; i += 4) {
    const value = 100 + Math.random() * 100;

    image.data[i] = value;

    image.data[i + 1] = value;

    image.data[i + 2] = value;

    image.data[i + 3] = 255;
  }

  context.putImageData(image, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);

  texture.wrapS = THREE.RepeatWrapping;

  texture.wrapT = THREE.RepeatWrapping;

  texture.repeat.set(50, 50);

  texture.colorSpace = THREE.NoColorSpace;

  return texture;
}
