export function createFolderContent(container, contentController) {
  const panel = document.createElement("section");

  panel.className = "folder-content";
  const title = document.createElement("h2");
  const description = document.createElement("p");
  const readButton = document.createElement("button");

  readButton.type = "button";
  readButton.textContent = "Expand document";
  panel.append(title, description, readButton);

  container.appendChild(panel);

  function toggleReadingMode() {
    const expanded = panel.classList.toggle("expanded");

    readButton.textContent = expanded ? "Minimize document" : "Expand document";
  }

  readButton.addEventListener("click", toggleReadingMode);

  function update({ visible, content }) {
    panel.hidden = !visible;

    if (!visible) {
      panel.classList.remove("expanded");

      readButton.textContent = "Expand document";
    }

    title.textContent = content?.title ?? "Content coming soon";
    description.textContent =
      content?.description ?? "This section has not been configured yet.";
  }
  const unsubscribe = contentController.subscribe(update);
  function dispose() {
    unsubscribe();

    readButton.removeEventListener("click", toggleReadingMode);

    panel.remove();
  }
  return {
    dispose,
  };
}
