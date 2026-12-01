export function createFolderSequences(playAnimation) {
  function getDrawerId(drawerNumber) {
    if (
      !Number.isInteger(drawerNumber) ||
      drawerNumber < 1 ||
      drawerNumber > 4
    ) {
      return null;
    }
    return String(drawerNumber).padStart(2, "0");
  }

  async function openFolderSequence(drawerNumber = 1) {
    const id = getDrawerId(drawerNumber);
    if (!id) {
      return false;
    }

    if (!(await playAnimation(`DRW_${id}_Open`, 1))) {
      return false;
    }

    if (!(await playAnimation(`FLD_${id}_Present`, 1))) {
      return false;
    }
    return await playAnimation(`FLD_${id}_Cover`, 1);
  }

  async function closeFolderSequence(drawerNumber = 1) {
    const id = getDrawerId(drawerNumber);
    if (!id) {
      return false;
    }

    if (!(await playAnimation(`FLD_${id}_Cover`, -1))) {
      return false;
    }
    if (!(await playAnimation(`FLD_${id}_Present`, -1))) {
      return false;
    }
    return await playAnimation(`DRW_${id}_Open`, -1);
  }

  return {
    openFolderSequence,
    closeFolderSequence,
  };
}
