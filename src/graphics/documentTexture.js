import * as THREE from "three";

function wrapText(context, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];

  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;

    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) {
    lines.push(line);
  }

  return lines;
}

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

  const description =
    content?.description ?? "This section has not been configured yet.";

  context.font = "400 38px Arial";

  const paragraphs = Array.isArray(content?.paragraphs)
    ? content.paragraphs
    : [description];

  const lines = [];

  paragraphs.forEach((paragraph, index) => {
    lines.push(...wrapText(context, paragraph, maxWidth));

    if (index < paragraphs.length - 1) {
      lines.push("");
    }
  });

  lines.push("");

  const lineHeight = 56;
  const bodyStart = margin + 150;

  const documentHeight = bodyStart + lines.length * lineHeight + margin;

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

    context.fillStyle = "#51483d";
    context.font = "400 38px Arial";

    for (let i = 0; i < lines.length; i++) {
      const y = bodyStart + i * lineHeight;

      if (y + lineHeight < scrollY || y > scrollY + canvas.height) {
        continue;
      }

      context.fillText(lines[i], margin, y, maxWidth);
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
