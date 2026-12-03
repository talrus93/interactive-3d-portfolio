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

export function layoutDocument(context, blocks, maxWidth, startY) {
  const lines = [];
  let y = startY;
  for (const block of blocks) {
    const style = blockStyles[block.type] ?? blockStyles.paragraph;
    const weight = block.bold ? 700 : style.fontWeight;
    const italic = block.italic ? "italic " : "";
    const font = `${italic}${weight} ${style.fontSize}px Arial`;
    context.font = font;
    const wrapped = wrapText(context, block.text, maxWidth);
    for (const text of wrapped) {
      lines.push({
        text,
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
