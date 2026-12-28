// People, dialogue and events. Text is data. A talk entry is either a string or [condition, string].
// Conditions: 'flag', '!flag', joined with '&'. The first match wins.
import { say, yesNo, toast, wait, fadeTo, shake, choose } from './ui.js';
import { Audio } from './audio.js';

export const cond = (G, c) => !c || c.split('&').every(k => k[0] == '!' ? !G.flags[k.slice(1)] : !!G.flags[k]);
// Sprite rows in the character sheet
const S = { king: 12, guard: 13, odile: 14, wren: 15, man: 16, woman: 17, old: 18, granny: 19, kid: 20, merchant: 21, sage: 22, delver: 23, pirate: 24, bard: 25, corvane: 26, cat: 27, marsh: 28, snow: 29, rat: 30, shade: 31 };
const n = (x, y, s, t, o = {}) => ({ x, y, s: S[s], t, ...o });
const mv = { mv: 1 };

export const NPCS = {
  castle: [
    n(15, 3, 'king', [
      ['ended', 'King Aldous: Listen to that! Nine bells, then ten. I have never been so happy to be late for supper.'],
      ['betrayed', "King Aldous: Odile has taken the four Hours to the Old Observatory. My own clockwright... You must stop her. Go well prepared."],
      ['midnight', 'King Aldous: All four Hours! Take them to Odile at once.'],
      ['corvane', "King Aldous: The pass to the east is open. Win back the Hours, and our sun will move again."],
      [0, "King Aldous: You carry stopped watches, all four of you. Then the old verse is true.|King Aldous: Only my clockwright, Odile, knows why the sun stands still. And Captain Corvane, my own champion, has dragged her off to the Old Observatory.|King Aldous: Bring her back. The Observatory is north-east of here. Vesper, to the south-west, has what you need."],
    ], { f: 'king' }),
    n(12, 5, 'guard', [['betrayed', 'Guard: We saw the Captain take her. We never asked him why.'], ['corvane', 'Guard: Captain Corvane is dead? He taught me how to hold a sword.'], [0, 'Guard: Captain Corvane was the best of us. Why would he do this?']]),
    n(19, 5, 'guard', [['midnight', 'Guard: Light, dark, light, dark. My eyes hurt. It is wonderful.'], ['dusk', 'Guard: The light outside has changed! Did you do that?'], [0, 'Guard: Equip what you buy. A sword in a bag has never won a fight.']]),
    n(27, 4, 'odile', [
      ['corvane&!met', "Odile: You came for me. Thank you, truly. This is my daughter, Wren.|Odile: She fell ill last autumn. The doctors gave her until midnight. And then... there was no midnight.|Odile: She has slept ever since. Bring me the four Hours, and I promise you: I will put everything right."],
      ['midnight', "Odile: You have them. All four. I can hear them ticking from here.|Odile: Do you know how long I have waited? No. Nobody does. That is rather the point."],
      ['dawn', 'Odile: Midnight hides at the top of the Clock Tower, in the eastern desert. Bring it to me quickly.'],
      ['noon', 'Odile: Dawn was carried under the sea. You will need air. The people of Cloudrest once made bells for that.'],
      ['dusk', 'Odile: Noon burns in Mount Cinder, in the south-east. The sages of Lumen know the river that leads there.'],
      [0, 'Odile: Begin with Dusk. It lies in the Long Barrow, on the western continent. You need a ship.'],
    ], { if: 'corvane&!betrayed', f: 'odile', d: 'right' }),
    n(28, 3, 'wren', [[0, 'The girl sleeps. Her lips are blue. She has not breathed in all the time that you watched. But she is not dead, either.']], { if: 'corvane&!betrayed', d: 'down' }),
    n(28, 3, 'wren', 'Wren: Mama says that I slept through a whole winter. I had such a long dream. Somebody was ticking.', { if: 'ended', d: 'down' }),
    n(3, 4, 'sage', [['journal', 'Librarian: Read the Captain\'s journal. Read the last page twice.'], ['noon', 'Librarian: The guards found this behind a loose stone in the Captain\'s room. It is his journal. I think that you should have it.'], [0, 'Librarian: "When the clock stands still, four shall come with watches that do not turn." It never says what they do afterwards. Poor work, for a prophecy.']], { f: 'librarian' }),
    n(23, 16, 'woman', [['betrayed', "Maid: Captain Corvane's bed is still made. I never had the heart to strip it."], [0, "Maid: This was Captain Corvane's room. He used to write here every night, until the nights stopped."]], mv),
    n(6, 10, 'old', [['key', 'Steward: So that is where the Winding Key went! Do take what you need. The King will not count the chests.'], [0, 'Steward: The treasury has a clock lock. It opens to the Winding Key, and I have lost it. I last had it on a visit to Lumen.']]),
    n(26, 11, 'bard', [['ended', 'Bard: I shall need a new last verse.'], [0, 'Bard: Dusk for the dying, and Noon for the strong. Dawn for the healer, and Midnight for song.|Bard: That is no idle rhyme. Once you hold an Hour, it will shine over your battles too. Watch the dial.']], mv),
    n(12, 21, 'guard', 'Guard: Hold Shift, or the B button, to run. The King prefers that you do not run indoors.', {}),
    n(20, 21, 'kid', [['midnight', 'Child: I stayed up until MIDNIGHT!'], [0, 'Child: It has been bedtime for a hundred days, and nobody can prove it.']], mv),
  ],
  vesper: [
    n(17, 16, 'rat', [['r_vesper', 'Pip: Fresh from the wall!'], [0, "Pip: Squeak! Do not stamp. I am the post.|Pip: The bells have stopped, but we still talk. Wall to wall, rat to rat, hole to hole. No tower. No wire. No king in the middle.|Pip: Each of us passes a letter on, and only the one it is meant for can read it. That is ratspeak."]], { f: 'rat' }),
    n(14, 15, 'old', [['corvane', 'Elder: The King opened the eastern pass. Past it lies Saltmere, the harbour town.'], [0, 'Elder: Welcome to Vesper. We were a town for evening walks. Now we are nothing else.']], mv),
    n(9, 9, 'woman', 'Woman: You can save from the menu in a town, or on the open road. In a dungeon, look for a clock altar.', mv),
    n(18, 13, 'man', 'Man: Buy your magic in the shops. White for mending, black for burning. A Spellblade can read a little of both.', mv),
    n(10, 14, 'kid', [['noon', 'Boy: My shadow is back! I missed him.'], [0, 'Boy: My shadow never moves now. I think he is dead.']], mv),
    n(20, 21, 'granny', [['ended', 'Granny: The bread rose this morning. MORNING, dear! Do you hear me?'], [0, 'Granny: Bread will not rise and hens will not lay. How long is a day, when it is not?']]),
    n(8, 16, 'cat', 'Cat: Mrrow. (It is waiting for the same patch of sun as yesterday.)', mv),
    n(17, 7, 'guard', 'Watchman: Buy one upgrade before you go. The clock altar inside the Observatory heals you.'),
  ],
  observatory: [],
  saltmere: [
    n(21, 20, 'rat', [['r_saltmere', 'Barnacle: Fresh from the wall!'], [0, "Barnacle: Squeak. This hole smells of rope. The signal is good, though.|Barnacle: When the harbour closed, the traders asked how we still had news. We said: we never needed the harbour."]], { f: 'rat' }),
    n(5, 12, 'pirate', [['ship', "Pirate: No hard feelings? The Captain's jaw will tick for a week."], [0, "Pirate: This harbour belongs to Captain Brinejaw. So does that ship. So do your boots, if he asks."]], { d: 'right' }),
    n(6, 16, 'pirate', [['ship', "Capt. Brinejaw: She's called the Second Wind. Treat her well. She pulls to the left.|Capt. Brinejaw: Mind you, there is no way out of this sea. The canal is blocked with rock."], [0, "Capt. Brinejaw: Har! Land-folk, with little broken watches! Mine works. I swallowed it.|Capt. Brinejaw: You want the ship? Then come and take her!"]], { f: 'brinejaw', d: 'right' }),
    n(18, 13, 'woman', [['ship', 'Woman: You beat Brinejaw? Then my husband can fish again!'], [0, 'Woman: The pirates came when the tide stopped. No tide, no trade. No trade, no guards.']], mv),
    n(20, 7, 'old', 'Sailor: Walk onto the ship to board her. Sail to any shore and step off. Simple as falling.', mv),
    n(22, 14, 'man', "Man: The delvers live down the coast, at the end of the road. They dig. They do not chat.", mv),
    n(12, 21, 'kid', 'Girl: Lightning is the best against things that swim. Everybody knows that.', mv),
    n(17, 22, 'merchant', 'Merchant: Fennick lies across the bay, in the marsh. Good people. Damp people. Bring Remedies.', mv),
  ],
  fennick: [
    n(9, 17, 'rat', [['r_fennick', 'Hopper: Fresh from the wall!'], [0, "Hopper: Squeak! Mind the wet. My cousin carried one letter across this whole marsh. Nine hops, dry as toast."]], { f: 'rat' }),
    n(14, 13, 'marsh', [['mainspring', 'Reeve: Bogmaw is dead? Then the water may clear. Bless you.'], [0, 'Reeve: Bogmaw lives in Mire Cave, a short walk west of here. It eats anything that shines.|Reeve: It swallowed a cart of brass from the delvers, wheels and all.']], mv),
    n(9, 10, 'marsh', 'Fennick man: The marsh rots because nothing dries. Nothing dries because there is no noon.', mv),
    n(17, 9, 'granny', "Granny: Toads and lizards hate the cold. Bogmaw burns well, too. Don't ask how I know.", mv),
    n(16, 14, 'kid', [['gerald', 'Child: You FOUGHT Gerald? He says that he let you win.'], [0, 'Child: I named a slime. His name is Gerald. Please do not fight Gerald.']], mv),
    n(23, 13, 'cat', [['gerald', 'Gerald: Blorp. (He has forgiven you.)'], [0, 'Gerald: Blorp.']], { f: 'gerald', mon: 'slime' }),
    n(10, 20, 'marsh', [['canal', 'Fisher: I heard the boom from here! Is the canal open?'], [0, 'Fisher: A wider sea lies to the south. We used to sail it, before the rocks came down.']], mv),
  ],
  mire: [],
  delver: [
    n(0, 0, 'rat', [['r_delver', 'Tunnel: Fresh from the wall!'], [0, "Tunnel: Squeak! We dug first, you know. The delvers only made it wider."]], { near: 28, f: 'rat' }),
    n(0, 0, 'delver', [
      ['canal', 'Foreman Grubb: She drills like a dream! The canal is open. Sail south, then west for the Barrow, or east for Lumen.'],
      ['mainspring', "Foreman Grubb: That's it! That's her mainspring! It smells of toad. Stand back, all of you!"],
      [0, 'Foreman Grubb: See this drill? Biggest in the world. It could open the canal in one breath.|Foreman Grubb: But the mainspring went to Fennick for repair, and something in the marsh ate the cart. No spring, no drill. No drill, no canal.'],
    ], { near: 45, f: 'grubb' }),
    n(0, 0, 'delver', 'Delver: Watches stopped, lamps still burn. So we count lamps. It is forty lamps past Tuesday.', { near: 22, mv: 1 }),
    n(11, 8, 'delver', 'Delver: We built the Clock Tower, you know. Our great-grandfathers. Ugly job. Too much sky.', { mv: 1 }),
    n(0, 0, 'merchant', 'Delver Trader: Steel and rings, straight from the forge.', { near: 34, shop: 'weapon' }),
    n(0, 0, 'merchant', 'Delver Trader: Plate, shields, rings that work. No refunds.', { near: 38, shop: 'armour' }),
    n(0, 0, 'merchant', 'Delver Trader: Flasks! Handle with care. Or do not. It is your face.', { near: 58, shop: 'item' }),
    n(0, 0, 'woman', 'Bunk Keeper: Beds are short, but clean.', { near: 64, shop: 'inn' }),
  ],
  harrowgate: [
    n(17, 9, 'rat', [['r_harrowgate', 'Hush: Fresh from the wall!'], [0, "Hush: ...squeak. The dead cannot read our letters either. They have tried."]], { f: 'rat' }),
    n(14, 14, 'old', [['dusk', 'Sexton: The dead lie down again. I had forgotten how quiet a graveyard should be.'], [0, 'Sexton: The Long Barrow is south of here, in the dead wood. A queen is buried there. She got up.|Sexton: Her name is Mourne. Fire and holy light, friends. Fire and holy light.']], mv),
    n(18, 13, 'woman', [['dusk', 'Woman: Look at that sky. Red and gold. We used to sit on the wall for this.'], [0, 'Woman: The dead do not know that they are dead. Nobody rang the evening bell for them.']], mv),
    n(10, 10, 'man', 'Man: In the old days, one Warden watched over each Hour. They were not fiends then. Something was asked of them.', mv),
    n(21, 21, 'kid', "Child: I'm not scared. YOU'RE scared.", mv),
    n(13, 8, 'guard', 'Guard: Bone Knights, mummies, wraiths. A Rouse spell or a Phoenix Ash has saved many a party down there.'),
  ],
  barrow: [],
  lumen: [
    n(22, 18, 'rat', [['r_lumen', 'Cipher: Fresh from the wall!'], [0, "Cipher: Squeak. The sages asked me to translate ratspeak for them. I said: if I could read it for you, it would not be ratspeak."]], { f: 'rat' }),
    n(16, 13, 'sage', [
      ['noon&!skystone', 'Sage Ione: Noon is free! Now the sky. A Skystone lies in Frostfang, in the far north. Take it to the ruined skyport in the desert, north-east of here.'],
      ['skystone', 'Sage Ione: With an airship you can reach places that no road reaches: Cloudrest in the south-west, and the Citadel in the north-east.'],
      ['dusk&!boat', "Sage Ione: You carry the Hour of Dusk! Then take our Reed Boat. The river south-east of here leads into Mount Cinder.|Sage Ione: And here, a Winding Key. A forgetful steward left it at breakfast. It opens every clock lock."],
      ['boat', 'Sage Ione: Walk onto the river to use the boat. Mount Cinder is upstream. Ice will serve you better than courage.'],
      [0, 'Sage Ione: You seek the Hours? Win Dusk first, in the west, and come back to us.'],
    ], { f: 'ione' }),
    n(12, 12, 'sage', "Sage: There are twelve hours on a dial. And yet the oldest texts speak of a thirteenth. An hour that belongs to nobody.", mv),
    n(20, 12, 'sage', [['journal', "Sage: Corvane wrote to us, near the end. He asked if a clock could be stopped out of love. We did not know how to answer."], [0, 'Sage: A Fiend is only a Warden that has waited too long.']], mv),
    n(14, 18, 'sage', 'Sage: When midnight shines on a battle, spells cost half. A wise mage waits for it.', mv),
    n(19, 18, 'woman', 'Woman: Time does not pass here, so I have read every book twice. The second time they were shorter.', mv),
  ],
  cinder: [],
  frosthollow: [
    n(11, 18, 'rat', [['r_frosthollow', 'Drift: Fresh from the wall!'], [0, "Drift: S-squeak. Long gaps between holes up here. We shout, and the hills carry it. Slow, but it always arrives."]], { f: 'rat' }),
    n(14, 14, 'snow', [['skystone', 'Trapper: You broke the Warden? Then the snow will melt one day. Imagine. Mud!'], [0, 'Trapper: Frostfang is north-east, between the peaks. A Warden of rime guards a stone that falls upwards.']], mv),
    n(10, 11, 'snow', 'Woman: Our ice never melts and never grows. The children skate on the same scratches.', mv),
    n(17, 13, 'kid', 'Child: Fire! Fire! Fire! ...That is my advice.', mv),
    n(16, 19, 'old', [['airship', 'Old Pilot: I saw you fly over! I wept like a baby, and my beard froze.'], [0, 'Old Pilot: I flew the Skylark, once. She sleeps under the sand at the skyport, in the eastern desert. She only needs a Skystone.']]),
  ],
  frostfang: [],
  cloudrest: [
    n(17, 17, 'rat', [['r_cloudrest', 'Zephyr: Fresh from the wall!'], [0, "Zephyr: Squeak! The highest hole in the world. From up here one squeak goes a very long way."]], { f: 'rat' }),
    n(15, 14, 'sage', [
      ['airbell', 'Abbess Sael: The Air Bell will hold your breath for you. The temple spire stands in the sea, straight east of here. Sail to it.'],
      [0, 'Abbess Sael: Visitors! We have had none since the sky stopped. You hold Dusk and Noon, and you look for Dawn.|Abbess Sael: Then you must walk under the sea. Take this Air Bell. It holds one long breath, for four.'],
    ], { f: 'sael' }),
    n(11, 12, 'man', [['promoted', 'Pilgrim: You have the look. The Hourwyrm changed you.'], [0, 'Pilgrim: The Citadel of Trials stands in the north-east, in a ring of mountains. An old dragon tests those who are ready. They come back... more.']], mv),
    n(19, 13, 'woman', "Woman: Our smiths sell steel to anyone. Our scribes keep the greatest spells for those who passed the Trials.", mv),
    n(12, 18, 'granny', [['journal', 'Nun: A mother stood here, on the day before the sun stopped. She asked us how one bargains with midnight. We told her that one does not.'], [0, 'Nun: A mother stood here once, and asked us how one bargains with midnight. I still see her face.']]),
    n(18, 20, 'cat', 'Cat: Prrrp. (It has seen the edge of the sky, and was not impressed.)', mv),
  ],
  trial: [], sunken: [], tower: [],
  void: [
    n(0, 0, 'shade', [
      ['oath', 'Shade of Corvane: Go. End it gently, if you can.'],
      [0, "Shade of Corvane: You. I hoped that you would come, and I hoped that you would not.|Shade of Corvane: I found her work, and I took her away by force. I told nobody why. That was my mistake.|Shade of Corvane: She is not wicked. She counted one minute too many. Here. My oath, and my sword. They are the same thing."],
    ], { fl: 0, near: 14, f: 'oath' }),
    n(0, 0, 'rat', 'Thirteen: Squeak. There is a hole even here. Letters I carry for nothing. The rest has a price.', { fl: 2, near: 5, shop: 'item' }),
    n(0, 0, 'wren', 'Wren: You are in my dream too? It is so loud here. Please tell Mama that she can stop now. I am not afraid of the dark.', { fl: 4, near: 12 }),
  ],
};

