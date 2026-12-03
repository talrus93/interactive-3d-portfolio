const supportedTypes = new Set(["heading", "subheading", "paragraph"]);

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
