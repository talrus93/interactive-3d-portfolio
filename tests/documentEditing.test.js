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
