import { getDocumentLink } from "../content/documentLinks.js";
import { documentFontSizes } from "../content/documentBlocks.js";

export function createDocumentEditor(container) {
  const textarea = document.createElement("textarea");

  textarea.className = "document-editor";
  textarea.hidden = true;
  textarea.spellcheck = true;

  textarea.setAttribute("aria-label", "Document content");

  container.appendChild(textarea);

  function loadText(text) {
    textarea.value = text;
  }

  function getText() {
    return textarea.value;
  }

  function insertLink() {
    const start = textarea.selectionStart;

    const end = textarea.selectionEnd;

    const selected = textarea.value.slice(start, end);

    if (!selected.trim()) {
      window.alert("Select some text first.");

      return false;
    }

    if (/[\[\]\r\n]/.test(selected)) {
      window.alert("Select ordinary text on a single line.");

      return false;
    }

    const address = window.prompt("Enter the website address:", "https://");

    if (address === null) {
      return false;
    }

    const href = getDocumentLink(address);

    if (!href) {
      window.alert("Enter a valid HTTP or HTTPS address.");

      return false;
    }

    const safeHref = href.replace(/\)/g, "%29");

    const replacement = `[${selected}](${safeHref})`;

    textarea.setRangeText(replacement, start, end, "end");

    textarea.focus();

    return true;
  }

  function toggleBold() {
    const start = textarea.selectionStart;

    const end = textarea.selectionEnd;

    const selected = textarea.value.slice(start, end);

    if (!selected.trim()) {
      window.alert("Select some text first.");

      return false;
    }

    if (/[\r\n]/.test(selected)) {
      window.alert("Select text on a single line.");

      return false;
    }

    const alreadyBold =
      textarea.value.slice(start - 2, start) === "**" &&
      textarea.value.slice(end, end + 2) === "**";

    if (alreadyBold) {
      textarea.setRangeText(selected, start - 2, end + 2, "select");
    } else if (
      selected.startsWith("**") &&
      selected.endsWith("**") &&
      selected.length > 4
    ) {
      textarea.setRangeText(selected.slice(2, -2), start, end, "select");
    } else {
      if (selected.includes("**")) {
        return false;
      }

      textarea.setRangeText(`**${selected}**`, start, end, "select");
    }

    textarea.focus();

    return true;
  }

  function setParagraphFontSize(size) {
    if (size !== null && !documentFontSizes.includes(size)) {
      return false;
    }

    const value = textarea.value;

    const cursor = textarea.selectionStart;
    const start = cursor === 0 ? 0 : value.lastIndexOf("\n", cursor - 1) + 1;

    const nextBreak = value.indexOf("\n", cursor);

    const end = nextBreak === -1 ? value.length : nextBreak;
    let paragraph = value.slice(start, end);

    paragraph = paragraph.replace(/(^|\s)@size=\d+\s+/g, "$1");
    if (size !== null) {
      paragraph = `@size=${size} ${paragraph}`;
    }
    textarea.setRangeText(paragraph, start, end, "select");

    textarea.focus();

    return true;
  }

  function setEditing(enabled) {
    textarea.hidden = !enabled;

    if (enabled) {
      textarea.focus();
    }
  }

  return {
    loadText,
    getText,
    setEditing,
    insertLink,
    toggleBold,
    setParagraphFontSize,
  };
}
