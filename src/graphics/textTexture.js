import * as THREE from "three";

export function createTextTexture(text) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Could not create text canvas");
  }
  context.fillStyle = "#302820";
  context.font = "600 56px Arial";
  context.textAlign = "center";
  context.textBaseline = "middle";

  context.fillText(
    text,
    canvas.width / 2,
    canvas.height / 2,
    canvas.width - 24,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
