import test from "node:test";
import assert from "node:assert/strict";

import { createCabinetController } from "../src/cabinet/cabinetController.js";

import { createContentController } from "../src/content/contentController.js";

function createTestEnvironment() {
  const calls = [];
  const sequences = {
    async openFolderSequence(number) {
      calls.push(`open:${number}`);
      return true;
    },

    async closeFolderSequence(number) {
      calls.push(`close:${number}`);
      return true;
    },
  };
  const cabinet = createCabinetController(sequences);
  const content = createContentController(cabinet);
  return {
    cabinet,
    content,
    calls,
  };
}
test("Content starts hidden", () => {
  const { content } = createTestEnvironment();

  assert.equal(content.getState().visible, false);
  assert.equal(content.getState().activeSection, null);
});

test("Opening selects the default section", async () => {
  const { cabinet, content } = createTestEnvironment();

  await cabinet.selectDrawer(1);

  const state = content.getState();

  assert.equal(state.visible, true);
  assert.equal(state.activeDrawer, 1);
  assert.equal(state.activeSection, "experience");
});

test("Changing section does not play animations", async () => {
  const { cabinet, content, calls } = createTestEnvironment();

  await cabinet.selectDrawer(1);

  assert.equal(content.selectSection("projects"), true);

  assert.equal(content.getState().activeSection, "projects");

  assert.deepEqual(calls, ["open:1"]);
});

test("Switching drawers resets the section", async () => {
  const { cabinet, content } = createTestEnvironment();

  await cabinet.selectDrawer(1);

  content.selectSection("skills");

  await cabinet.selectDrawer(2);

  const state = content.getState();

  assert.equal(state.activeDrawer, 2);
  assert.equal(state.activeSection, "experience");
  assert.equal(state.content.title, "Drawer 2 — Experience");
});

test("Closing hides and resets content", async () => {
  const { cabinet, content } = createTestEnvironment();

  await cabinet.selectDrawer(1);
  await cabinet.closeActiveDrawer();

  const state = content.getState();

  assert.equal(state.visible, false);
  assert.equal(state.activeSection, null);
  assert.equal(state.content, null);
});

test("Invalid sections are rejected", async () => {
  const { cabinet, content } = createTestEnvironment();

  await cabinet.selectDrawer(1);

  assert.equal(content.selectSection("unknown"), false);

  assert.equal(content.getState().activeSection, "experience");
});
