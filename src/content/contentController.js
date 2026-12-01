import { sections, getSectionContent } from "./portfolioData.js";
export function createContentController(cabinetController) {
  let activeSection = null;
  let previousDrawer = null;
  const listeners = new Set();

  function getState() {
    const { phase, activeDrawer } = cabinetController.getState();
    const visible = phase === "open";

    return {
      visible,
      activeDrawer,
      activeSection,
      content:
        visible && activeSection
          ? getSectionContent(activeDrawer, activeSection)
          : null,
    };
  }

  function notify() {
    for (const listener of listeners) {
      try {
        listener(getState());
      } catch (error) {
        console.error("Content listener failed:", error);
      }
    }
  }

  function subscribe(listener) {
    listeners.add(listener);
    listener(getState());

    return () => {
      listeners.delete(listener);
    };
  }

  function selectSection(sectionId) {
    const { phase } = cabinetController.getState();

    if (phase !== "open") {
      return false;
    }
    const valid = sections.some((section) => section.id === sectionId);
    if (!valid) {
      return false;
    }

    activeSection = sectionId;

    notify();

    return true;
  }

  const unsubscribeCabinet = cabinetController.subscribe(
    ({ phase, activeDrawer }) => {
      if (phase === "open") {
        if (previousDrawer !== activeDrawer) {
          activeSection = sections[0].id;
          previousDrawer = activeDrawer;
        }
      } else {
        activeSection = null;
        previousDrawer = null;
      }
      notify();
    },
  );

  function dispose() {
    unsubscribeCabinet();
    listeners.clear();
  }

  return {
    getState,
    subscribe,
    selectSection,
    dispose,
  };
}
