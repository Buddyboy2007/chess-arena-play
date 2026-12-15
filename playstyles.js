import {attributesForStyle, simpleAttributes} from './core.js?v=elo-13';
export {attributesForStyle};



export function styleMeters(style) {
  const attributes=attributesForStyle(style);
  return Object.entries(simpleAttributes).map(([key,label])=>({key,label,value:attributes[key]}));
}
