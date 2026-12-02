export function createPaperRegistry(cabinet) {
  const papers = new Map();
  for (let drawer = 1; drawer <= 4; drawer++) {
    const id = String(drawer).padStart(2, "0");
    const paper = cabinet.getObjectByName(`FLD_Set_${id}_Paper`);
    if (!paper?.isMesh) {
      console.warn("Paper mesh not found:", drawer);
      continue;
    }
    papers.set(drawer, paper);
  }
  function getPaper(drawerNumber) {
    return papers.get(drawerNumber) ?? null;
  }
  function getAllPapers() {
    return Array.from(papers.entries()).map(([drawerNumber, object]) => ({
      drawerNumber,
      object,
    }));
  }
  console.log("Registered physical papers:", papers.size);

  return {
    getPaper,
    getAllPapers,
  };
}