const hourNames = { mourne: ['dusk', 55, 'Dusk'], solgarr: ['noon', 56, 'Noon'], thalassa: ['dawn', 57, 'Dawn'], nyxathor: ['midnight', 58, 'Midnight'] };
const HOUR_IDX = { dusk: 0, noon: 1, dawn: 2, midnight: 3 };
const BOSS = {
  corvane: { pre: "Corvane: Stop there. You do not understand what she is.|Odile: Help me! He has lost his mind!|Corvane: If you give her what she wants, there will never be another morning. Turn back!|Corvane: ...No. Then forgive me.", post: "Corvane: Strong... Good. Then listen. Ask her... what time it is... for the child...|Corvane falls silent. The watch in his hand has stopped, too.|Odile: Is he...? He was a good man, once. Grief makes us do such foolish things.|Odile: And your watches... they are awake? Come. The King must hear of this." },
  bogmaw: { pre: 'The floor of the cave blinks.|Bogmaw: SHINY.', post: 'The Bogmaw bursts like a wet drum. Among the brass and bones you find a Mainspring, as tall as a child.' },
  mourne: { pre: 'Mourne: Hush. My people are sleeping. They have waited so long for the evening bell.|Mourne: We did not steal the Hours. She brought them to us. She said: "Hide this. Only for a little while."|Mourne: And I have grown so very fond of the dark.', post: 'Mourne: Ah... There it is. The last light. I had forgotten that it ends...' },
  solgarr: { pre: 'Solgarr: WHO CASTS A SHADOW IN MY HALL? NOTHING HERE HAS A SHADOW!|Solgarr: A woman came, weeping, and put the Noon into my mouth. IT BURNS. IT HAS NEVER STOPPED BURNING!', post: 'Solgarr: Cool... It is... cool. Thank you, little shadows.' },
  rimewarden: { pre: 'The ice has a face. The clock in its chest has frozen at one minute to twelve.|Rimewarden: NOT... YET. SHE SAID... NOT YET.', post: 'The colossus cracks from side to side. A pale stone drifts up out of its chest and bumps against the ceiling. You catch it by the string.' },
  hourwyrm: { pre: 'Hourwyrm: I have slept around this dial since the first day. Many ask me for strength.|Hourwyrm: Strength is only time, well used. Show me how you have used yours.', post: 'Hourwyrm: Well used, indeed! Then be, today, what you would have become.' },
  thalassa: { pre: 'Thalassa: Sing with me. Everybody down here sings.|Thalassa: She gave me the Dawn, because it was too beautiful to look at. "My daughter will not see it," she said. "So nobody shall."', post: 'Thalassa: Oh... The water is turning pink. Is it morning? I should let them sleep... I should let them wake...' },
  nyxathor: { pre: 'Nyxathor: I AM THE KEEPER OF THE LAST STROKE. FOR ONE CHILD I HAVE HELD IT BACK.|Nyxathor: YOU THINK MIDNIGHT CRUEL. IT IS ONLY THE DOOR THROUGH WHICH TOMORROW COMES.|Nyxathor: SHE WILL NOT THANK YOU. COME, THEN.', post: 'Nyxathor: THE STROKE FALLS TO YOU NOW. DO NOT LET HER HAVE ALL FOUR... CHILDREN...|But the wind takes the last words away.' },
  odile: { pre: "Odile: So you followed me. Look at it! The Thirteenth Hour. It never strikes. It never ends.|Odile: She was seven years old. They told me: \"She will not live past midnight.\" So I took midnight away. What would you have done?|Odile: The world can sleep for ever, if she sleeps too. It is not a cruel dream. Is it?|Odile: ...Please do not answer that.", post: "Odile: No. No! One more minute! The hands... I can still hold the hands...|The great clock takes her in its arms, and begins to move." },
  thirteenth: { pre: 'All the clocks of the world strike at once. They strike thirteen.', post: '' },
};
const ECHO = [['mourne2', 'dusk'], ['solgarr2', 'noon'], ['thalassa2', 'dawn'], ['nyxathor2', 'midnight']];

