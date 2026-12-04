import { sections, getSectionContent } from "./portfolioData.js";
import { textToDocumentBlocks } from "./documentBlocks.js";

export function createContentController(cabinetController, storage = null) {
  let activeSection = null;
  let previousDrawer = null;
  const listeners = new Set();

  const editedDocuments = new Map();

  let revision = 0;

  function getDocument(drawerNumber, sectionId) {
    const key = `${drawerNumber}:${sectionId}`;
    if (editedDocuments.has(key)) {
      return editedDocuments.get(key);
    }
    try {
      const saved = storage?.getItem(`portfolio-document:${key}`);
      if (saved) {
        const document = JSON.parse(saved);

        if (
          typeof document?.title === "string" &&
          Array.isArray(document.blocks)
        ) {
          editedDocuments.set(key, document);

          return document;
        }
      }
    } catch (error) {
      console.warn("Could not load document:", error);
    }

    return getSectionContent(drawerNumber, sectionId);
  }
  function getState() {
    const { phase, activeDrawer } = cabinetController.getState();
    const visible = phase === "open";

    return {
      visible,
      activeDrawer,
      activeSection,
      revision,
      content:
        visible && activeSection
          ? getDocument(activeDrawer, activeSection)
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

  function saveActiveDocument(text, title) {
    const state = getState();

    if (
      !state.visible ||
      !state.activeSection ||
      typeof text !== "string" ||
      typeof title !== "string"
    ) {
      return false;
    }

    const key = `${state.activeDrawer}:${state.activeSection}`;

    const document = {
      title: title.trim() || "Untitled document",
      blocks: textToDocumentBlocks(text),
    };

    try {
      storage?.setItem(`portfolio-document:${key}`, JSON.stringify(document));
    } catch (error) {
      console.error("Could not save document:", error);

      return false;
    }

    editedDocuments.set(key, document);

    revision++;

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
    saveActiveDocument,
    dispose,
  };
}
