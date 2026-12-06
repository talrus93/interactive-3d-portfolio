export function getDocumentLink(text) {
  if (typeof text !== "string") {
    return null;
  }

  const value = text.trim();

  if (!/^https?:\/\/\S+$/i.test(value)) {
    return null;
  }

  try {
    const url = new URL(value);

    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

export function parseDocumentLinks(text) {
  const standaloneLink = getDocumentLink(text);

  if (standaloneLink) {
    return [
      {
        text: text.trim(),
        href: standaloneLink,
      },
    ];
  }

  const parts = [];

  const pattern = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;

  let lastIndex = 0;
  for (const match of text.matchAll(pattern)) {
    const href = getDocumentLink(match[2]);

    if (!href) {
      continue;
    }
    if (match.index > lastIndex) {
      parts.push({
        text: text.slice(lastIndex, match.index),
        href: null,
      });
    }
    parts.push({
      text: match[1],
      href,
    });

    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parts.push({
      text: text.slice(lastIndex),
      href: null,
    });
  }

  return parts;
}