export const objective = G => {
  const f = G.flags;
  return f.ended ? 'The clock runs. Thank you for playing.' : f.betrayed ? 'Follow Odile, beneath the Old Observatory.' : f.midnight ? 'Take the four Hours to Odile, in the castle.'
    : f.dusk && f.noon && f.dawn ? 'Midnight: the Clock Tower, eastern desert.' : f.airbell && !f.dawn ? 'Dawn: the Sunken Temple, in the southern sea.'
      : f.airship && !f.airbell ? 'Fly to Cloudrest, south-western mountains.' : f.skystone && !f.airship ? 'Take the Skystone to the desert skyport.' : f.noon && !f.skystone ? 'Find the Skystone, in the far north-west.'
        : f.boat && !f.noon ? 'Noon: take the Reed Boat to Mount Cinder.' : f.dusk && !f.boat ? 'Speak with the sages of Lumen, south-east.' : f.canal ? 'Dusk: the Long Barrow, in the far west.'
          : f.mainspring ? 'Take the Mainspring to Foreman Grubb.' : f.grubb ? 'Find the Mainspring near Fennick.' : f.ship ? 'Ask the delvers about the blocked canal.' : f.met ? 'Find a ship in Saltmere, past the east pass.' : f.corvane ? 'Speak with Odile, in her workshop.' : f.quest ? 'Rescue Odile from the Old Observatory.' : 'Speak with King Aldous.';
};

