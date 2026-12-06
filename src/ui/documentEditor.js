import { getDocumentLink } from "../content/documentLinks.js";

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
  };
}
