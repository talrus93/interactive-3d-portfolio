import {
  calculateTabSlots,
  createDividerBody,
  createDynamicTab,
} from "./dynamicTabGeometry.js";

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
  const originalTabs = new Map();

  const layouts = new Map();

  const generatedTabs = new Map();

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

      if (!originalTabs.has(drawerNumber)) {
        originalTabs.set(drawerNumber, []);
      }
      originalTabs.get(drawerNumber).push({
        object,
        sectionId,
        geometry: object.geometry,
      });
    }
  }

  function syncDrawer(drawerNumber, sections) {
    const key = JSON.stringify(sections.map((section) => section.id));

    if (layouts.get(drawerNumber) === key) {
      return;
    }
    const originals = originalTabs.get(drawerNumber);

    if (!originals?.length) {
      return;
    }
    for (const mesh of generatedTabs.get(drawerNumber) ?? []) {
      tabs.delete(mesh);

      mesh.removeFromParent();

      mesh.geometry.dispose();
    }

    generatedTabs.set(drawerNumber, []);
    for (const original of originals) {
      tabs.delete(original.object);

      if (original.object.geometry !== original.geometry) {
        original.object.geometry.dispose();

        original.object.geometry = original.geometry;
      }
    }
    const isOriginal =
      sections.length === originals.length &&
      sections.every(
        (section, index) => section.id === originals[index].sectionId,
      );

    if (isOriginal) {
      for (const original of originals) {
        tabs.set(original.object, {
          drawerNumber,
          sectionId: original.sectionId,
        });
      }

      layouts.set(drawerNumber, key);

      return;
    }
    for (const original of originals) {
      original.object.geometry = createDividerBody(original.geometry);
    }
    const anchor = originals[0];

    anchor.geometry.computeBoundingBox();

    const bounds = anchor.geometry.boundingBox;
    const slots = calculateTabSlots(
      bounds.min.x,
      bounds.max.x,
      sections.length,
    );
    sections.forEach((section, index) => {
      const result = createDynamicTab(
        anchor.object,
        anchor.geometry,
        slots[index],
      );
      result.object.name = `DynamicTab_${drawerNumber}_${section.id}`;
      tabs.set(result.object, {
        drawerNumber,
        sectionId: section.id,
        surface: result.surface,
      });
      generatedTabs.get(drawerNumber).push(result.object);
    });
    layouts.set(drawerNumber, key);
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
    syncDrawer,
  };
}
