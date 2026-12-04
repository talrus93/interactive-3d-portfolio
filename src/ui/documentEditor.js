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
  };
}