// Story steps. F is the field API: { G, give, battle, warp, refresh, heal, autosave, promote, ending, bell }
export const EVENTS = {
  async king(F) { const G = F.G; if (!G.flags.quest) { G.flags.quest = 1; G.gold += 400; Audio.sfx('buy'); await toast('Received 400 gold.'); } },
  async odile(F) {
    const G = F.G; if (G.flags.corvane) G.flags.met = 1; if (!G.flags.midnight) return;
    Audio.music('odile');
    await say(G.flags.journal ? "You tell Odile that you have read the Captain's journal.|Odile: Then you know. It makes no difference. The Hours know my hand. They come when I call." : "Odile: Put them here, on the bench. Dusk. Noon. Dawn. Midnight. Oh, they are lovely.");
    if (!(await yesNo('Give Odile the Hours?'))) {
      await say("Odile: ...So you know.|Odile: Please. She is seven.");
      if (!(await yesNo('Give Odile the Hours?', true))) G.flags.kept = 1;
    }
    shake.v = 8; Audio.sfx('bell'); await wait(50); await F.scene('betrayal');
    if (G.flags.kept) await say("She calls, and the Hours fly to her. Then Midnight turns back to you.|Odile: No. Give it to me!|Odile: Then I will stop the clock myself. Wren, my darling. Not one more minute.");
    else     await say("Odile: They took her future and called it \"time\". So I shall build an hour which nobody can take.|Odile: Thank you, my dears. I could not have fought the Wardens alone. " + (G.flags.journal ? "Corvane tried to stop me. You brought them home." : "Corvane guessed. You did not.") + "|Odile: Wren, my darling. Not one more minute. Not ever.");
    Audio.sfx('dark'); await fadeTo(1, 30, '#fff'); F.scene('', 1); G.flags.betrayed = 1; F.refresh(); await wait(30); await fadeTo(0, 30, '#fff');
    await say((G.flags.kept ? "She is gone. The bed is empty. Outside, three lights go out.|" : "She is gone. The bed is empty. Outside, all four lights go out.|") + "Your watches have begun to run, backwards. They pull towards the Observatory."); Audio.music('castle');
  },
  async librarian(F) { const G = F.G; if (G.flags.noon && !G.flags.journal) { G.flags.journal = 1; await F.give(59); await say("You open the journal at the last page.|Corvane's Journal: \"She has moved the pendulum again. I asked her what time it was. She said: one minute to. It is ALWAYS one minute to.\"|Corvane's Journal: \"The Fiends did not steal the Hours. She gave the Hours away. When she calls them back, no one will ever wake.\"|Corvane's Journal: \"I will take her far from here. They will hate me for it. So be it.\""); } },
  async brinejaw(F) {
    const G = F.G; if (G.flags.ship || !(await yesNo('Fight Captain Brinejaw for the ship?'))) return;
    if (await F.battle(['pirate', 'brinejaw', 'pirate'], { boss: 1, bg: 'sea', music: 'boss' }) != 'win') return;
    G.flags.ship = 1; G.ship = F.dock(); await say("Capt. Brinejaw: Mercy! Mercy! My jaw has come unwound!|Capt. Brinejaw: Take her, then. The Second Wind. She is moored just outside the town."); Audio.sfx('ship_horn'); await toast('You have won a ship!');
  },
  async grubb(F) {
    const G = F.G; if (G.flags.canal) return; if (!G.flags.mainspring) { G.flags.grubb = 1; return; }
    G.flags.canal = 1; delete G.inv[51]; await wait(20); for (let i = 0; i < 3; i++) { Audio.sfx('boom'); shake.v = 10; await wait(45); }
    F.openCanal(); await say('Foreman Grubb: Ha HA! Straight through to the ocean! Did you feel that one?'); await toast('The canal to the ocean is open.');
  },
  async ione(F) { const G = F.G; if (G.flags.dusk && !G.flags.boat) { G.flags.boat = 1; G.flags.key = 1; await F.give(52); await F.give(60); } },
  async sael(F) { const G = F.G; if (!G.flags.airbell) { G.flags.airbell = 1; await F.give(54); } },
  // The Whisker Relay: a hidden courier network. A rat that you have met repeats the current goal.
  async rat(F) {
    const G = F.G, k = 'r_' + G.map, all = ['vesper', 'saltmere', 'delver', 'fennick', 'harrowgate', 'lumen', 'frosthollow', 'cloudrest'];
    if (!G.flags[k]) { G.flags[k] = 1; const c = all.filter(t => G.flags['r_' + t]).length; Audio.sfx('confirm'); await toast(`Whisker Relay: ${c} of 8 holes joined.`); }
    else await say('The letter reads: "' + objective(G) + '"');
    if (!G.flags.relay && all.every(t => G.flags['r_' + t])) { G.flags.relay = 1; await say('The rat stands very straight. From inside the wall you hear eight small voices, one after another.|Every hole is joined! The relay would like you to have this. It is the best thing that we own.'); await F.give(408); }
  },
  async gerald(F) {
    const G = F.G; if (G.flags.gerald || !G.flags.promoted || !(await yesNo('Gerald looks at you with great calm. The child asked you not to fight him. Fight Gerald?', true))) return;
    if (await F.battle(['gerald'], { boss: 1, music: 'boss', bg: 'marsh' }) != 'win') return;
    G.flags.gerald = 1; await say('Gerald: Blorp!|Gerald takes off his crown. You had not noticed the crown. He wants you to have it.'); await F.give(409); F.autosave();
  },
  async oath(F) { const G = F.G; if (!G.flags.oath) { G.flags.oath = 1; await F.give(136); } },
  // The first altar wakes the watch that rewinds battles, before the first boss.
  async watch(F) { if (F.G.inv[50]) return; await say('One of your stopped watches ticks once, backwards.'); await F.give(50); },
  // Boss at the end of a dungeon.
  async boss(F, id) {
    const G = F.G, d = BOSS[id];
    if (!(await yesNoBoss(F, id))) return false;
    await this.watch(F);
    await say(d.pre);
    const fiend = !!hourNames[id];
    if (await F.battle([id], { boss: 1, music: id == 'odile' ? 'odile' : fiend ? 'fiend' : 'boss' }) != 'win') return true;
    if (id == 'odile') {
      await say(d.post); await say(BOSS.thirteenth.pre); Audio.sfx('bell'); shake.v = 14; await wait(60);
      F.halfHeal(); await toast('The party recovers.');
      if (await F.battle(['thirteenth'], { boss: 1, music: 'final', keepRewind: 1 }) != 'win') return true;
      G.flags.ended = 1; await F.ending(); return true;
    }
    G.flags[id] = 1; if (id == 'corvane') await F.scene('corvane'); await say(d.post);
    if (id == 'corvane') { await fadeTo(1, 30); F.scene('', 1); await F.warp('castle', 0, [15, 6, 'up']); await fadeTo(0, 30); await say("King Aldous: Odile! Safe! And Corvane...? We shall speak of him another day.|Odile: Majesty, four Fiends have taken the Hours: Dusk, Noon, Dawn and Midnight. If these four bring them to me, I can start the clock again.|King Aldous: Then open the eastern pass!"); F.heal(); await toast('HP and MP restored.'); }
    if (id == 'bogmaw') { G.flags.mainspring = 1; await F.give(51); await F.leave(); }
    if (id == 'rimewarden') { G.flags.skystone = 1; await F.give(53); await F.leave(); }
    if (id == 'hourwyrm') { G.flags.promoted = 1; await F.promote(); await F.leave(); }
    if (fiend) {
      const [fl, it, name] = hourNames[id]; await fadeTo(1, 40, '#fff'); await F.scene(fl); G.flags[fl] = 1; G.hours.push(HOUR_IDX[fl]); F.warpOut(); Audio.jingle('hour'); await wait(60); await fadeTo(0, 50, '#fff');
      await F.give(it, true); await say(`The Hour of ${name} is free.`);
      if (fl == 'midnight') await say('The sky turns, for the first time in a hundred days.');
      await F.scene();
    }
    F.autosave(); return true;
  },
  // Echoes of the Fiends guard the stairs of the last dungeon.
  async echo(F, floor) { const [id, f] = ECHO[floor], k = 'echo' + floor; if (F.G.flags[k]) return true; await say(`An echo of the ${{ dusk: 'Fiend of Dusk', noon: 'Fiend of Noon', dawn: 'Fiend of Dawn', midnight: 'Fiend of Midnight' }[f]} bars the stairs.`); if (await F.battle([id], { boss: 1, music: 'fiend' }) != 'win') return false; F.G.flags[k] = 1; return true; },
};
async function yesNoBoss(F, id) { return await yesNo(id == 'odile' ? 'Odile stands before the great clock. There is no way back. Go on?' : 'Something waits here. Go on?'); }

