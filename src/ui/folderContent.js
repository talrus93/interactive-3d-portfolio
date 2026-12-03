export function createFolderContent(container, contentController) {
  const panel = document.createElement("section");

  panel.className = "folder-content";
  const title = document.createElement("h2");
  const description = document.createElement("p");
  panel.append(title, description);
  container.appendChild(panel);

  function update({ visible, content }) {
    panel.hidden = !visible;
    panel.scrollTop = 0;

    title.textContent = content?.title ?? "Content coming soon";
    description.textContent = Array.isArray(content?.paragraphs)
      ? content.paragraphs.join("\n\n")
      : (content?.description ?? "This section has not been configured yet.");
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
