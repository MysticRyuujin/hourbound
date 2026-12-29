// Test hooks only: main.js never imports this file. The bot bundles it separately.
export { getMap, DUNGEONS, allMapKeys } from './maps.js';
export { SITES, walkable } from './world.js';
export { SHOPS, ITEMS, SPELLS, CLASSES, spellPrice, expFor } from './data.js';
export { maxHp, maxMp, canEquip, canLearn, alive, base, derive, mpCost, doRewind, hourOf, covered, skillOf, applyEffect, HEALS, HOURS } from './core.js';
export { encode, decode } from './save.js';
export { objective } from './story.js';
export { ai } from '../test/ai.mjs';
