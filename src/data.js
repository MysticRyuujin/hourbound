// Classes: base stats at level 1 and growth per level.
export const STATS = ['str', 'agi', 'mag', 'vit'];
export const CLASSES = [
  { n: 'Knight', hp: [40, 15], mp: [0, 0], str: [10, 1.5], agi: [6, .7], mag: [2, .4], vit: [10, 1.3], w: 0, b: 0, sk: 'cover', d: 'Heavy arms. Covers allies and strikes back.\nCover takes the weapon blows aimed at allies.', eq: [100, 200, 0] },
  { n: 'Rogue', hp: [32, 12], mp: [0, 0], str: [8, 1.45], agi: [12, 1.5], mag: [4, .5], vit: [7, .9], w: 0, b: 0, sk: 'steal', d: 'Fast. Many critical hits. Steal also strikes.\nBows do full damage to the back row.', eq: [101, 201, 0] },
  { n: 'Monk', hp: [36, 14], mp: [0, 0], str: [9, 1.5], agi: [9, 1], mag: [3, .4], vit: [9, 1.2], w: 0, b: 0, sk: 'focus', d: 'Strikes twice. Strong with bare hands.\nFocus: the next Fight is far stronger and sure.', eq: [0, 201, 0] },
  { n: 'Cleric', hp: [30, 10], mp: [12, 3.4], str: [6, .9], agi: [6, .8], mag: [9, 1.2], vit: [7, .9], w: 6, b: 0, d: 'White magic: heals, wards, and holy light.\nStarts with Mend, and Scan to find a weakness.', eq: [102, 201, 0], sp: [0, 16] },
  { n: 'Mage', hp: [24, 8], mp: [14, 3.8], str: [4, .5], agi: [7, .9], mag: [11, 1.5], vit: [5, .7], w: 0, b: 6, d: 'Black magic: fire, ice, storm, and sleep.\nStarts with Spark. Magic hits both rows in full.', eq: [103, 202, 0], sp: [20] },
  { n: 'Spellblade', hp: [32, 11], mp: [8, 2.3], str: [8, 1.2], agi: [8, 1], mag: [7, 1], vit: [7, 1], w: 4, b: 4, d: 'Sword and some of both magics.\nStarts with Mend. Learns spells up to tier 4.', eq: [100, 201, 0], sp: [0] },
  { n: 'Vanguard', w: 3, b: 0 }, { n: 'Nightblade', w: 0, b: 3 }, { n: 'Ascetic', w: 0, b: 0 },
  { n: 'Hierophant', w: 8, b: 0 }, { n: 'Archmage', w: 0, b: 8 }, { n: 'Runeblade', w: 6, b: 6 },
];
// Free commands of the classes without early magic.
export const SKILLS = {
  cover: { n: 'Cover', d: 'Guard allies and counter' },
  steal: { n: 'Steal', d: 'Take gold or an item, and strike' },
  focus: { n: 'Focus', d: 'Next Fight hits hard and never misses' },
};
// Total experience needed to reach level l.
export const expFor = l => l < 2 ? 0 : Math.floor(14 * Math.pow(l - 1, 2.35) + 12 * (l - 1));
export const MAXLV = 50;

// Elements: f fire, i ice, b bolt, h holy, d dark, e earth
// Spell kinds: dmg, heal, revive, cure, buff, status, drain, kill, exit. t: target 1 ally, A allies, e enemy, E enemies.
const S = (n, lv, mp, k, t, p, x, d) => ({ n, lv, mp, k, t, p, ...x, d });
export const SPELLS = {
  0: S('Mend', 1, 3, 'heal', '1', 26, { a: 'heal' }, 'Restores some HP to one ally.'),
  1: S('Ward', 1, 3, 'buff', '1', .5, { st: 'ward', a: 'buff' }, 'Shields one ally.'),
  2: S('Purify', 2, 4, 'cure', '1', 0, { c: ['poison', 'blind', 'mute', 'sleep', 'slow', 'stop'], a: 'heal' }, 'Cures all ailments of one ally.'),
  3: S('Halo', 2, 5, 'dmg', 'e', 24, { el: 'h', a: 'holy' }, 'Holy light strikes one foe.'),
  4: S('Mend II', 3, 8, 'heal', '1', 75, { a: 'heal' }, 'Restores much HP to one ally.'),
  5: S('Hush', 3, 6, 'status', 'E', .65, { st: 'mute', a: 'debuff' }, 'Silences all foes.'),
  6: S('Mend All', 4, 13, 'heal', 'A', 42, { a: 'heal' }, 'Restores HP to the whole party.'),
  7: S('Rouse', 4, 14, 'revive', '1', .3, { a: 'revive' }, 'Wakes a fallen ally.'),
  8: S('Haven', 5, 12, 'buff', 'A', .5, { st: 'ward', a: 'buff' }, 'Shields the party.'),
  9: S('Radiance', 5, 16, 'dmg', 'E', 44, { el: 'h', a: 'holy' }, 'Holy light strikes all foes.'),
  10: S('Mend III', 6, 20, 'heal', '1', 210, { a: 'heal' }, 'Restores massive HP to one ally.'),
  11: S('Renewal', 6, 14, 'cure', 'A', 0, { c: ['poison', 'blind', 'mute', 'sleep', 'slow', 'stop'], a: 'heal' }, 'Cures all ailments of the party.'),
  12: S('Mend All II', 7, 32, 'heal', 'A', 115, { a: 'heal' }, 'Restores much HP to the party.'),
  13: S('Recall', 7, 30, 'revive', '1', 1, { a: 'revive' }, 'Revives an ally with full HP.'),
  14: S('Daybreak', 8, 40, 'dmg', 'E', 92, { el: 'h', a: 'holy' }, 'The first dawn, upon all foes.'),
  15: S('Eternity', 8, 48, 'heal', 'A', 999, { a: 'heal' }, 'Fully restores the whole party.'),
  16: S('Scan', 1, 2, 'scan', 'e', 0, { a: 'buff' }, 'Shows HP, weakness and resistance.'),
  20: S('Spark', 1, 3, 'dmg', 'e', 17, { el: 'f', a: 'fire' }, 'A small flame burns one foe.'),
  21: S('Chill', 1, 3, 'dmg', 'e', 17, { el: 'i', a: 'ice' }, 'A shard of ice hits one foe.'),
  22: S('Doze', 1, 4, 'status', 'E', .6, { st: 'sleep', a: 'debuff' }, 'Puts foes to sleep.'),
  23: S('Jolt', 2, 5, 'dmg', 'e', 27, { el: 'b', a: 'bolt' }, 'Lightning strikes one foe.'),
  24: S('Dim', 2, 4, 'status', 'E', .75, { st: 'blind', a: 'dark' }, 'Blinds all foes.'),
  25: S('Blaze', 3, 9, 'dmg', 'E', 25, { el: 'f', a: 'fire' }, 'Fire sweeps over all foes.'),
  26: S('Frost', 3, 9, 'dmg', 'E', 25, { el: 'i', a: 'ice' }, 'Freezing wind hits all foes.'),
  27: S('Hasten', 3, 8, 'buff', '1', 1, { st: 'haste', a: 'buff' }, 'One ally attacks twice as often.'),
  28: S('Storm', 4, 14, 'dmg', 'E', 35, { el: 'b', a: 'bolt' }, 'Lightning strikes all foes.'),
  29: S('Leech', 4, 9, 'drain', 'e', 42, { el: 'd', a: 'dark' }, 'Steals the life of one foe.'),
  30: S('Inferno', 5, 15, 'dmg', 'e', 88, { el: 'f', a: 'fire' }, 'A pillar of flame engulfs one foe.'),
  31: S('Slow', 5, 8, 'status', 'E', .75, { st: 'slow', a: 'debuff' }, 'Foes strike with half force.'),
  32: S('Wayback', 5, 12, 'exit', 'x', 0, { a: 'buff' }, 'Leaves a dungeon at once.'),
  33: S('Glacier', 6, 20, 'dmg', 'e', 116, { el: 'i', a: 'ice' }, 'A mountain of ice crushes one foe.'),
  34: S('Quake', 6, 24, 'dmg', 'E', 62, { el: 'e', a: 'quake' }, 'The earth breaks under all foes.'),
  35: S('Tempest', 7, 32, 'dmg', 'E', 80, { el: 'b', a: 'bolt' }, 'The sky falls upon all foes.'),
  36: S('Doom', 7, 22, 'kill', 'e', .55, { el: 'd', a: 'dark' }, 'May end one foe at once.'),
  37: S('Starfall', 8, 46, 'dmg', 'E', 112, { el: '', a: 'star' }, 'Stars crash upon all foes.'),
  38: S('Standstill', 8, 30, 'status', 'E', .7, { st: 'stop', a: 'debuff' }, 'Stops time for all foes.'),
};
export const spellIcon = id => { const o = SPELLS[id]; return { heal: 25, cure: 26, revive: 27, scan: 34, exit: 35 }[o.k] || { ward: 28, haste: 29, sleep: 30, mute: 31, blind: 32, slow: 33, stop: 33 }[o.st] || { f: 18, i: 19, b: 20, e: 21, d: 22, h: 24 }[o.el] || 23; };

