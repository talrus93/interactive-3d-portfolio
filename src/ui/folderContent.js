import {
  getDocumentBlocks,
  documentToText,
  documentFontSizes,
} from "../content/documentBlocks.js";

import { createDocumentEditor } from "./documentEditor.js";

import { parseDocumentFormatting } from "../content/documentFormatting.js";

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

  const renameButton = document.createElement("button");

  renameButton.type = "button";
  renameButton.textContent = "Rename tab";

  const insertLinkButton = document.createElement("button");

  insertLinkButton.type = "button";

  insertLinkButton.textContent = "Insert link";

  const boldButton = document.createElement("button");

  boldButton.type = "button";
  boldButton.textContent = "B";
  boldButton.style.fontWeight = "bold";
  boldButton.title = "Bold (Ctrl+B)";
  boldButton.setAttribute("aria-label", "Bold");

  const fontSizeSelect = document.createElement("select");

  fontSizeSelect.setAttribute("aria-label", "Paragraph font size");

  const placeholder = document.createElement("option");

  placeholder.value = "";
  placeholder.textContent = "Font size";
  placeholder.disabled = true;
  placeholder.selected = true;

  fontSizeSelect.appendChild(placeholder);

  const defaultSize = document.createElement("option");

  defaultSize.value = "default";
  defaultSize.textContent = "Default";

  fontSizeSelect.appendChild(defaultSize);

  for (const size of documentFontSizes) {
    const option = document.createElement("option");

    option.value = String(size);
    option.textContent = `${size} px`;

    fontSizeSelect.appendChild(option);
  }

  const addTabButton = document.createElement("button");

  addTabButton.type = "button";
  addTabButton.textContent = "Add tab";

  const removeTabButton = document.createElement("button");

  removeTabButton.type = "button";
  removeTabButton.textContent = "Remove tab";

  const saveButton = document.createElement("button");

  saveButton.type = "button";
  saveButton.textContent = "Save";

  const cancelButton = document.createElement("button");

  cancelButton.type = "button";
  cancelButton.textContent = "Cancel";

  const resetButton = document.createElement("button");

  resetButton.type = "button";
  resetButton.textContent = "Restore original";

  const status = document.createElement("p");

  status.setAttribute("role", "status");

  body.className = "document-body";

  panel.append(
    title,
    titleInput,
    editButton,
    renameButton,
    addTabButton,
    removeTabButton,
    saveButton,
    insertLinkButton,
    boldButton,
    fontSizeSelect,
    cancelButton,
    resetButton,
    body,
    status,
  );
  container.appendChild(panel);

  const editor = createDocumentEditor(panel);

  let displayedKey = null;
  let editing = false;

  function setEditing(enabled) {
    editing = enabled;
    editor.setEditing(enabled);

    title.hidden = enabled;
    titleInput.hidden = !enabled;

    body.hidden = enabled;

    editButton.hidden = enabled || !import.meta.env.DEV;

    renameButton.hidden = enabled || !import.meta.env.DEV;

    addTabButton.hidden = enabled || !import.meta.env.DEV;

    removeTabButton.hidden = enabled || !import.meta.env.DEV;

    saveButton.hidden = !enabled;
    insertLinkButton.hidden = !enabled;
    boldButton.hidden = !enabled;
    fontSizeSelect.hidden = !enabled;
    fontSizeSelect.value = "";
    cancelButton.hidden = !enabled;
    resetButton.hidden = !enabled || !import.meta.env.DEV;
  }

  function update({ visible, activeDrawer, activeSection, revision, content }) {
    panel.hidden = !visible;

    if (!visible) {
      displayedKey = null;
      setEditing(false);
      return;
    }

    const tabCount = contentController.getTabs(activeDrawer).length;

    addTabButton.disabled = tabCount >= 6;

    removeTabButton.disabled = tabCount <= 1;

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
      const parts = parseDocumentFormatting(block.text);

      for (const part of parts) {
        const node = document.createElement(part.href ? "a" : "span");

        node.textContent = part.text;

        if (part.href) {
          node.href = part.href;
          node.target = "_blank";
          node.rel = "noopener noreferrer";
        }

        if (part.bold) {
          node.style.fontWeight = "700";
        }

        element.appendChild(node);
      }

      if (block.fontSize) {
        element.style.fontSize = `${block.fontSize}px`;
      }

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

  renameButton.addEventListener("click", () => {
    const state = contentController.getState();
    const currentName = contentController.getTabName(
      state.activeDrawer,
      state.activeSection,
    );
    const name = window.prompt(
      "Enter a new tab name (maximum 24 characters):",
      currentName,
    );
    if (name === null) {
      return;
    }
    const renamed = contentController.renameActiveTab(name);
    status.textContent = renamed
      ? "Tab renamed."
      : "Enter a valid name of up to 24 characters.";
  });

  addTabButton.addEventListener("click", () => {
    const name = window.prompt("Enter the name of the new tab:");

    if (name === null) {
      return;
    }

    const added = contentController.addTab(name);

    status.textContent = added ? "New tab created." : "Could not add tab.";
  });

  removeTabButton.addEventListener("click", () => {
    const state = contentController.getState();

    const name = contentController.getTabName(
      state.activeDrawer,
      state.activeSection,
    );

    const confirmed = window.confirm(
      `Remove the "${name}" tab from this folder?`,
    );

    if (!confirmed) {
      return;
    }

    const removed = contentController.removeActiveTab();

    status.textContent = removed ? "Tab removed." : "Could not remove tab.";
  });

  insertLinkButton.addEventListener("mousedown", (event) => {
    event.preventDefault();
  });

  insertLinkButton.addEventListener("click", () => {
    editor.insertLink();
  });

  boldButton.addEventListener("mousedown", (event) => {
    event.preventDefault();
  });

  boldButton.addEventListener("click", () => {
    editor.toggleBold();
  });

  fontSizeSelect.addEventListener("change", () => {
    const value = fontSizeSelect.value;

    if (!value) {
      return;
    }

    const size = value === "default" ? null : Number(value);

    editor.setParagraphFontSize(size);

    fontSizeSelect.value = "";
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
    setEditing(false);
  });

  cancelButton.addEventListener("click", () => {
    displayedKey = null;

    update(contentController.getState());
  });

  resetButton.addEventListener("click", () => {
    const confirmed = window.confirm(
      "Restore the original document? Saved edits to this document will be lost.",
    );

    if (!confirmed) {
      return;
    }

    const restored = contentController.resetActiveDocument();

    status.textContent = restored
      ? "Original document restored."
      : "Could not restore document.";
  });

  function onKeyDown(event) {
    if (!editing || !(event.ctrlKey || event.metaKey)) {
      return;
    }

    const key = event.key.toLowerCase();

    if (key === "s") {
      event.preventDefault();

      saveButton.click();
    }

    if (key === "b" && event.target.classList?.contains("document-editor")) {
      event.preventDefault();

      boldButton.click();
    }
  }
  window.addEventListener("keydown", onKeyDown);
  setEditing(false);
  const unsubscribe = contentController.subscribe(update);

  function dispose() {
    unsubscribe();
    window.removeEventListener("keydown", onKeyDown);

    panel.remove();
  }
  return {
    dispose,
  };
}
