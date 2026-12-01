export function createCabinetController(sequences) {
  let phase = "closed";
  let activeDrawer = null;
  const listeners = new Set();

  function getState() {
    return {
      phase,
      activeDrawer,
    };
  }

  function subscribe(listener) {
    listeners.add(listener);

    listener(getState());

    return () => {
      listeners.delete(listener);
    };
  }

  function setState(nextPhase, nextDrawer = activeDrawer) {
    phase = nextPhase;
    activeDrawer = nextDrawer;
    for (const listener of listeners) {
      try {
        listener(getState());
      } catch (error) {
        console.error("State listener failed:", error);
      }
    }
  }

  function isBusy() {
    return phase === "opening" || phase === "closing" || phase === "switching";
  }

  async function runOperation(nextPhase, operation) {
    setState(nextPhase);

    try {
      await operation();
      return true;
    } catch (error) {
      setState("error");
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

        setState(phase, null);
      }
      setState(phase, drawerNumber);

      const opened = await sequences.openFolderSequence(drawerNumber);

      if (!opened) {
        throw new Error("Could not open the selected drawer");
      }
      setState("open");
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
      setState("closed", null);
    });
  }

  return {
    getState,
    subscribe,
    selectDrawer,
    closeActiveDrawer,
  };
}
