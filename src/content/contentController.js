import { sections, getSectionContent } from "./portfolioData.js";
import {
  textToDocumentBlocks,
  documentToText,
  getDocumentBlocks,
} from "./documentBlocks.js";

export function createContentController(cabinetController, storage = null) {
  let activeSection = null;
  let previousDrawer = null;
  const listeners = new Set();

  const editedDocuments = new Map();

  const renamedTabs = new Map();
  const drawerTabs = new Map();

  let revision = 0;

  function getTabs(drawerNumber) {
    if (drawerTabs.has(drawerNumber)) {
      return drawerTabs.get(drawerNumber);
    }

    try {
      const saved = storage?.getItem(`portfolio-tabs:${drawerNumber}`);

      if (saved) {
        const tabs = JSON.parse(saved);
        if (
          Array.isArray(tabs) &&
          tabs.length >= 1 &&
          tabs.length <= 6 &&
          tabs.every(
            (tab) =>
              typeof tab?.id === "string" && typeof tab?.label === "string",
          ) &&
          new Set(tabs.map((tab) => tab.id)).size === tabs.length
        ) {
          drawerTabs.set(drawerNumber, tabs);

          return tabs;
        }
      }
    } catch (error) {
      console.warn("Could not load tabs:", error);
    }
    const defaults = sections.map((section) => ({
      ...section,
    }));

    drawerTabs.set(drawerNumber, defaults);

    return defaults;
  }

  function getTabName(drawerNumber, sectionId) {
    const section = getTabs(drawerNumber).find((item) => item.id === sectionId);
    if (!section) {
      return null;
    }
    const key = `${drawerNumber}:${sectionId}`;
    if (renamedTabs.has(key)) {
      return renamedTabs.get(key);
    }
    try {
      const saved = storage?.getItem(`portfolio-tab:${key}`);

      if (saved?.trim()) {
        renamedTabs.set(key, saved);

        return saved;
      }
    } catch (error) {
      console.warn("Could not load tab name:", error);
    }
    return section.label;
  }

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

    const original = getSectionContent(drawerNumber, sectionId);

    if (original) {
      return original;
    }
    const tab = getTabs(drawerNumber).find((item) => item.id === sectionId);

    return tab
      ? {
          title: tab.label,
          blocks: [],
        }
      : null;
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
    const { phase, activeDrawer } = cabinetController.getState();

    if (phase !== "open") {
      return false;
    }
    const valid = getTabs(activeDrawer).some(
      (section) => section.id === sectionId,
    );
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

    const originalTitle = state.content?.title ?? "Content coming soon";

    const originalText = documentToText(state.content);

    if (title.trim() === originalTitle && text === originalText) {
      return true;
    }

    const key = `${state.activeDrawer}:${state.activeSection}`;

    const document = {
      title: title.trim() || "Untitled document",

      blocks:
        text === originalText
          ? getDocumentBlocks(state.content)
          : textToDocumentBlocks(text),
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

  function resetActiveDocument() {
    const state = getState();

    if (!state.visible || !state.activeSection) {
      return false;
    }
    const key = `${state.activeDrawer}:${state.activeSection}`;

    try {
      storage?.removeItem(`portfolio-document:${key}`);
    } catch (error) {
      console.error("Could not reset document:", error);

      return false;
    }

    editedDocuments.delete(key);

    revision++;

    notify();

    return true;
  }

  function renameActiveTab(name) {
    const state = getState();
    if (!state.visible || !state.activeSection || typeof name !== "string") {
      return false;
    }
    const newName = name.trim();
    if (!newName || newName.length > 24) {
      return false;
    }
    const key = `${state.activeDrawer}:${state.activeSection}`;
    try {
      storage?.setItem(`portfolio-tab:${key}`, newName);
    } catch (error) {
      console.error("Could not save tab name:", error);

      return false;
    }
    renamedTabs.set(key, newName);

    notify();

    return true;
  }

  function saveTabs(drawerNumber, tabs) {
    try {
      storage?.setItem(`portfolio-tabs:${drawerNumber}`, JSON.stringify(tabs));
    } catch (error) {
      console.error("Could not save tabs:", error);

      return false;
    }

    drawerTabs.set(drawerNumber, tabs);

    return true;
  }

  function addTab(name) {
    const state = getState();

    if (!state.visible || typeof name !== "string") {
      return false;
    }
    const label = name.trim();

    const tabs = getTabs(state.activeDrawer);

    if (!label || label.length > 24 || tabs.length >= 6) {
      return false;
    }
    const newTab = {
      id: `custom-${crypto.randomUUID()}`,
      label,
    };

    const updatedTabs = [...tabs, newTab];

    if (!saveTabs(state.activeDrawer, updatedTabs)) {
      return false;
    }

    activeSection = newTab.id;

    notify();

    return true;
  }

  function removeActiveTab() {
    const state = getState();

    if (!state.visible || !state.activeSection) {
      return false;
    }

    const tabs = getTabs(state.activeDrawer);
    if (tabs.length <= 1) {
      return false;
    }
    const index = tabs.findIndex((tab) => tab.id === state.activeSection);

    if (index === -1) {
      return false;
    }
    const updatedTabs = tabs.filter((tab) => tab.id !== state.activeSection);
    if (!saveTabs(state.activeDrawer, updatedTabs)) {
      return false;
    }

    const nextIndex = Math.min(index, updatedTabs.length - 1);

    activeSection = updatedTabs[nextIndex].id;

    notify();

    return true;
  }

  function exportDocuments() {
    const documents = {};
    for (let drawer = 1; drawer <= 4; drawer++) {
      documents[drawer] = {};
      for (const section of getTabs(drawer)) {
        documents[drawer][section.id] = getDocument(drawer, section.id);
      }
    }
    return {
      version: 1,
      documents,
    };
  }

  const unsubscribeCabinet = cabinetController.subscribe(
    ({ phase, activeDrawer }) => {
      if (phase === "open") {
        if (previousDrawer !== activeDrawer) {
          activeSection = getTabs(activeDrawer)[0].id;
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
    getTabs,
    getTabName,
    renameActiveTab,
    addTab,
    removeActiveTab,
    saveActiveDocument,
    resetActiveDocument,
    exportDocuments,
    dispose,
  };
}
