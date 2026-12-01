const tabDefinitions = {
  1: {
    experience: "FLD_01",
    projects: "FLD_02",
    skills: "FLD_03",
  },
  2: {
    experience: "FLD_02_01",
    projects: "FLD_02_02",
    skills: "FLD_02_03",
  },
  3: {
    experience: "FLD_03_01",
    projects: "FLD_03_02",
    skills: "FLD_03_03",
  },
  4: {
    experience: "FLD_04_01",
    projects: "FLD_04_02",
    skills: "FLD_04_03",
  },
};

export function createTabRegistry(cabinet) {
  const tabs = new Map();

  for (const [drawerId, definitions] of Object.entries(tabDefinitions)) {
    const drawerNumber = Number(drawerId);
    const id = String(drawerNumber).padStart(2, "0");
    const folder = cabinet.getObjectByName(`FLD_Set_${id}_Root`);
    if (!folder) {
      console.warn("Folder root not found:", drawerNumber);
      continue;
    }
    for (const [sectionId, objectName] of Object.entries(definitions)) {
      const object = folder.getObjectByName(objectName);
      if (!object) {
        console.warn("Tab object not found:", objectName);
        continue;
      }
      tabs.set(object, {
        drawerNumber,
        sectionId,
      });
    }
  }
  function findTab(object) {
    let current = object;
    while (current && current !== cabinet) {
      if (tabs.has(current)) {
        return tabs.get(current);
      }
      current = current.parent;
    }
    return null;
  }

  function getAllTabs() {
    return Array.from(tabs.entries()).map(([object, metadata]) => ({
      object,
      ...metadata,
    }));
  }
  console.log("Registered physical tabs:", tabs.size);
  return {
    findTab,
    getAllTabs,
  };
}
