export function createFolderSequences(playAnimation) {
  async function openFolderSequence() {
    if (!(await playAnimation("DRW_01_Open", 1))) {
      return;
    }
    if (!(await playAnimation("FLD_01_Present", 1))) {
      return;
    }
    await playAnimation("FLD_01_Cover", 1);
  }

  async function closeFolderSequence() {
    if (!(await playAnimation("FLD_01_Cover", -1))) {
      return;
    }
    if (!(await playAnimation("FLD_01_Present", -1))) {
      return;
    }
    await playAnimation("DRW_01_Open", -1);
  }

  return {
    openFolderSequence,
    closeFolderSequence,
  };
}
