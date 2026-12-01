export function createCabinetControls(container, controller) {
  const panel = document.createElement("div");

  panel.className = "cabinet-controls";
  const status = document.createElement("p");

  status.className = "cabinet-status";
  status.setAttribute("role", "status");
  const closeButton = document.createElement("button");

  closeButton.type = "button";

  closeButton.textContent = "Close folder";
  panel.append(status, closeButton);
  container.appendChild(panel);
  function onClose() {
    controller.closeActiveDrawer();
  }
  closeButton.addEventListener("click", onClose);

  function update({ phase, activeDrawer }) {
    const messages = {
      closed: "Select a drawer to explore",
      opening:
        activeDrawer === null
          ? "Opening drawer..."
          : `Opening drawer ${activeDrawer}...`,
      open: `Exploring drawer ${activeDrawer}`,
      closing: "Closing folder...",
      switching: "Switching drawers...",
      error: "Something went wrong. Reload the page.",
    };
    status.textContent = messages[phase];
    closeButton.disabled = phase !== "open";
  }
  const unsubscribe = controller.subscribe(update);

  function dispose() {
    unsubscribe();

    closeButton.removeEventListener("click", onClose);

    panel.remove();
  }

  return {
    dispose,
  };
}
