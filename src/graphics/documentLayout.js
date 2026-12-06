import { parseDocumentLinks } from "../content/documentLinks.js";
const blockStyles = {
  heading: {
    fontSize: 52,
    fontWeight: 700,
    lineHeight: 72,
    gapAfter: 20,
    color: "#302820",
  },
  subheading: {
    fontSize: 44,
    fontWeight: 600,
    lineHeight: 62,
    gapAfter: 16,
    color: "#302820",
  },
  paragraph: {
    fontSize: 38,
    fontWeight: 400,
    lineHeight: 56,
    gapAfter: 28,
    color: "#51483d",
  },
};

function wrapText(context, text, maxWidth) {
  const parts = parseDocumentLinks(text);

  const lines = [];

  let runs = [];
  let x = 0;
  let needsSpace = false;

  for (const part of parts) {
    const tokens = part.text.match(/\s+|\S+/g) ?? [];

    for (const token of tokens) {
      if (/^\s+$/.test(token)) {
        needsSpace = true;
        continue;
      }

      let gap = needsSpace && runs.length ? context.measureText(" ").width : 0;

      const width = Math.min(context.measureText(token).width, maxWidth);

      if (runs.length && x + gap + width > maxWidth) {
        lines.push(runs);

        runs = [];
        x = 0;
        gap = 0;
      }

      x += gap;

      runs.push({
        text: token,
        href: part.href,
        x,
        width,
      });

      x += width;
      needsSpace = false;
    }
  }

  if (runs.length) {
    lines.push(runs);
  }

  return lines;
}

export function layoutDocument(context, blocks, maxWidth, startY) {
  const lines = [];
  let y = startY;
  for (const block of blocks) {
    const style = blockStyles[block.type] ?? blockStyles.paragraph;
    const href = getDocumentLink(block.text);
    const weight = block.bold ? 700 : style.fontWeight;
    const italic = block.italic ? "italic " : "";
    const font = `${italic}${weight} ${style.fontSize}px Arial`;
    context.font = font;

    const wrapped = wrapText(context, block.text, maxWidth);
    for (const runs of wrapped) {
      lines.push({
        runs,
        y,
        font,
        color: style.color,
        lineHeight: style.lineHeight,
        fontSize: style.fontSize,
        underline: block.underline,
      });

      y += style.lineHeight;
    }
    y += style.gapAfter;
  }
  return {
    lines,
    endY: y,
  };
}
