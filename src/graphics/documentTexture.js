import * as THREE from "three";

import { getDocumentBlocks } from "../content/documentBlocks.js";

import { layoutDocument } from "./documentLayout.js";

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

  const title = content?.title ?? "Content coming soon";

  const blocks = getDocumentBlocks(content);

  const layout = layoutDocument(context, blocks, maxWidth, margin + 150);

  const documentHeight = layout.endY + margin;

  const maxScroll = Math.max(0, documentHeight - canvas.height);

  let scrollY = 0;

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    context.save();
    context.translate(0, -scrollY);

    context.fillStyle = "#302820";
    context.font = "700 64px Arial";
    context.textAlign = "left";
    context.textBaseline = "top";

    context.fillText(title, margin, margin, maxWidth);

    context.fillStyle = "#928775";

    context.fillRect(margin, margin + 100, maxWidth, 3);

    for (const line of layout.lines) {
      if (
        line.y + line.lineHeight < scrollY ||
        line.y > scrollY + canvas.height
      ) {
        continue;
      }
      context.font = line.font;
      context.fillStyle = line.color;
      context.fillText(line.text, margin, line.y, maxWidth);
      if (line.underline) {
        const width = Math.min(context.measureText(line.text).width, maxWidth);
        context.fillRect(margin, line.y + line.fontSize * 1.05, width, 2);
      }
    }

    context.restore();

    texture.needsUpdate = true;
  }

  function scrollBy(amount) {
    const nextScroll = THREE.MathUtils.clamp(scrollY + amount, 0, maxScroll);

    if (nextScroll === scrollY) {
      return false;
    }

    scrollY = nextScroll;

    draw();

    return true;
  }

  draw();

  return {
    texture,
    scrollBy,
    maxScroll,
  };
}
