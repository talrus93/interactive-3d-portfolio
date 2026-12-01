import test from "node:test";

import assert from "node:assert/strict";

import { createCabinetController } from "../src/cabinet/cabinetController.js";

function createTestController() {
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

  return {
    controller: createCabinetController(sequences),
    calls,
  };
}

test("Cabinet starts closed", () => {
  const { controller } = createTestController();

  assert.deepEqual(controller.getState(), {
    phase: "closed",
    activeDrawer: null,
  });
});

test("Opening a drawer updates cabinet state", async () => {
  const { controller, calls } = createTestController();

  assert.equal(await controller.selectDrawer(2), true);

  assert.deepEqual(controller.getState(), {
    phase: "open",
    activeDrawer: 2,
  });

  assert.deepEqual(calls, ["open:2"]);
});

test("Switching closes the previous drawer first", async () => {
  const { controller, calls } = createTestController();

  await controller.selectDrawer(1);
  await controller.selectDrawer(3);

  assert.deepEqual(calls, ["open:1", "close:1", "open:3"]);

  assert.equal(controller.getState().activeDrawer, 3);
});

test("Invalid drawer numbers are rejected", async () => {
  const { controller, calls } = createTestController();

  assert.equal(await controller.selectDrawer(99), false);

  assert.deepEqual(calls, []);
});

test("Subscribers receive cabinet state changes", async () => {
  const { controller } = createTestController();
  const phases = [];

  const unsubscribe = controller.subscribe((state) => {
    phases.push(state.phase);
  });

  await controller.selectDrawer(1);
  await controller.closeActiveDrawer();

  unsubscribe();

  assert.deepEqual(phases, [
    "closed",
    "opening",
    "opening",
    "open",
    "closing",
    "closed",
  ]);
});
