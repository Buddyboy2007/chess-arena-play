import {defaultAttributes, simpleAttributes} from './core.js?v=forest-3';

const presets = {
  Balanced: {},
  Aggressive: {aggression:88,defense:40,calculation:66,consistency:58,tactics:78,risk:74},
  Defensive: {aggression:34,defense:90,calculation:64,consistency:84,positional:76,risk:30},
  Tactical: {aggression:76,defense:50,calculation:88,consistency:69,tactics:92},
  Positional: {aggression:47,defense:76,calculation:75,consistency:86,positional:91},
  Counterattacker: {aggression:67,defense:82,calculation:80,consistency:76,tactics:79,adaptability:73},
  'Gambit specialist': {aggression:94,defense:30,calculation:70,consistency:48,opening:87,risk:94},
  'Endgame specialist': {aggression:38,defense:77,calculation:84,consistency:91,endgame:94},
  Unorthodox: {aggression:70,defense:40,calculation:58,consistency:42,creativity:94,risk:84},
  'Blitz specialist': {aggression:72,defense:57,calculation:51,consistency:73,time:89},
  'Classical specialist': {aggression:53,defense:81,calculation:93,consistency:89,positional:85,time:66},
  Adaptive: {aggression:62,defense:69,calculation:78,consistency:79,adaptability:96},
};

export function attributesForStyle(style) {
  return {...defaultAttributes,...(Object.hasOwn(presets,style)?presets[style]:presets.Balanced)};
}

export function styleMeters(style) {
  const attributes=attributesForStyle(style);
  return Object.entries(simpleAttributes).map(([key,label])=>({key,label,value:attributes[key]}));
}
