export const boardPalettes = {forest:'Forest',sage:'Sage',classic:'Walnut'};
export const currentPalette = palette => Object.hasOwn(boardPalettes,palette) ? palette : 'forest';