// Items: id < 100 usable or key; 100-199 weapons; 200-299 body; 300-349 shields; 350-399 helms; 400+ accessories
const K = 1, R = 2, M = 4, C = 8, W = 16, B = 32, ALL = 63;
export const ITEMS = {
  1: { n: 'Potion', p: 20, i: 13, u: { k: 'heal', t: '1', p: 60, a: 'heal' }, d: 'Restores about 60 HP.' },
  2: { n: 'Hi-Potion', p: 120, i: 13, u: { k: 'heal', t: '1', p: 250, a: 'heal' }, d: 'Restores about 250 HP.' },
  3: { n: 'Elixir', p: 4000, i: 13, u: { k: 'full', t: '1', p: 0, a: 'heal' }, d: 'Restores all HP and MP.' },
  4: { n: 'Ether', p: 160, i: 13, u: { k: 'mp', t: '1', p: 30, a: 'buff' }, d: 'Restores 30 MP.' },
  5: { n: 'Remedy', p: 40, i: 13, u: { k: 'cure', t: '1', c: ['poison', 'blind', 'mute', 'sleep', 'slow', 'stop'], a: 'heal' }, d: 'Cures all ailments.' },
  6: { n: 'Phoenix Ash', p: 200, i: 13, u: { k: 'revive', t: '1', p: .5, a: 'revive' }, d: 'Wakes a fallen ally.' },
  7: { n: 'Tent', p: 90, i: 17, u: { k: 'tent', t: 'x' }, d: 'Rest and save on the open road.' },
  8: { n: 'Smoke Bomb', p: 80, i: 13, u: { k: 'smoke', t: 'x', a: 'dark' }, d: 'Always escape. Not from bosses.' },
  9: { n: 'Fire Flask', p: 90, i: 13, u: { k: 'dmg', t: 'E', p: 34, el: 'f', a: 'fire', flat: 1 }, d: 'Burns all foes.' },
  10: { n: 'Storm Flask', p: 260, i: 13, u: { k: 'dmg', t: 'E', p: 95, el: 'b', a: 'bolt', flat: 1 }, d: 'Shocks all foes.' },
  11: { n: 'Exit Bell', p: 150, i: 14, u: { k: 'exit', t: 'x', a: 'buff' }, d: 'Leaves a dungeon at once.' },
  14: { n: 'Lens', p: 40, i: 13, u: { k: 'scan', t: 'e', a: 'buff' }, d: 'Shows HP and weakness of a foe.' },
  12: { n: 'Hush Oil', p: 60, i: 13, u: { k: 'repel', t: 'x' }, d: 'Fewer foes find you for a while.' },
  15: { n: 'Antidote', p: 10, i: 13, u: { k: 'cure', t: '1', c: ['poison'], a: 'heal' }, d: 'Cures poison.' },
  16: { n: 'Smelling Salts', p: 10, i: 13, u: { k: 'cure', t: '1', c: ['sleep', 'blind'], a: 'heal' }, d: 'Cures sleep and blindness.' },
  17: { n: 'Honey Drop', p: 15, i: 13, u: { k: 'cure', t: '1', c: ['mute'], a: 'heal' }, d: 'Cures silence.' },
  18: { n: 'Clock Oil', p: 15, i: 13, u: { k: 'cure', t: '1', c: ['slow', 'stop'], a: 'heal' }, d: 'Cures slow and stop.' },
  50: { n: 'Stopped Watch', i: 14, d: 'Once per battle, REWIND undoes a round.', key: 1 },
  51: { n: 'Mainspring', i: 14, d: 'Goes in the delver drill. Smells of toad.', key: 1 },
  52: { n: 'Reed Boat', i: 14, d: 'Walk onto a river to use it.', key: 1 },
  53: { n: 'Skystone', i: 14, d: 'Falls upwards. Hold the string.', key: 1 },
  54: { n: 'Air Bell', i: 14, d: 'Lets you breathe under the sea.', key: 1 },
  55: { n: 'Hour of Dusk', i: 14, d: 'Hums like a beehive. Its rounds: dark, ailments +', key: 1 },
  56: { n: 'Hour of Noon', i: 14, d: 'Hurts to look at. Its rounds: weapons, fire +', key: 1 },
  57: { n: 'Hour of Dawn', i: 14, d: 'Smells of rain. Its rounds: healing, holy +', key: 1 },
  58: { n: 'Hour of Midnight', i: 14, d: 'Heavy. Its rounds: spells cost half, crits +', key: 1 },
  59: { n: "Corvane's Journal", i: 14, d: 'The last page is the worst.', key: 1 },
  60: { n: 'Winding Key', i: 14, d: 'Opens doors with a clock lock.', key: 1 },
};
const wp = (id, n, a, p, m, i, x) => ITEMS[id] = { n, a, p, m, i, s: 0, ...x };
const ar = (id, n, f, p, m, i, s, x) => ITEMS[id] = { n, f, p, m, i, s, ...x };
wp(100, 'Short Sword', 6, 60, K | R | B, 0); wp(101, 'Knife', 5, 30, R | W | B, 1, { c: 5 }); wp(102, 'Cudgel', 5, 40, C | K, 4); wp(103, 'Oak Staff', 4, 30, W | C | M, 3, { g: 2 });
wp(104, 'Broadsword', 11, 220, K | B, 0); wp(105, 'Dirk', 10, 180, R | B, 1, { c: 6 }); wp(106, 'Mace', 10, 190, C | K, 4); wp(107, 'Ash Staff', 8, 160, W | C, 3, { g: 4 }); wp(108, 'Iron Claws', 6, 200, M, 2);
wp(109, 'Rapier', 16, 480, B | R, 5, { c: 6 }); wp(110, 'Battle Axe', 19, 560, K, 6); wp(111, 'Hunting Bow', 16, 450, R, 7, { c: 8 }); wp(112, 'Maul', 17, 480, C | K, 4); wp(113, 'Ember Rod', 13, 520, W | B, 3, { g: 7, el: 'f' }); wp(114, 'Steel Claws', 11, 460, M, 2);
wp(115, 'Longsword', 26, 1400, K | B, 0); wp(116, 'Stiletto', 24, 1300, R | B, 1, { c: 10 }); wp(117, 'Sun Mace', 24, 1300, C | K, 4, { el: 'h' }); wp(118, 'Frost Rod', 19, 1300, W | B, 3, { g: 10, el: 'i' }); wp(119, 'Tiger Claws', 18, 1200, M, 2, { c: 6 });
wp(120, 'Greatsword', 36, 3600, K, 0); wp(121, 'Storm Rapier', 34, 3500, B | R, 5, { el: 'b' }); wp(122, 'Silver Bow', 34, 3300, R, 7, { c: 12, el: 'h' }); wp(123, 'War Hammer', 33, 3200, C | K, 4); wp(124, 'Sage Staff', 27, 3300, W | C, 3, { g: 14 }); wp(125, 'Viper Claws', 26, 3000, M, 2, { st: 'poison' });
wp(126, 'Flametongue', 46, 7000, K | B, 0, { el: 'f' }); wp(127, 'Nightfang', 45, 7000, R, 1, { c: 16 }); wp(128, 'Judge Hammer', 43, 6500, C | K, 4, { el: 'h' }); wp(129, 'Star Rod', 36, 7000, W | B, 3, { g: 19 }); wp(130, 'Dragon Claws', 36, 6500, M, 2, { c: 8 });
wp(131, 'Runed Blade', 58, 14000, K | B, 0, { g: 8 }); wp(132, 'Eclipse Bow', 56, 13500, R, 7, { c: 18, el: 'd' }); wp(133, 'Dawn Mace', 54, 13000, C, 4, { el: 'h', g: 10 }); wp(134, 'Moon Staff', 46, 13500, W, 3, { g: 25 }); wp(135, 'Clockwork Fists', 47, 13000, M, 2, { c: 12 });
wp(136, "Corvane's Oath", 82, 0, K | B, 0, { el: 'h', d: 'His name is on the hilt.' }); wp(137, 'Second Hand', 74, 0, R | B, 1, { c: 28, d: 'The hand of a very big clock.' }); wp(138, 'Noonbreaker', 72, 0, C | K, 4, { el: 'h', g: 14, d: 'Still warm.' }); wp(139, 'Pendulum', 60, 0, W, 3, { g: 34, d: 'It won\'t stop swinging.' }); wp(140, 'Hourless Fists', 64, 0, M, 2, { c: 18, d: 'They fit everyone.' });
ar(200, 'Leather', 5, 50, ALL ^ W ^ M, 9, 2); ar(201, 'Cloth Coat', 3, 20, ALL, 9, 2); ar(202, 'Novice Robe', 3, 30, W | C, 9, 2, { r: 2 });
ar(203, 'Chain Mail', 11, 260, K | B | C, 9, 2); ar(204, 'Studded Vest', 9, 200, ALL ^ W, 9, 2); ar(205, 'Woven Robe', 7, 180, W | C, 9, 2, { r: 5 });
ar(206, 'Iron Plate', 18, 700, K, 9, 2); ar(207, 'Scout Leathers', 14, 560, R | M | B | C, 9, 2, { g2: 3 }); ar(208, 'Silk Robe', 12, 540, W | C, 9, 2, { r: 9 });
ar(209, 'Steel Plate', 27, 1900, K, 9, 2); ar(210, 'Brigandine', 22, 1700, R | M | B | C, 9, 2); ar(211, 'Ember Robe', 18, 1700, W | C | B, 9, 2, { r: 14, rs: 'f' });
ar(212, 'Frost Mail', 37, 4400, K | B, 9, 2, { rs: 'i' }); ar(213, 'Shadow Suit', 31, 4000, R | M, 9, 2, { g2: 6 }); ar(214, 'Sage Robe', 26, 4200, W | C, 9, 2, { r: 20 });
ar(215, 'Dragon Mail', 48, 9000, K | B, 9, 2, { rs: 'fi' }); ar(216, 'Master Gi', 41, 8000, R | M, 9, 2, { g2: 8 }); ar(217, 'Star Robe', 36, 8800, W | C | B, 9, 2, { r: 28, rs: 'b' });
ar(218, 'Aeon Plate', 62, 0, K | B, 9, 2, { rs: 'fibd' }); ar(219, 'Midnight Garb', 54, 0, R | M, 9, 2, { g2: 12, rs: 'd', d: 'Hard to see in the dark.' }); ar(220, 'Dawn Vestment', 50, 0, W | C | B, 9, 2, { r: 38, rs: 'hd', d: 'Smells of toast.' });
ar(300, 'Buckler', 3, 60, K | B | R | C, 8, 1); ar(301, 'Iron Shield', 6, 300, K | B | C, 8, 1); ar(302, 'Kite Shield', 10, 1100, K | B | C, 8, 1); ar(303, 'Ice Shield', 14, 3200, K | B, 8, 1, { rs: 'f' }); ar(304, 'Aegis Dial', 20, 9000, K | B, 8, 1, { rs: 'b', r: 10 });
ar(350, 'Cap', 2, 40, ALL, 10, 3); ar(351, 'Iron Helm', 5, 260, K | B | C, 10, 3); ar(352, 'Wizard Hood', 4, 300, W | C | B, 10, 3, { r: 4 }); ar(353, 'Headband', 5, 420, R | M, 10, 3, { g2: 2 }); ar(354, 'Great Helm', 11, 1800, K, 10, 3); ar(355, 'Silver Circlet', 9, 2200, ALL, 10, 3, { r: 9 }); ar(356, 'Dragon Helm', 17, 6000, K | B, 10, 3, { rs: 'f' }); ar(357, 'Star Crown', 14, 6400, ALL, 10, 3, { r: 16 });
ar(400, 'Power Ring', 0, 900, ALL, 12, 4, { a: 5 }); ar(401, 'Guard Ring', 5, 900, ALL, 12, 4); ar(402, 'Swift Boots', 1, 1200, ALL, 12, 4, { g2: 8 }); ar(403, 'Clear Charm', 1, 1500, ALL, 12, 4, { im: ['poison', 'blind', 'mute', 'sleep', 'slow', 'stop'] }); ar(404, 'Mystic Loop', 0, 2500, ALL, 12, 4, { g: 8, r: 6 }); ar(405, 'Titan Ring', 0, 5000, ALL, 12, 4, { a: 14 }); ar(406, 'Life Clasp', 6, 0, ALL, 12, 4, { rg: 6 }); ar(407, 'Star Pin', 4, 0, ALL, 12, 4, { rs: 'fibde' }); ar(408, 'Whisker Pin', 6, 0, ALL, 12, 4, { g2: 10, rg: 4, im: ['blind', 'mute'], d: 'From all eight holes.' }); ar(409, "Gerald's Crown", 8, 0, ALL, 12, 4, { a: 12, g: 12, r: 12, g2: 12, rg: 3, d: 'Slightly damp.' });
export const SLOTS = ['Weapon', 'Shield', 'Body', 'Head', 'Ring'];

