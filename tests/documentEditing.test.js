import test from "node:test";

import assert from "node:assert/strict";

import { createContentController } from "../src/content/contentController.js";

function createMockCabinet() {
  const state = {
    phase: "open",
    activeDrawer: 1,
  };

  return {
    getState() {
      return state;
    },

    subscribe(listener) {
      listener(state);

      return () => {};
    },
  };
}

function createMockStorage() {
  const data = new Map();

  return {
    getItem(key) {
      return data.get(key) ?? null;
    },

    setItem(key, value) {
      data.set(key, value);
    },

    removeItem(key) {
      data.delete(key);
    },
  };
}

test("Edited document is saved and retrieved", () => {
  const storage = createMockStorage();

  const controller = createContentController(createMockCabinet(), storage);

  const saved = controller.saveActiveDocument(
    "Updated professional experience.",
    "My CV",
  );

  assert.equal(saved, true);

  const state = controller.getState();

  assert.equal(state.content.title, "My CV");

  assert.equal(
    state.content.blocks[0].text,
    "Updated professional experience.",
  );

  controller.dispose();
});

test("Saved document survives controller recreation", () => {
  const storage = createMockStorage();

  const first = createContentController(createMockCabinet(), storage);

  first.saveActiveDocument("Persistent content.", "Saved title");

  first.dispose();

  const second = createContentController(createMockCabinet(), storage);

  assert.equal(second.getState().content.title, "Saved title");

  second.dispose();
});

test("Reset restores original document", () => {
  const controller = createContentController(
    createMockCabinet(),
    createMockStorage(),
  );

  const original = controller.getState().content;

  controller.saveActiveDocument("Modified text.", "Modified title");

  assert.equal(controller.resetActiveDocument(), true);

  assert.deepEqual(controller.getState().content, original);

  controller.dispose();
});

test("Export includes all twelve documents", () => {
  const controller = createContentController(
    createMockCabinet(),
    createMockStorage(),
  );

  const result = controller.exportDocuments();

  assert.equal(result.version, 1);

  assert.equal(Object.keys(result.documents).length, 4);

  for (const drawer of Object.values(result.documents)) {
    assert.equal(Object.keys(drawer).length, 3);
  }

  controller.dispose();
});

test("Renaming affects only the selected tab", () => {
  const controller = createContentController(
    createMockCabinet(),
    createMockStorage(),
  );

  const renamed = controller.renameActiveTab("Career");

  assert.equal(renamed, true);

  assert.equal(controller.getTabName(1, "experience"), "Career");

  assert.equal(controller.getTabName(2, "experience"), "Employment");

  assert.equal(controller.getTabName(1, "projects"), "Projects");

  controller.dispose();
});

test("Renamed tab survives controller recreation", () => {
  const storage = createMockStorage();

  const first = createContentController(createMockCabinet(), storage);

  first.renameActiveTab("Career");

  first.dispose();

  const second = createContentController(createMockCabinet(), storage);

  assert.equal(second.getTabName(1, "experience"), "Career");

  second.dispose();
});

test("Renaming a tab preserves its document", () => {
  const controller = createContentController(
    createMockCabinet(),
    createMockStorage(),
  );

  const original = controller.getState().content;

  const originalRevision = controller.getState().revision;

  controller.renameActiveTab("Education");

  assert.deepEqual(controller.getState().content, original);

  assert.equal(controller.getState().revision, originalRevision);

  controller.dispose();
});

test("Invalid tab names are rejected", () => {
  const controller = createContentController(
    createMockCabinet(),
    createMockStorage(),
  );

  assert.equal(controller.renameActiveTab("   "), false);

  assert.equal(controller.renameActiveTab("A".repeat(25)), false);

  assert.equal(controller.getTabName(1, "experience"), "Employment");

  controller.dispose();
});

test("A new tab has an independent document", () => {
  const controller = createContentController(
    createMockCabinet(),
    createMockStorage(),
  );

  assert.equal(controller.addTab("Education"), true);

  assert.equal(controller.getTabs(1).length, 4);

  assert.equal(controller.getTabs(2).length, 3);

  assert.equal(controller.getState().content.title, "Education");

  controller.saveActiveDocument(
    "My university education.",
    "Education history",
  );

  assert.equal(controller.getState().content.title, "Education history");

  controller.dispose();
});

test("Removing a tab selects a remaining tab", () => {
  const controller = createContentController(
    createMockCabinet(),
    createMockStorage(),
  );

  const removedId = controller.getState().activeSection;

  assert.equal(controller.removeActiveTab(), true);

  assert.equal(controller.getTabs(1).length, 2);

  assert.equal(controller.selectSection(removedId), false);

  assert.notEqual(controller.getState().activeSection, removedId);

  controller.dispose();
});

test("Custom tab configuration survives recreation", () => {
  const storage = createMockStorage();

  const first = createContentController(createMockCabinet(), storage);

  first.addTab("Education");

  first.dispose();

  const second = createContentController(createMockCabinet(), storage);

  assert.equal(second.getTabs(1).length, 4);

  assert.equal(second.getTabs(1)[3].label, "Education");

  second.dispose();
});