export const PROLOGUE = ["The world of Aevum was turned by four Hours: Dawn, Noon, Dusk, and Midnight.", "One quiet evening the sun touched the hills, and stopped.", "No night came. No morning. Bread would not rise. Fires burned, but gave no warmth. Children did not grow.", "On the hundredth day of that same evening, four travellers came to the gates of Vesperhold.", "Each of them carried a watch that had stopped at the same minute."];
export const EPILOGUE = [
  "Odile: ...What time is it?", "The great clock comes apart, slowly, like a held breath.",
  "Wren: Mama? You look tired. Have you been working all night?", "Odile: Yes, little bird. Such a long night. I am sorry.", "Wren: It's all right. Is it morning yet?",
  "Odile looks at the four of you. Then she takes her daughter's hand, and lets go of the pendulum.", "Odile: One minute more, my love. And then it is.",
  "Midnight strikes. Twelve times. And not once more.",
];
export const EPILOGUE2 = ["The doctors had said that Wren would not live past midnight.", "But that midnight was a hundred days late, and the fever had not waited for it.", "She woke at dawn, and asked for bread.", "Odile never built another clock. She kept a garden, where time is slower, and quite honest.", "In Saltmere the tide came in. In Fennick the washing dried. In Harrowgate they rang the evening bell.", "A sword hangs in the hall of Vesperhold now, above a name: CORVANE, WHO KNEW THE HOUR.", "And four travellers walked on, with four old watches.", "They keep perfect time."];
export const EPILOGUE_K = [
  "Odile: ...What time is it?", "You put the Hour of Midnight in her hand.",
  "Wren: Mama? You look tired. Have you been working all night?", "Odile: Yes, little bird. Go back to sleep. I will be right here.",
  "Odile: He tried to tell me. So did you.", "She stops the great clock, and starts the small one beside the bed.",
  "Midnight strikes. Twelve times. And not once more.",
];
export const EPILOGUE2_K = ["One minute past midnight. Odile counted it twice.", "Wren was still breathing. The fever had left her, somewhere in those hundred days.", "Nobody had noticed.", "Odile told the King everything. She hung Corvane's sword in the hall herself.", "In Saltmere the tide came in. In Harrowgate they rang the evening bell.", "And four travellers walked on, with four old watches.", "They keep perfect time."];
