export function createCabinetController(sequences) {
  let phase = "closed";
  let activeDrawer = null;

  function getState() {
    return {
      phase,
      activeDrawer,
    };
  }

  function isBusy() {
    return phase === "opening" || phase === "closing" || phase === "switching";
  }

  async function runOperation(nextPhase, operation) {
    phase = nextPhase;

    try {
      await operation();
      return true;
    } catch (error) {
      phase = "error";
      console.error("Cabinet operation failed:", error);
      return false;
    }
  }

  async function selectDrawer(drawerNumber) {
    if (
      !Number.isInteger(drawerNumber) ||
      drawerNumber < 1 ||
      drawerNumber > 4
    ) {
      return false;
    }
    if (isBusy() || phase === "error") {
      return false;
    }
    if (phase === "open" && activeDrawer === drawerNumber) {
      return true;
    }

    const nextPhase = activeDrawer === null ? "opening" : "switching";
    return runOperation(nextPhase, async () => {
      if (activeDrawer !== null) {
        const closed = await sequences.closeFolderSequence(activeDrawer);

        if (!closed) {
          throw new Error("Could not close the active drawer");
        }

        activeDrawer = null;
      }
      activeDrawer = drawerNumber;

      const opened = await sequences.openFolderSequence(drawerNumber);

      if (!opened) {
        throw new Error("Could not open the selected drawer");
      }
      phase = "open";
    });
  }

  async function closeActiveDrawer() {
    if (isBusy() || phase === "error") {
      return false;
    }
    if (activeDrawer === null) {
      return true;
    }
    return runOperation("closing", async () => {
      const closed = await sequences.closeFolderSequence(activeDrawer);

      if (!closed) {
        throw new Error("Could not close the active drawer");
      }
      activeDrawer = null;
      phase = "closed";
    });
  }

  return {
    getState,
    selectDrawer,
    closeActiveDrawer,
  };
}
