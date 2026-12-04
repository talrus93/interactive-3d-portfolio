import {
  getDocumentBlocks,
  documentToText,
} from "../content/documentBlocks.js";

import { createDocumentEditor } from "./documentEditor.js";

export function createFolderContent(container, contentController) {
  const panel = document.createElement("section");

  panel.className = "folder-content";
  const title = document.createElement("h2");
  const body = document.createElement("div");

  const titleInput = document.createElement("input");

  titleInput.type = "text";
  titleInput.hidden = true;
  titleInput.setAttribute("aria-label", "Document title");

  const editButton = document.createElement("button");

  editButton.type = "button";
  editButton.textContent = "Edit document";

  const saveButton = document.createElement("button");

  saveButton.type = "button";
  saveButton.textContent = "Save";

  const cancelButton = document.createElement("button");

  cancelButton.type = "button";
  cancelButton.textContent = "Cancel";

  const status = document.createElement("p");

  status.setAttribute("role", "status");

  body.className = "document-body";

  panel.append(
    title,
    titleInput,
    editButton,
    saveButton,
    cancelButton,
    body,
    status,
  );
  container.appendChild(panel);

  const editor = createDocumentEditor(panel);

  let displayedKey = null;

  function setEditing(enabled) {
    editor.setEditing(enabled);

    title.hidden = enabled;
    titleInput.hidden = !enabled;

    body.hidden = enabled;

    editButton.hidden = enabled || !import.meta.env.DEV;

    saveButton.hidden = !enabled;
    cancelButton.hidden = !enabled;
  }

  function update({ visible, activeDrawer, activeSection, revision, content }) {
    panel.hidden = !visible;

    if (!visible) {
      displayedKey = null;
      setEditing(false);
      return;
    }

    const key = `${activeDrawer}:${activeSection}:${revision}`;

    if (displayedKey === key) {
      return;
    }

    displayedKey = key;

    setEditing(false);

    panel.scrollTop = 0;

    status.textContent = "";

    title.textContent = content?.title ?? "Content coming soon";

    titleInput.value = title.textContent;

    editor.loadText(documentToText(content));
    body.replaceChildren();

    const blocks = getDocumentBlocks(content);
    for (const block of blocks) {
      const tag =
        block.type === "heading"
          ? "h3"
          : block.type === "subheading"
            ? "h4"
            : "p";
      const element = document.createElement(tag);

      element.textContent = block.text;
      if (block.bold) {
        element.style.fontWeight = "700";
      }

      if (block.italic) {
        element.style.fontStyle = "italic";
      }

      if (block.underline) {
        element.style.textDecoration = "underline";
      }
      body.appendChild(element);
    }
  }

  editButton.addEventListener("click", () => {
    setEditing(true);

    status.textContent = "Save before switching tabs or closing the folder.";
  });

  saveButton.addEventListener("click", () => {
    const saved = contentController.saveActiveDocument(
      editor.getText(),
      titleInput.value,
    );

    if (!saved) {
      status.textContent = "Could not save document.";
      return;
    }

    status.textContent = "Document saved.";
  });

  cancelButton.addEventListener("click", () => {
    displayedKey = null;

    update(contentController.getState());
  });

  setEditing(false);
  const unsubscribe = contentController.subscribe(update);
  function dispose() {
    unsubscribe();

    panel.remove();
  }
  return {
    dispose,
  };
}
