import { parseDocumentLinks } from "./documentLinks.js";

export function parseDocumentFormatting(text) {
  const parts = [];

  const chunks = text.split(/(\*\*[^*\r\n]+\*\*)/g);

  for (const chunk of chunks) {
    if (!chunk) {
      continue;
    }

    const bold =
      chunk.startsWith("**") && chunk.endsWith("**") && chunk.length > 4;

    const value = bold ? chunk.slice(2, -2) : chunk;

    for (const part of parseDocumentLinks(value)) {
      parts.push({
        ...part,
        bold,
      });
    }
  }

  return parts;
}
