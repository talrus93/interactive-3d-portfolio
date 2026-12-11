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
  const linkRegions = [];

  for (const line of layout.lines) {
    for (const run of line.runs) {
      if (!run.href) {
        continue;
      }

      linkRegions.push({
        x: margin + run.x,
        y: line.y,
        width: run.width,
        height: line.lineHeight,
        href: run.href,
      });
    }
  }

  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;

  function draw() {
    context.fillStyle = "#f5f2e9";

    context.fillRect(0, 0, canvas.width, canvas.height);

    context.save();
    context.translate(0, -scrollY);

    context.fillStyle = "#202020";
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

      for (const run of line.runs) {
        context.font = run.font;
        context.fillStyle = run.href ? "#28649d" : line.color;

        context.fillText(run.text, margin + run.x, line.y, run.width);

        if (run.href || line.underline) {
          context.fillRect(
            margin + run.x,
            line.y + line.fontSize * 1.05,
            run.width,
            2,
          );
        }
      }
    }

    context.restore();

    texture.needsUpdate = true;
  }

  function getLinkAtUV(uv) {
    const x = uv.x * canvas.width;

    const y = (1 - uv.y) * canvas.height + scrollY;
    const region = linkRegions.find(
      (link) =>
        x >= link.x &&
        x <= link.x + link.width &&
        y >= link.y &&
        y <= link.y + link.height,
    );
    return region?.href ?? null;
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
    getLinkAtUV,
  };
}
