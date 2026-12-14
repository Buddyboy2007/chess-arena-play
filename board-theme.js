export const boardPalettes = {forest:'Forest',sage:'Sage',classic:'Walnut'};
export const currentPalette = palette => Object.hasOwn(boardPalettes,palette) ? palette : 'forest';

export function applyForestRelease(state, preferForest = false) {
  state.palette = preferForest || !state.forestBoardApplied ? 'forest' : currentPalette(state.palette);
  state.forestBoardApplied = true;
  return state;
}