// Monsters: stats come from the level, with multipliers. h: hue shift [deg, sat, light]
// ab: abilities [chance, spell-like object or id]
const AB = {
  bite: { n: 'Venom Bite', k: 'phys', t: '1', p: 1, st: 'poison', sc: .5 },
  sleepgas: { n: 'Sleep Spores', k: 'status', t: 'A', p: .4, st: 'sleep', a: 'debuff' },
  ink: { n: 'Ink Cloud', k: 'status', t: 'A', p: .4, st: 'blind', a: 'dark' },
  wail: { n: 'Hollow Wail', k: 'status', t: 'A', p: .4, st: 'mute', a: 'debuff' },
  crush: { n: 'Crushing Blow', k: 'phys', t: '1', p: 1.6 },
  flame: { n: 'Flame Breath', k: 'dmg', t: 'A', p: .8, el: 'f', a: 'fire' },
  frost: { n: 'Frost Breath', k: 'dmg', t: 'A', p: .8, el: 'i', a: 'ice' },
  bolt: { n: 'Arc Discharge', k: 'dmg', t: 'A', p: .8, el: 'b', a: 'bolt' },
  gust: { n: 'Razor Gale', k: 'dmg', t: 'A', p: .7, el: '', a: 'wind' },
  quake: { n: 'Earth Rend', k: 'dmg', t: 'A', p: .85, el: 'e', a: 'quake' },
  dark: { n: 'Umbral Wave', k: 'dmg', t: 'A', p: .85, el: 'd', a: 'dark' },
  ember: { n: 'Ember', k: 'dmg', t: '1', p: 1.3, el: 'f', a: 'fire' },
  icicle: { n: 'Icicle', k: 'dmg', t: '1', p: 1.3, el: 'i', a: 'ice' },
  shock: { n: 'Shock', k: 'dmg', t: '1', p: 1.3, el: 'b', a: 'bolt' },
  curse: { n: 'Curse', k: 'dmg', t: '1', p: 1.4, el: 'd', a: 'dark' },
  leech: { n: 'Drain Life', k: 'drain', t: '1', p: 1.2, el: 'd', a: 'dark' },
  mend: { n: 'Mend', k: 'mheal', t: 'x', p: 2, a: 'heal' },
  slow: { n: 'Drag Time', k: 'status', t: 'A', p: .5, st: 'slow', a: 'debuff' },
  stone: { n: 'Frozen Gaze', k: 'status', t: '1', p: .6, st: 'stop', a: 'debuff' },
  sweep: { n: 'Sweeping Arc', k: 'physall', t: 'A', p: .75 },
  cut: { n: "Captain's Cut", k: 'physall', t: 'A', p: .4 },
  tide: { n: 'Tidal Wall', k: 'dmg', t: 'A', p: 1, el: 'i', a: 'ice' },
  sun: { n: 'High Noon', k: 'dmg', t: 'A', p: 1.05, el: 'f', a: 'fire' },
  dirge: { n: 'Last Light', k: 'dmg', t: 'A', p: 1.05, el: 'd', a: 'dark' },
  stars: { n: 'Falling Stars', k: 'dmg', t: 'A', p: 1.15, el: '', a: 'star' },
  toll: { n: 'Thirteenth Toll', k: 'dmg', t: 'A', p: 1.35, el: '', a: 'star' },
  haste: { n: 'Quicken', k: 'mbuff', t: 'x', p: 0, a: 'buff' },
};
export const MON = {};
// id, name, sprite, level, hp, atk, def, agi multipliers, options
const m = (id, n, s, lv, hp, a, d, g, x = {}) => MON[id] = { n, s, lv, hp, a, d, g, ab: [], w: '', r: '', ...x };
const ab = (...l) => l.map(([c, k]) => [c, AB[k]]);
m('slime', 'Cogslime', 'slime', 1, 2.8, 1.35, .8, .9, { w: 'f' }); m('imp', 'Imp', 'imp', 1, 2.4, 1.5, .7, 1.4); m('rat', 'Key Rat', 'rat', 2, 1.65, 1.35, .7, 1.2); m('wolf', 'Wolf', 'wolf', 3, 1.5, 1.45, .8, 1.3);
m('bat', 'Bat', 'bat', 3, 1.1, 1.45, .6, 1.7, { w: 'b', ab: ab([.35, 'bite']) }); m('skeleton', 'Skeleton', 'skeleton', 4, 1.75, 1.7, 1, .8, { w: 'hf', r: 'd', un: 1 }); m('fungus', 'Shrieker', 'fungus', 4, 1.1, .8, .9, .4, { w: 'f', ab: ab([.35, 'sleepgas']) }); m('bandit', 'Bandit', 'bandit', 5, 1, 1.1, .9, 1.2);
m('cultist', 'Hour Cultist', 'cultist', 5, 1.45, 1.3, .7, .9, { rear: 1, ab: ab([.5, 'ember']) }); m('armor', 'Hollow Plate', 'armor', 6, 2.25, 1.75, 1.5, .6, { w: 'b', un: 1 });
m('pirate', 'Pirate', 'pirate', 5, 1, 1, .9, 1); m('crab', 'Reef Crab', 'crab', 7, 1, 1.05, 1.7, .6, { w: 'b' }); m('piranha', 'Finjaw', 'piranha', 7, .8, 1.15, .7, 1.5, { w: 'b' }); m('shark', 'Sharkman', 'shark', 9, 1.6, 1.15, 1, 1, { w: 'b' });
m('spider', 'Spider', 'spider', 7, .9, 1.05, .9, 1.2, { ab: ab([.35, 'bite']) }); m('cobra', 'Cobra', 'cobra', 8, .9, 1.1, .8, 1.3, { ab: ab([.4, 'bite']) }); m('toad', 'Bog Toad', 'toad', 8, 1.3, .95, .9, .6, { w: 'i' }); m('ghoul', 'Ghoul', 'ghoul', 9, 1.7, 1.1, .8, .5, { w: 'fh', r: 'd', un: 1, ab: ab([.25, 'bite']) }); m('ogre', 'Ogre', 'ogre', 9, 2, 1.25, .9, .6, { ab: ab([.2, 'crush']) }); m('lizardman', 'Lizardman', 'lizardman', 9, 1.4, 1.1, 1.1, 1, { w: 'i' });
m('wisp', 'Grave Wisp', 'wisp', 12, .7, .8, 1.2, 1.6, { rear: 1, w: 'ih', r: 'fd', un: 1, ab: ab([.6, 'ember']) }); m('mummy', 'Tapebound', 'mummy', 13, 1.7, 1.15, 1, .5, { w: 'fh', r: 'di', un: 1, ab: ab([.25, 'slow']) }); m('wraith', 'Wraith', 'wraith', 14, 1.2, 1, 1.1, 1.2, { w: 'fh', r: 'di', un: 1, ab: ab([.35, 'leech'], [.15, 'wail']) }); m('treant', 'Gallows Tree', 'treant', 13, 2.2, 1.15, 1.2, .3, { w: 'f', r: 'e', ab: ab([.2, 'crush']) }); m('harpy', 'Harpy', 'harpy', 12, 1.1, 1.05, .8, 1.6, { rear: 1, w: 'b', ab: ab([.25, 'gust']) }); m('bonelord', 'Bone Knight', 'skeleton', 14, 1.3, 1.2, 1.2, .9, { h: [200, 1, .9], w: 'h', r: 'd', un: 1 }); m('direwolf', 'Dusk Wolf', 'wolf', 12, 1.1, 1.2, .9, 1.4, { h: [230, 1.2, .8] });
m('scorpion', 'Scorpion', 'scorpion', 15, 1.1, 1.15, 1.5, 1, { w: 'i', ab: ab([.35, 'bite']) }); m('salamander', 'Salamander', 'salamander', 17, 1.4, 1.15, 1, 1, { w: 'i', r: 'f', ab: ab([.35, 'ember'], [.1, 'flame']) }); m('fireslime', 'Magma Slime', 'slime', 16, 1.3, 1, 1.2, .5, { h: [250, 1.6, 1], w: 'i', r: 'f' }); m('elemental', 'Pyre Lord', 'elemental', 18, 2.6, 1.2, 1.1, .9, { w: 'i', r: 'f', ab: ab([.3, 'flame']) }); m('minotaur', 'Minotaur', 'minotaur', 17, 2, 1.3, 1, .8, { ab: ab([.25, 'crush']) }); m('chimera', 'Chimera', 'chimera', 19, 2.6, 1.15, 1, 1.1, { w: 'b', ab: ab([.25, 'flame']) }); m('embat', 'Cinder Bat', 'bat', 16, .8, 1.05, .7, 1.8, { h: [340, 2, 1], w: 'i', r: 'f' });
m('yeti', 'Yeti', 'yeti', 20, 2, 1.25, 1, .8, { w: 'f', r: 'i', ab: ab([.2, 'crush']) }); m('icewolf', 'Winter Wolf', 'wolf', 19, 1.1, 1.15, .9, 1.4, { h: [190, .7, 1.4], w: 'f', r: 'i', ab: ab([.2, 'icicle']) }); m('frostwisp', 'Snow Wisp', 'wisp', 20, .8, .8, 1.2, 1.6, { rear: 1, h: [180, 1, 1.1], w: 'f', r: 'i', ab: ab([.6, 'icicle']) }); m('giant', 'Rime Giant', 'giant', 22, 3.2, 1.3, 1.1, .5, { w: 'f', r: 'i', ab: ab([.25, 'crush']) }); m('icearmor', 'Frozen Plate', 'armor', 21, 1.6, 1.15, 1.7, .6, { h: [190, 1, 1.3], w: 'fb', r: 'i', un: 1 });
m('worm', 'Sand Maw', 'worm', 21, 2.4, 1.25, .9, .7, { w: 'i', r: 'e', ab: ab([.2, 'quake']) }); m('cockatrice', 'Cockatrice', 'cockatrice', 22, 1.3, 1.1, 1, 1.4, { ab: ab([.3, 'stone']) }); m('sphinx', 'Sphinx', 'sphinx', 24, 2.8, 1.15, 1.1, 1.1, { ab: ab([.25, 'gust'], [.2, 'slow']) }); m('wyvern', 'Wyvern', 'wyvern', 23, 2.4, 1.2, 1, 1.5, { w: 'b', ab: ab([.25, 'gust']) }); m('golem', 'Golem', 'golem', 23, 2.6, 1.3, 1.6, .3, { w: 'i', r: 'fbd' }); m('eye', 'Dial Eye', 'eye', 24, 1.5, .9, 1.1, 1.2, { rear: 1, ab: ab([.25, 'stone'], [.3, 'curse'], [.15, 'slow']) });
m('drowned', 'Drowned One', 'ghoul', 25, 1.8, 1.15, 1, .7, { h: [100, 1, 1.1], w: 'fh', r: 'id', un: 1, ab: ab([.2, 'wail']) }); m('deepshark', 'Abyss Shark', 'shark', 26, 1.8, 1.25, 1.1, 1.2, { h: [320, 1.1, .8], w: 'b', r: 'i' }); m('hydra', 'Hydra', 'hydra', 27, 3.4, 1.2, 1.1, .9, { w: 'f', r: 'i', ab: ab([.3, 'tide'], [.2, 'sweep']) }); m('kingcrab', 'King Crab', 'crab', 25, 1.5, 1.2, 2, .7, { h: [170, 1, 1], w: 'b', r: 'i' }); m('siren', 'Siren', 'harpy', 26, 1.4, 1, 1, 1.5, { rear: 1, h: [140, 1, 1.1], w: 'b', r: 'i', ab: ab([.25, 'sleepgas'], [.35, 'icicle']) });
m('sentry', 'Brass Sentry', 'sentry', 28, 1.8, 1.2, 1.5, .9, { w: 'b', ab: ab([.25, 'shock']) }); m('juggernaut', 'Juggernaut', 'juggernaut', 30, 3.6, 1.3, 1.5, .5, { w: 'b', ab: ab([.25, 'sweep'], [.2, 'bolt']) }); m('hourpriest', 'Hour Prelate', 'cultist', 29, 1.4, .9, 1, 1.1, { rear: 1, h: [160, 1, .9], ab: ab([.3, 'bolt'], [.3, 'curse'], [.2, 'mend']) }); m('nighteye', 'Star Eye', 'eye', 29, 1.6, 1, 1.1, 1.3, { rear: 1, h: [90, 1.2, .9], ab: ab([.25, 'dark'], [.25, 'stone']) }); m('dragon', 'Red Dragon', 'dragon', 31, 4, 1.3, 1.2, 1, { w: 'i', r: 'f', ab: ab([.35, 'flame']) }); m('frostdragon', 'White Dragon', 'dragon', 31, 4, 1.3, 1.2, 1, { h: [190, .5, 1.5], w: 'f', r: 'i', ab: ab([.35, 'frost']) });
m('voidknight', 'Lost Second', 'armor', 33, 2.2, 1.3, 1.5, 1, { h: [260, 1.4, .8], w: 'h', r: 'd', un: 1, ab: ab([.2, 'crush']) }); m('voidwraith', 'Lost Minute', 'wraith', 33, 1.9, 1.15, 1.2, 1.4, { h: [60, 1.5, 1], w: 'h', r: 'di', un: 1, ab: ab([.3, 'dark'], [.25, 'leech']) }); m('voiddragon', 'Lost Year', 'dragon', 35, 4.6, 1.35, 1.2, 1.1, { h: [250, 1, .8], w: 'h', r: 'dfi', ab: ab([.3, 'dark'], [.2, 'sweep']) }); m('chronogolem', 'Lost Age', 'golem', 34, 3.2, 1.35, 1.7, .4, { h: [230, 1.5, 1], w: 'h', r: 'fbd', ab: ab([.25, 'quake']) });
// Bosses. nd and hd: [HP, attack] factors on a normal and on a hard journey. tell: a heavy move that the boss announces one round before.
const b = (id, n, lv, hp, a, d, g, x) => m(id, n, x.s || id, lv, hp, a, d, g, { boss: 1, ...x });
b('corvane', 'Corvane', 6, 8.5, 1.5, 1, 1, { w: '', tell: AB.cut, ab: ab([.25, 'crush'], [.15, 'sweep']) });
b('brinejaw', 'Capt. Brinejaw', 8, 5.5, 1.15, 1, 1, { w: 'b', ab: ab([.25, 'bite'], [.2, 'sweep']) });
b('bogmaw', 'Bogmaw', 12, 7.5, 1.15, .9, .6, { w: 'fi', r: 'e', ab: ab([.25, 'bite'], [.2, 'sleepgas'], [.2, 'quake']) });
b('mourne', 'Mourne', 15, 8, 1.1, 1, 1.1, { w: 'fh', r: 'di', un: 1, ab: ab([.25, 'dirge'], [.2, 'leech'], [.15, 'wail'], [.15, 'icicle']) });
b('solgarr', 'Solgarr', 17, 9.5, 1.05, 1, 1, { w: 'i', r: 'f', ab: ab([.2, 'sun'], [.2, 'sweep'], [.2, 'crush']) });
b('rimewarden', 'Rimewarden', 23, 10.5, 1.12, 1.3, .6, { w: 'f', r: 'i', ab: ab([.3, 'frost'], [.2, 'crush'], [.15, 'slow']) });
b('hourwyrm', 'Hourwyrm', 25, 11, 1.2, 1.1, 1.2, { hd: [1, 1.5], w: '', r: 'fib', ab: ab([.25, 'gust'], [.2, 'stone'], [.2, 'bolt']) });
b('thalassa', 'Thalassa', 28, 12, 1.15, 1.1, 1.1, { hd: [1.05, 1.55], w: 'b', r: 'i', ab: ab([.25, 'tide'], [.15, 'sleepgas'], [.2, 'sweep'], [.15, 'ink']) });
b('nyxathor', 'Nyxathor', 32, 12.5, 1.25, 1.2, 1.2, { hd: [1.1, 1.55], w: 'h', r: 'db', ab: ab([.25, 'stars'], [.2, 'bolt'], [.15, 'stone'], [.15, 'sweep']) });
b('mourne2', 'Echo of Dusk', 34, 9, 1.2, 1.1, 1.2, { s: 'mourne', w: 'fh', r: 'di', un: 1, tell: AB.dirge, ab: ab([.25, 'leech']) });
b('solgarr2', 'Echo of Noon', 34, 9, 1.25, 1.1, 1.1, { s: 'solgarr', w: 'i', r: 'f', tell: AB.sun, ab: ab([.25, 'sweep']) });
b('thalassa2', 'Echo of Dawn', 35, 9, 1.2, 1.1, 1.2, { s: 'thalassa', w: 'b', r: 'i', tell: AB.tide, ab: ab([.2, 'ink'], [.2, 'sweep']) });
b('nyxathor2', 'Echo of Midnight', 35, 9, 1.25, 1.1, 1.2, { s: 'nyxathor', w: 'h', r: 'db', tell: AB.stars, ab: ab([.2, 'bolt']) });
b('odile', 'Odile', 36, 7, 1.1, 1.1, 1.4, { nd: [1.5, 1.4], hd: [1.5, 1.6], acts: 2, r: 'fib', rewind: 1, ab: ab([.2, 'stars'], [.2, 'slow'], [.2, 'bolt'], [.15, 'stone'], [.1, 'haste']) });
b('gerald', 'Gerald', 48, 20, 1.5, 1, 1, { s: 'slime', big: 1, h: [265, 1.7, 1.15], acts: 2, r: 'id', ab: ab([.2, 'quake'], [.15, 'sleepgas'], [.2, 'stars'], [.1, 'crush'], [.05, 'stone']) });
b('thirteenth', 'Thirteenth Hour', 38, 10, 1.2, 1.05, 1.3, { hd: [1, 1.06], r: 'd', acts: 2, tell: AB.toll, ab: ab([.15, 'dark'], [.15, 'sweep'], [.15, 'leech'], [.1, 'slow']) });

