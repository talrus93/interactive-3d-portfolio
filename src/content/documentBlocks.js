const supportedTypes = new Set(["heading", "subheading", "paragraph"]);
export const documentFontSizes = [12, 14, 16, 18, 20, 24, 28, 32];

export function getDocumentBlocks(content) {
  if (Array.isArray(content?.blocks)) {
    return content.blocks
      .filter(
        (block) =>
          block &&
          supportedTypes.has(block.type) &&
          typeof block.text === "string",
      )
      .map((block) => ({
        type: block.type,
        text: block.text,
        bold: block.bold === true,
        italic: block.italic === true,
        underline: block.underline === true,
        fontSize: documentFontSizes.includes(block.fontSize)
          ? block.fontSize
          : null,
      }));
  }
  if (Array.isArray(content?.paragraphs)) {
    return content.paragraphs
      .filter((text) => typeof text === "string")
      .map((text) => ({
        type: "paragraph",
        text,
        bold: false,
        italic: false,
        underline: false,
      }));
  }
  return [
    {
      type: "paragraph",
      text: content?.description ?? "This section has not been configured yet.",
      bold: false,
      italic: false,
      underline: false,
    },
  ];
}

export function documentToText(content) {
  return getDocumentBlocks(content)
    .map((block) => {
      const properties = [];

      if (block.type !== "paragraph") {
        properties.push(`@${block.type}`);
      }

      if (block.fontSize) {
        properties.push(`@size=${block.fontSize}`);
      }

      if (block.italic) {
        properties.push("@italic");
      }

      if (block.underline) {
        properties.push("@underline");
      }

      const text = block.bold ? `**${block.text}**` : block.text;

      return [...properties, text].join(" ");
    })
    .join("\n\n");
}

export function textToDocumentBlocks(text) {
  const paragraphs = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return paragraphs.map((paragraph) => {
    const block = {
      type: "paragraph",
      text: paragraph,
      bold: false,
      italic: false,
      underline: false,
      fontSize: null,
    };

    const pattern = /^@(heading|subheading|italic|underline|size=\d+)\s+/;
    let match;

    while ((match = block.text.match(pattern))) {
      const property = match[1];

      block.text = block.text.slice(match[0].length);

      if (property === "heading" || property === "subheading") {
        block.type = property;
      } else if (property === "italic") {
        block.italic = true;
      } else if (property === "underline") {
        block.underline = true;
      } else if (property.startsWith("size=")) {
        const size = Number(property.slice(5));

        if (documentFontSizes.includes(size)) {
          block.fontSize = size;
        }
      }
    }

    return block;
  });
}
