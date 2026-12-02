import * as THREE from "three";

export function createDocumentTexture(content, aspect) {
  const canvas = document.createElement("canvas");

  canvas.height = 2048;
  canvas.width = Math.round(canvas.height * aspect);

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not create document canvas");
  }

  const margin = Math.round(canvas.width * 0.09);

  const maxWidth = canvas.width - margin * 2;

  context.fillStyle = "#302820";

  context.font = "700 64px Arial";

  context.textAlign = "left";

  context.textBaseline = "top";

  context.fillText(
    content?.title ?? "Content coming soon",
    margin,
    margin,
    maxWidth,
  );

  context.fillStyle = "#928775";

  context.fillRect(margin, margin + 100, maxWidth, 3);

  context.fillStyle = "#51483d";
  context.font = "400 38px Arial";

  const description =
    content?.description ?? "This section has not been configured yet.";

  const words = description.split(/\s+/);

  let line = "";
  let y = margin + 150;

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      context.fillText(line, margin, y, maxWidth);

      y += 56;

      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) {
    context.fillText(line, margin, y, maxWidth);
  }
  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}