export function monStats(id) {
  const o = MON[id], L = o.lv, late = Math.max(0, L - 18);
  const hp = Math.round((7 + L * 5.2 + L * L * .3 - late * late * .22) * o.hp), k = L < 9 ? 1 : !o.boss ? 1.1 : L < 36 ? 1.35 : 1.15; // Bosses hit harder than common foes of their level.
  // The first foes are tough for their level, so that Fight alone does not win the first dungeon. They give less XP and gold than their HP says.
  return { id, n: o.n, hp, mhp: hp, atk: (6 + L * 2.6 - late * .95) * o.a * k, def: (2 + L * 1.35) * o.d, mag: (6 + L * 2.5 - late * .9) * k, mdef: 2 + L * 1.1, agi: (4 + L * .9) * o.g,
    xp: Math.round((3 + L * 1.7 + L * L * .42) * (o.boss ? o.hp * 1.1 : (.5 + o.hp / 2)) * (1 - Math.min(.55, Math.max(0, L - 12) / 36)) * Math.min(1, .4 + L * .12)), g: Math.round((9 + L * 6 + L * L * .13) * (o.boss ? o.hp : (.6 + o.hp * .4)) * (L > 32 ? .5 : 1) * Math.min(1, .3 + L * .1)) };
}
// Encounter zones: [weight, monsters...]
const z = s => s.split('|').map(r => { const p = r.trim().split(' '); return [+p[0], p.slice(1).flatMap(q => { const [i, n] = q.split('*'); return Array(+n || 1).fill(i); })]; });
export const ZONES = {
  start: z('4 imp*2|3 slime*2|3 imp*3|2 rat*2 imp|1 wolf|2 slime imp*2'),
  east: z('3 wolf*2|2 bandit|2 imp*5|2 wolf imp*3|2 bandit rat*2|1 wolf*3'),
  obs1: z('3 rat*3|3 bat*2|3 skeleton|2 cultist imp*2|2 slime*3'),
  obs2: z('3 skeleton*2|2 cultist*2|3 bat*3|2 armor|2 cultist skeleton'),
  inland: z('3 spider*2|3 cobra*2|2 ogre|2 bandit*3|2 lizardman*2|2 wolf*4'),
  sea: z('3 piranha*3|2 shark|2 crab*2|2 crab piranha*2|1 shark piranha*2'),
  mire1: z('3 toad*2|3 spider*3|2 fungus*3|2 ghoul|2 cobra*2 toad'),
  mire2: z('3 ghoul*2|2 lizardman*2|3 toad*3|2 cobra*3|2 fungus*2 ghoul|1 ogre*2'),
  west: z('3 direwolf*3|2 treant|3 harpy*2|2 ghoul*3|2 ogre*2|2 wisp*2 ghoul'),
  barrow1: z('3 ghoul*3|3 wisp*3|2 mummy*2|2 bonelord*2'),
  barrow2: z('3 mummy*2 wisp|3 wraith*2|3 bonelord*2|2 bonelord wraith|2 mummy*3'),
  south: z('3 scorpion*2|2 minotaur|3 harpy*3|2 treant*2|2 lizardman*4|2 cobra*5'),
  cinder1: z('3 embat*3|3 fireslime*2|3 salamander*2|2 scorpion*3'),
  cinder2: z('3 salamander*3|2 elemental|2 fireslime*3|2 minotaur*2|2 chimera'),
  snow: z('3 icewolf*3|2 yeti|3 frostwisp*2|2 yeti icewolf|1 giant'),
  frost: z('3 yeti*2|2 giant|3 frostwisp*3|3 icearmor*2|2 icewolf*4|2 giant frostwisp'),
  desert: z('3 worm|3 scorpion*4|2 sphinx|2 cockatrice*3|1 worm*2'),
  high: z('3 wyvern|2 golem*2|2 cockatrice*3|2 wyvern*2|2 sphinx|2 minotaur*3'),
  trial: z('3 golem*2|2 sphinx|3 eye*2|2 wyvern cockatrice|2 icearmor*3|2 minotaur*3'),
  sea2: z('3 shark*3|3 piranha*5|2 crab*3|2 shark*2 piranha*2|1 pirate*4'),
  ocean: z('3 shark*2|3 piranha*5|2 siren*2|2 kingcrab*2|1 hydra'),
  sunken1: z('3 drowned*3|3 deepshark*2|2 kingcrab*2|2 siren*3'),
  sunken2: z('3 hydra|3 deepshark*2 siren|2 drowned*4|2 siren*2 kingcrab|2 deepshark*3'),
  tower1: z('3 sentry*3|3 hourpriest*2|2 nighteye*2|2 juggernaut|2 sentry*2 hourpriest'),
  tower2: z('3 juggernaut|2 dragon|2 frostdragon|3 sentry*2 nighteye*2|2 hourpriest*3|2 juggernaut sentry*2'),
  void1: z('3 voidknight*2|3 voidwraith*2|2 chronogolem|2 dragon frostdragon|2 voidwraith voidknight*2'),
  void2: z('3 voiddragon|3 chronogolem*2|3 voidwraith*3|2 voidknight*3|2 voiddragon voidwraith'),
};
// More arrangements: a zone also gets other groups of its own foes that fit the groups above. Such a group is no larger, has at most three kinds,
// gives no more XP than the strongest written group and at most 15% less than the weakest. The strongest or weakest of them go, until their mean XP is at most
// that of the written groups and at most 10% below it. A new group comes up as often as an average written group.
for (const t of Object.values(ZONES)) {
  const xp = g => g.reduce((s, i) => s + monStats(i).xp, 0), key = g => [...g].sort() + '', kinds = [...new Set(t.flatMap(e => e[1]))], n = t.map(e => e[1].length), x = t.map(e => xp(e[1])), have = new Set(t.map(e => key(e[1]))), out = [];
  const add = (g, from) => { if (g.length >= Math.min(...n) && xp(g) >= Math.min(...x) * .85 && xp(g) <= Math.max(...x) && new Set(g).size < 4 && !have.has(key(g))) out.push(g); if (g.length < Math.max(...n)) for (let i = from; i < kinds.length; i++) add([...g, kinds[i]], i); };
  add([], 0); out.sort((a, b) => xp(a) - xp(b)); const w = t.reduce((s, e) => s + e[0], 0), m = t.reduce((s, e) => s + e[0] * xp(e[1]), 0) / w, mean = () => xp(out.flat()) / out.length;
  while (out.length > 1 && mean() > m) out.pop(); while (out.length > 1 && mean() < m * .9) out.shift();
  const k = t.length; t.forEach(e => e[0] *= k); t.push(...out.map(g => [w, g]));
}
// What a Rogue can steal: a fixed item from each boss, otherwise by level [below level, items].
export const STEAL = { corvane: 4, brinejaw: 2, bogmaw: 4, mourne: 10, solgarr: 3, rimewarden: 3, hourwyrm: 3, thalassa: 3, nyxathor: 3, mourne2: 6, solgarr2: 6, thalassa2: 2, nyxathor2: 3, odile: 3 };
export const STEALS = [[10, [1, 1, 5]], [20, [1, 5, 9, 4]], [30, [2, 4, 5, 10]], [99, [2, 2, 4, 6]]];
// Shops: item ids per town and kind. A bed costs less than a Tent, which is 90 gold. late: [flag, kind, ids] is stock that arrives after a dungeon, so that no chest repeats the shop.
export const SHOPS = {
  vesper: { inn: 20, weapon: [100, 101, 102, 103, 104, 105, 106, 107, 108], armour: [200, 201, 202, 300, 350, 203, 204, 205], item: [1, 4, 15, 5, 7, 6, 12, 14], white: [0, 1, 16, 2, 3], black: [20, 21, 22, 23, 24] },
  saltmere: { inn: 40, weapon: [104, 105, 106, 107, 108, 109, 110, 111], armour: [203, 204, 205, 301, 351, 352, 353], item: [1, 4, 15, 5, 6, 7, 8, 9, 11, 12, 14], white: [16, 2, 3, 4, 5], black: [23, 24, 25, 26, 27] },
  fennick: { inn: 60, weapon: [109, 110, 111, 112, 113, 114], armour: [206, 207, 208, 301, 351, 352, 353], item: [1, 4, 15, 16, 5, 6, 7, 11, 14], white: [4, 5], black: [25, 26, 27] },
  delver: { inn: 60, weapon: [110, 112, 114, 115], armour: [206, 301, 302, 400, 401], item: [1, 2, 15, 5, 9, 11] },
  harrowgate: { inn: 70, weapon: [115, 116, 117, 118, 119], armour: [206, 207, 208, 209, 210, 211, 302, 400, 401, 402], item: [1, 2, 4, 15, 17, 18, 5, 6, 7, 9, 11, 12, 14], white: [6, 7], black: [28, 29] },
  lumen: { inn: 75, weapon: [118, 120, 121, 124, 125], armour: [209, 210, 211, 354, 355, 402, 403, 404], item: [2, 4, 15, 18, 5, 6, 7, 10, 11, 12, 14], white: [6, 7, 8, 9], black: [28, 29, 30, 31, 32] },
  frosthollow: { inn: 80, weapon: [120, 121, 122, 123, 124, 125], late: [['skystone', 'armour', [212, 213]]], armour: [214, 303, 354, 355], item: [2, 4, 18, 5, 6, 7, 10, 11, 12, 14], white: [10, 11], black: [33, 34] },
  cloudrest: { inn: 85, late: [['promoted', 'armour', [405]], ['dawn', 'armour', [215, 216, 217]], ['midnight', 'weapon', [131, 135]], ['midnight', 'armour', [304]]], weapon: [126, 127, 128, 129, 130, 132, 133, 134], armour: [356, 357], item: [2, 3, 4, 16, 17, 18, 5, 6, 7, 10, 11, 12, 14], white: [10, 11, 12, 13, 14, 15], black: [33, 34, 35, 36, 37, 38] },
  void: { item: [2, 3, 4, 18, 5, 6, 10, 14] },
};
export const spellPrice = id => [0, 80, 200, 500, 1200, 2400, 5000, 9000, 16000][SPELLS[id].lv];
