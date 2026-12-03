import { getDocumentBlocks } from "../content/documentBlocks.js";

export function createFolderContent(container, contentController) {
  const panel = document.createElement("section");

  panel.className = "folder-content";
  const title = document.createElement("h2");
  const body = document.createElement("div");

  body.className = "document-body";

  panel.append(title, body);
  container.appendChild(panel);

  function update({ visible, content }) {
    panel.hidden = !visible;
    panel.scrollTop = 0;

    title.textContent = content?.title ?? "Content coming soon";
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
  const unsubscribe = contentController.subscribe(update);
  function dispose() {
    unsubscribe();

    panel.remove();
  }
  return {
    dispose,
  };
}
