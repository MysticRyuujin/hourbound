// People, dialogue and events. Text is data. A talk entry is either a string or [condition, string].
// Conditions: 'flag', '!flag', joined with '&'. The first match wins.
import { say, yesNo, toast, wait, fadeTo, shake, choose } from './ui.js';
import { Audio } from './audio.js';

// "mail" is true while a letter waits at the rat post.
export const cond = (G, c) => !c || c.split('&').every(k => { const f = k.replace('!', ''), v = f == 'mail' ? post(G) : G.flags[f]; return k[0] == '!' ? !v : !!v; });
// Sprite rows in the character sheet
const S = { king: 12, guard: 13, odile: 14, wren: 15, man: 16, woman: 17, old: 18, granny: 19, kid: 20, merchant: 21, sage: 22, delver: 23, pirate: 24, bard: 25, corvane: 26, cat: 27, marsh: 28, snow: 29, rat: 30, shade: 31 };
const n = (x, y, s, t, o = {}) => ({ x, y, s: S[s], t, ...o });
const mv = { mv: 1 };

export const NPCS = {
  castle: [
    n(15, 3, 'king', [
      ['ended', "King Aldous: Nine bells! Hear that? I've missed supper and I don't care."],
      ['refused', "King Aldous: You kept them? All four? ...Then it was her. All this time.|King Aldous: I gave her the keys to that Observatory myself. Stop her clock. Please."],
      ['betrayed', "King Aldous: She's taken them to the Old Observatory. I gave her the keys to that place myself.|King Aldous: Stop her. Please."],
      ['midnight', "King Aldous: All four? Good lord. Odile's in her workshop. Go on!"],
      ['ship&!grubb&!mainspring', "King Aldous: A ship! Good. The way to the open sea is the canal, at Delver Hold, south of Saltmere. I hear it's full of rock. Ask the delvers."],
      ['corvane&!met', "King Aldous: The east pass is open. But see Odile first. Her workshop's in the north-east corner of the castle."],
      ['corvane', "King Aldous: The east pass is open. Bring the Hours home."],
      [0, "King Aldous: Stopped watches, all four of you. So the verse was right.|King Aldous: If anyone can fix the sun it's Odile, my clockwright. But Captain Corvane has run off with her. My own captain! They're in the Old Observatory, north-east of here.|King Aldous: Get her back. Here, buy what you need. Vesper's just south-west."],
    ], { f: 'king' }),
    n(12, 5, 'guard', [['betrayed', "Guard: We all saw the Captain drag her out. Nobody asked him why."], ['corvane', "Guard: He's dead? He taught me to hold a sword."], [0, "Guard: The Captain's a good man. I don't understand it."]]),
    n(19, 5, 'guard', [['midnight', "Guard: Light, dark, light, dark. My head's killing me."], ['dusk', "Guard: The light's changed out there. Was that you?"], [0, "Guard: Don't forget to equip what you buy."]]),
    n(27, 4, 'odile', [
      ['corvane&!met&!midnight', "Odile: You came all that way for me. Thank you.|Odile: This is Wren, my daughter. She took ill last autumn. The doctors gave her until midnight, and then midnight didn't come.|Odile: She's been asleep ever since. Bring me the four Hours and I can put this right."],
      ['midnight', "Odile: That's all of them. I can hear them ticking from here."],
      ['dusk&noon&dawn', "Odile: Midnight's in the Clock Tower, out in the eastern desert. Please hurry."],
      ['dusk&noon&airbell', "Odile: You have the bell. Dawn's in the Sunken Temple, in the southern sea. Sail to the spire."],
      ['dusk&noon', "Odile: Dawn's under the sea, so you'll need air. Try Cloudrest. They used to make bells for divers."],
      ['dusk', "Odile: Noon's in Mount Cinder, south-east. The sages in Lumen know the river."],
      [0, "Odile: Start with Dusk. It's in the Long Barrow, out west. You'll need a ship."],
    ], { if: 'corvane&!betrayed', f: 'odile', d: 'right' }),
    n(27, 2, 'wren', [['dawn', "The girl isn't breathing. Her forehead's cool. No fever."], ['noon', "The girl isn't breathing. Her forehead's cooler than it was."], [0, "The girl isn't breathing. Her forehead's hot."]], { if: 'corvane&!betrayed', force: 1 }),
    n(28, 3, 'wren', 'Wren: Mama says I slept all winter. I dreamed about a big clock.', { if: 'ended', d: 'down' }),
    n(28, 2, 'odile', [['ended', "Odile: She asked me the time this morning. I had to go and look."], [0, "Odile: I can hear it from here. It's under the Observatory.|Odile: Go on. I'll be here when she wakes."]], { if: 'refused', d: 'left' }),
    n(27, 2, 'wren', "The girl isn't breathing. Her forehead is cool. Odile is holding her hand.", { if: 'refused&!ended', force: 1 }),
    n(3, 4, 'sage', [['ended&journal', "Librarian: I've filed the journal under History. It used to be under Rumour."], ['betrayed&journal', "Librarian: He was right, then. I should have shown the King."], ['journal', "Librarian: Did you read the last page?"], ['noon', "Librarian: The guards found this behind a stone in the Captain's room. It's his journal. I haven't shown the King."], [0, "Librarian: \"When the clock stands still, four shall come with watches that do not turn.\" Rats ate the rest. They say they didn't."]], { f: 'librarian' }),
    n(23, 16, 'woman', [['betrayed', "Maid: I never stripped the Captain's bed. I keep meaning to."], [0, "Maid: That's Captain Corvane's room. He used to sit up all hours, writing."]], mv),
    n(6, 10, 'old', [['unlocked', "Steward: You got it open? Take what you like. If the King asks, it was mice."], ['key', "Steward: That's my key! Well, go on, help yourselves. He never counts it."], [0, "Steward: I've lost the key to the treasury. I know I had it in Lumen, at breakfast."]]),
    n(26, 11, 'bard', [['ended', "Bard: Great. Now I have to rewrite the ending."], [0, "Bard: Dusk for the dying, and Noon for the strong. Dawn for the healer, and Midnight for song.|Bard: It's an old battle rhyme. Win an Hour and it turns up on the dial when you fight."]], mv),
    n(12, 21, 'guard', "Guard: No running in the castle.", {}),
    n(20, 21, 'kid', [['midnight', 'Child: I stayed up until MIDNIGHT!'], [0, "Child: It's still evening, so it's not bedtime."]], mv),
  ],
  vesper: [
    n(17, 16, 'rat', [['r_vesper&mail', 'Pip: Post!'], ['r_vesper', 'Pip: No post!'], [0, "Pip: Squeak! Watch your feet. I'm the post.|Pip: I pass a letter to the next hole, they pass it to the next. We can't read them. Only you can.|Pip: It's called ratspeak. If somebody writes to you, ask at any hole."]], { f: 'rat' }),
    n(14, 15, 'old', [['corvane', "Elder: The east pass is open again. That's the way to Saltmere, if you like fish."], [0, "Elder: People used to come to Vesper for the sunset. We're all sick of it now."]], mv),
    n(9, 9, 'woman', "Woman: You can save in any town, or out on the road. In a cave you'll want a clock altar.", mv),
    n(18, 13, 'man', "Man: I wanted to be a mage. My mother said there's no money in it. Have you seen their prices?", mv),
    n(10, 14, 'kid', [['noon', 'Boy: My shadow moved!'], [0, "Boy: My shadow's stuck."]], mv),
    n(20, 21, 'granny', [['ended', 'Granny: The bread rose! Come and look!'], [0, "Granny: Dough won't rise. Hens won't lay. It's been turnips for a hundred days."]]),
    n(8, 16, 'cat', "Cat: Mrrow. (It's waiting for the sun to move.)", mv),
    n(17, 7, 'guard', [['betrayed&!ended', "Watchman: The Observatory's turning. I've watched it all day. Buildings shouldn't."], ['corvane', "Watchman: The Captain hired me himself. I don't know what to think."], [0, "Watchman: Off to the Observatory? Get a better weapon first. There's an altar inside if you're hurt."]]),
  ],
  observatory: [],
  saltmere: [
    n(21, 20, 'rat', [['r_saltmere&mail', "Barnacle: Here. It's a bit damp."], ['r_saltmere', 'Barnacle: Nothing. Just damp.'], [0, "Barnacle: Squeak. This hole stinks of rope, but it's a good line.|Barnacle: The harbour's shut, so the traders come to me for news now."]], { f: 'rat' }),
    n(5, 12, 'pirate', [['ship', "Pirate: No hard feelings, eh? His jaw's still ticking."], [0, "Pirate: This is Captain Brinejaw's harbour. That's his ship. Keep walking."]], { d: 'right' }),
    n(6, 16, 'pirate', [['canal', "Capt. Brinejaw: So the canal's open. Now she'll go anywhere, if ye pull right."], ['ship', "Capt. Brinejaw: Second Wind, she's called. Pulls to the left.|Capt. Brinejaw: Ye won't get far. The canal's full of rock."], [0, "Capt. Brinejaw: Har! Broken watches! Mine works fine. I swallowed it.|Capt. Brinejaw: Ye want the ship? Come and take her!"]], { f: 'brinejaw', d: 'right' }),
    n(18, 13, 'woman', [['ship', 'Woman: You beat Brinejaw? We can have our boat back!'], [0, 'Woman: The tide stopped, so the boats stopped. Then the pirates moved in.']], mv),
    n(20, 7, 'old', "Sailor: To board her, just walk on. To land, sail up to the shore and step off.", mv),
    n(22, 14, 'man', "Man: The delvers live at the end of the coast road. I sold them a boat once. No idea why they wanted it.", mv),
    n(12, 21, 'kid', "Girl: Lightning's best on things that swim. Dad told me.", mv),
    n(17, 22, 'merchant', "Merchant: Fennick's across the bay, in the marsh. Pack some Remedies.", mv),
  ],
  fennick: [
    n(9, 17, 'rat', [['r_fennick&mail', 'Hopper: Letter! Dry, too.'], ['r_fennick', 'Hopper: No letter. Still dry, though.'], [0, "Hopper: Squeak! Mind the puddle. It's nine hops across this marsh. My cousin did it in eight."]], { f: 'rat' }),
    n(14, 13, 'marsh', [['mainspring', "Reeve: Bogmaw's dead? You're sure? Oh, bless you."], [0, "Reeve: There's a beast called Bogmaw in Mire Cave, west of here. Eats anything shiny.|Reeve: It had a whole cart of brass off the delvers. We never found the driver."]], mv),
    n(9, 10, 'marsh', "Fennick man: No noon, so nothing dries. I've been in wet socks for a hundred days.|Fennick man: The bog in Mire Cave won't swallow you. Wade through it. It only stings.", mv),
    n(17, 9, 'granny', [['bogmaw', "Granny: Bogmaw's dead? Did you find any spoons in it? I'm missing six."], [0, "Granny: Toads and lizards can't take the cold. Bogmaw can't either, and it hates fire."]], mv),
    n(16, 14, 'kid', [['gerald', 'Child: You FOUGHT Gerald? He says he let you win.'], [0, "Child: That slime's called Gerald. Don't fight him."]], mv),
    n(23, 13, 'cat', [['gerald', 'Gerald: Blorp. (He forgives you.)'], [0, 'Gerald: Blorp.']], { f: 'gerald', mon: 'slime' }),
    n(10, 20, 'marsh', [['canal', 'Fisher: I heard the bang from here! Is it open?'], [0, "Fisher: There's open sea south of here. We fished it until the rocks came down."]], mv),
  ],
  mire: [],
  delver: [
    n(0, 0, 'rat', [['r_delver&mail', 'Tunnel: Letter for you.'], ['r_delver', 'Tunnel: Nothing for you.'], [0, "Tunnel: Squeak! This was our tunnel. They just made it bigger."]], { near: 28, f: 'rat' }),
    n(0, 0, 'delver', [
      ['canal', "Foreman Grubb: Canal's open. South to the sea, then west for the Barrow or east for Lumen."],
      ['mainspring', "Foreman Grubb: That's her mainspring! Stinks of toad. Stand back, you lot!"],
      [0, "Foreman Grubb: See that drill? Biggest there is. She'd clear that canal in no time.|Foreman Grubb: But we sent her mainspring to Fennick for mending, and something in the marsh ate the cart."],
    ], { near: 45, f: 'grubb' }),
    n(0, 0, 'delver', "Delver: We go by lamps down here. I've burned forty since the sun stuck.", { near: 22, mv: 1 }),
    n(11, 8, 'delver', "Delver: My great-grandad worked on the Clock Tower. He hated heights.", { mv: 1 }),
    n(0, 0, 'merchant', 'Delver Trader: Steel and rings. Forged here.', { near: 34, shop: 'weapon' }),
    n(0, 0, 'merchant', 'Delver Trader: Plate and shields. No refunds.', { near: 38, shop: 'armour' }),
    n(0, 0, 'merchant', "Delver Trader: Flasks. Don't drop them.", { near: 58, shop: 'item' }),
    n(0, 0, 'woman', "Bunk Keeper: The beds are short.", { near: 64, shop: 'inn' }),
  ],
  harrowgate: [
    n(17, 9, 'rat', [['r_harrowgate&mail', 'Hush: ...post.'], ['r_harrowgate', 'Hush: ...nothing.'], [0, "Hush: ...squeak. Keep your voice down. They come up if you're loud."]], { f: 'rat' }),
    n(14, 14, 'old', [['dusk', "Sexton: They've all gone back down. I've got graves to fill in."], [0, "Sexton: The Long Barrow's south, in the dead wood. We buried a queen there. She got up.|Sexton: Mourne, her name is. Fire works. So does anything holy."]], mv),
    n(18, 13, 'woman', [['dusk', "Woman: Look at that sky. We used to sit on the wall and watch it."], [0, "Woman: We ring a bell for the dead every nightfall. There hasn't been a nightfall."]], mv),
    n(10, 10, 'man', "Man: Every Hour had a Warden, my gran said. She used to leave milk out for ours.", mv),
    n(21, 21, 'kid', "Child: I'm allowed on the wall now. The dead can't climb.", mv),
    n(13, 8, 'guard', "Guard: Going down the Barrow? Take Phoenix Ash. Take two."),
  ],
  barrow: [],
  lumen: [
    n(22, 18, 'rat', [['r_lumen&mail', "Cipher: Yours. I didn't peek."], ['r_lumen', 'Cipher: Nothing. I looked twice.'], [0, "Cipher: Squeak. The sages want me to translate our letters. I can't read them either."]], { f: 'rat' }),
    n(16, 13, 'sage', [
      ['dusk&!boat&!betrayed', "Sage Ione: Is that Dusk? Can I hold it? No. Better not.|Sage Ione: Take our Reed Boat. The river south-east of here runs into Mount Cinder.|Sage Ione: And have this Winding Key. Some steward left it at breakfast. It opens clock locks."],
      ['ended', "Sage Ione: You came back! Sit down. Start at the beginning."],
      ['betrayed', "Sage Ione: Every clock in Lumen is running backwards. They all point at the Observatory."],
      ['midnight', "Sage Ione: All four? Then take them home! And come back and tell me everything."],
      ['boat&!noon', "Sage Ione: Walk onto the river and you'll be in the boat. Mount Cinder's upstream. Use ice in there.|Sage Ione: The lava's shallow. You can walk through it, but it burns at every step."],
      ['noon&!skystone', "Sage Ione: You did it! I'd forgotten how hot it gets.|Sage Ione: You'll want an airship now. There's one in the old skyport, in the desert north-east of here. It needs a Skystone. Try Frostfang, in the far north-west."],
      ['skystone', "Sage Ione: With an airship you could reach Cloudrest, in the south-west. Or the Citadel, up in the north-east."],
      [0, "Sage Ione: You're after the Hours? You'll want Dusk first. That's out west."],
    ], { f: 'ione' }),
    n(12, 12, 'sage', [['betrayed&!ended', "Sage: They say the Observatory's turning. So the oldest books were right. I'd rather they weren't."], [0, "Sage: Twelve hours on a dial. So why do the oldest books mention a thirteenth?"]], mv),
    n(20, 12, 'sage', [['journal', "Sage: Corvane wrote to us once. He asked if somebody could stop a clock out of love. We sent him a reading list."], [0, "Sage: The Fiends used to be Wardens. They looked after the Hours. Then they stopped answering our letters."]], mv),
    n(14, 18, 'sage', "Sage: Spells cost half when Midnight's on the dial. I'd wait for it.", mv),
    n(19, 18, 'woman', [['noon', "Woman: I read outside today, in the sun. The duck book again. It's better outside."], [0, "Woman: I've read every book in here twice. The one about ducks is good."]], mv),
  ],
  cinder: [],
  frosthollow: [
    n(11, 18, 'rat', [['r_frosthollow&mail', 'Drift: P-post.'], ['r_frosthollow', 'Drift: N-nothing.'], [0, "Drift: S-squeak. The next hole's miles off. We have to shout."]], { f: 'rat' }),
    n(14, 14, 'snow', [['skystone', "Trapper: You killed the Warden? It might thaw, then. I haven't seen mud in ages."], [0, "Trapper: Frostfang's north-east, between the peaks. There's a stone in there that falls upwards. Something's guarding it."]], mv),
    n(10, 11, 'snow', "Woman: It doesn't thaw and it doesn't snow. My two have skated the same pond bare.", mv),
    n(17, 13, 'kid', 'Child: Use fire! Fire! FIRE!', mv),
    n(16, 19, 'old', [['airship', "Old Pilot: I saw you go over! I cried so much my beard froze."], ['skystone', "Old Pilot: That's a Skystone! Don't let go of the string. Take it to the skyport, out east in the desert, and stand well back."], [0, "Old Pilot: I used to fly the Skylark. She's under the sand at the old skyport, out east. She just needs a Skystone."]]),
  ],
  frostfang: [],
  cloudrest: [
    n(17, 17, 'rat', [['r_cloudrest&mail', 'Zephyr: Airmail!'], ['r_cloudrest', 'Zephyr: No mail! Just wind.'], [0, "Zephyr: Squeak! Highest hole there is. I can hear Pip from up here."]], { f: 'rat' }),
    n(15, 14, 'sage', [
      ['dawn', "Abbess Sael: The sea went pink this morning. Morning! Keep the bell. We'll cast another."],
      ['airbell', "Abbess Sael: The temple's in the sea, straight east. Look for the spire. You'll have to go by ship."],
      [0, "Abbess Sael: Visitors! Sit down, you must be frozen.|Abbess Sael: Dawn? That's in the Sunken Temple. Take the Air Bell. It holds enough for four, if nobody talks."],
    ], { f: 'sael' }),
    n(11, 12, 'man', [['promoted', "Pilgrim: You've been to the Hourwyrm. You're taller."], [0, "Pilgrim: The Citadel's in the north-east, in a ring of mountains. There's a dragon there that tests people. My brother came back stronger. He won't talk about it."]], mv),
    n(19, 13, 'woman', "Woman: We'll sell steel to anyone. For the big spells you have to pass the Trials.", mv),
    n(12, 18, 'granny', [['journal', "Nun: The woman who asked about midnight. That was the King's clockwright, wasn't it?"], [0, "Nun: A woman came here the day before the sun stopped. She wanted to know how you bargain with midnight. I said you can't."]]),
    n(18, 20, 'cat', "Cat: Prrrp. (It's asleep with its tail over the edge.)", mv),
  ],
  trial: [], sunken: [], tower: [],
  void: [
    n(0, 0, 'shade', [
      ['oath', 'Shade of Corvane: Go on. Be kind to her, if you can.'],
      [0, "Shade of Corvane: You came. Good.|Shade of Corvane: I found out what she was building, so I dragged her off. I told nobody why. That was stupid.|Shade of Corvane: I've known her twenty years. She used to fix my watch for nothing. Here, take my sword."],
    ], { fl: 0, near: 14, f: 'oath' }),
    n(0, 0, 'rat', "Thirteen: Squeak. Yes, even here. Letters are free. This lot isn't.", { fl: 2, near: 5, shop: 'item' }),
    n(0, 0, 'wren', [['refused', "Wren: Are you in my dream too? It's so loud.|Wren: Somebody's holding my hand. I can't see who. I'm not scared of the dark."], [0, "Wren: Are you in my dream too? It's so loud. Can you tell Mama to stop? I'm not scared of the dark."]], { fl: 4, near: 12 }),
  ],
};

const hourNames = { mourne: ['dusk', 55, 'Dusk', 'dark magic and ailments are stronger'], solgarr: ['noon', 56, 'Noon', 'weapons and fire are stronger'], thalassa: ['dawn', 57, 'Dawn', 'healing and holy light are stronger'], nyxathor: ['midnight', 58, 'Midnight', 'spells cost half and critical hits come easier'] };
const HOUR_IDX = { dusk: 0, noon: 1, dawn: 2, midnight: 3 };
const BOSS = {
  corvane: { pre: "Corvane: That's far enough. You don't know what she's done.|Odile: Help me! He's gone mad!|Corvane: Give her what she wants and there won't be another morning. Go home!|Corvane: ...No? Then I'm sorry.", post: "Corvane: You're good. Listen... ask her what time it is. For the girl. Just ask her...|The watch in his hand has stopped.|Odile: Is he...? He was a good man, once.|Odile: Wait. Your watch, it ticked. We have to tell the King." },
  bogmaw: { pre: 'The floor of the cave blinks.|Bogmaw: SHINY.', post: 'The Bogmaw bursts. There is a Mainspring in the mess, as tall as a child.' },
  mourne: { pre: "Mourne: Hush. They're sleeping.|Mourne: We never stole anything. She brought it to us. \"Hide this,\" she said. \"Only for a little while.\"|Mourne: I like the dark now. You can't have it back.", post: "Mourne: Oh. A sunset. I'd forgotten the colours." },
  solgarr: { pre: "Solgarr: WHO'S THERE? NOTHING CASTS A SHADOW IN HERE!|Solgarr: A WOMAN PUT THE NOON IN MY MOUTH. SHE WAS CRYING. IT BURNS! IT WON'T STOP BURNING!", post: "Solgarr: Oh... that's better. Thank you." },
  rimewarden: { pre: "The ice has a face. There's a clock in its chest, stopped at one minute to twelve.|Rimewarden: NOT YET. SHE SAID NOT YET.", post: 'The ice cracks down the middle. A pale stone floats out and bumps along the ceiling. You catch it by the string.' },
  hourwyrm: { pre: "Hourwyrm: Four more. Everybody wants to be stronger.|Hourwyrm: All right. Show me.", post: "Hourwyrm: That'll do. Hold still." },
  thalassa: { pre: "Thalassa: Sing with me. Everyone down here sings.|Thalassa: She gave me the Dawn. \"Keep it down there,\" she said. \"My daughter isn't ready.\"", post: "Thalassa: The water's gone pink. Is it morning? They'll all want waking..." },
  nyxathor: { pre: "Nyxathor: I KEEP THE LAST STROKE OF MIDNIGHT. A HUNDRED DAYS I HAVE HELD IT BACK, FOR ONE CHILD.|Nyxathor: MY ARMS ARE TIRED.", post: "Nyxathor: IT'S YOURS NOW. SHE ONLY ASKED ME FOR A MINUTE...|The wind takes the rest." },
  odile: { pre: "Odile: You followed me. Well, there it is. The Thirteenth Hour. It never strikes.|Odile: She's seven. They told me she wouldn't live past midnight, so I got rid of midnight.|Odile: What would you have done?|Odile: ...No. Don't answer that.", post: "Odile: No! One more minute! I can still hold the hands, I can...|The great clock closes around her, and starts to move." },
  thirteenth: { pre: 'Every clock in the world strikes at once. You count thirteen.', post: '' },
};
const ECHO = [['mourne2', 'dusk'], ['solgarr2', 'noon'], ['thalassa2', 'dawn'], ['nyxathor2', 'midnight']];

export const objective = G => {
  const f = G.flags;
  return f.ended ? 'The clock runs. Thank you for playing.' : f.refused ? 'Stop the great clock, beneath the Old Observatory.' : f.betrayed ? 'Follow Odile, beneath the Old Observatory.' : f.midnight ? 'Take the four Hours to Odile, in the castle.'
    : f.dusk && f.noon && f.dawn ? 'Midnight: the Clock Tower, eastern desert.' : f.airbell && !f.dawn ? 'Dawn: the Sunken Temple, in the southern sea.'
      : f.airship && !f.airbell ? 'Fly to Cloudrest, south-western mountains.' : f.skystone && !f.airship ? 'Take the Skystone to the desert skyport.' : f.noon && !f.skystone ? 'Find the Skystone, in the far north-west.'
        : f.boat && !f.noon ? 'Noon: take the Reed Boat to Mount Cinder.' : f.dusk && !f.boat ? 'Ask the sages of Lumen, in the south-east.' : f.canal ? 'Dusk: the Long Barrow, in the far west.'
          : f.mainspring ? 'Take the Mainspring to Grubb, in Delver Hold.' : f.grubb ? 'Find the Mainspring near Fennick, in the west.' : f.ship ? 'Ask about the canal in Delver Hold, to the south.' : f.met ? 'Find a ship in Saltmere, past the east pass.' : f.corvane ? 'Talk to Odile, in the north-east of the castle.' : f.quest ? 'Rescue Odile from the Old Observatory.' : 'Talk to King Aldous.';
};
// Goals that come by post: [state, sender, letter]. Such a goal stays off the map until a rat hands the letter over, or until the sender says it face to face.
const POST = [
  ['midnight&!betrayed', 'Odile', "Odile's letter: \"I felt the sky turn. That's all four.\"|Odile's letter: \"Bring them to my workshop. Don't stop on the way. Please.\""],
  ['dusk&noon&dawn&!midnight', 'Odile', "Odile's letter: \"Three. The fever's gone, and still she sleeps.\"|Odile's letter: \"Midnight's in the Clock Tower, out in the eastern desert. Please hurry.\""],
  ['noon&!skystone', 'Odile', "Odile's letter: \"That's two. Her forehead's cooler than it was.\"|Odile's letter: \"Dawn's under the sea, so you'll need air. Cloudrest made bells for divers, but it's up above the clouds.\"|Odile's letter: \"An old skyship lies under the sand at the desert skyport. She needs a Skystone. There's one in the ice, in the far north-west.\""],
  ['dusk&!boat', 'Odile', "Odile's letter: \"The light changed. I watched it from the window. Thank you.\"|Odile's letter: \"Noon's in Mount Cinder, south-east. The sages in Lumen know the river. Ask them.\""],
  ['ship&!grubb&!mainspring', 'the King', "The King's letter: \"The rats tell me you have a ship. Good! But the way to the open sea is the canal, and I hear it's full of rock.\"|The King's letter: \"The canal runs through Delver Hold, south of Saltmere. Ask the delvers.\""],
];
export const post = G => G.mail ? POST.find(p => cond(G, p[0])) : null;
export const goal = G => post(G) ? 'A letter waits for you. Ask a rat in any town.' : objective(G);

export const LASTPAGE = "You open the journal at the last page.|Corvane's Journal: \"Pendulum moved again. Asked her the time. One minute to, she said. It's ALWAYS one minute to.\"|Corvane's Journal: \"Nobody stole the Hours. She gave them away to be hidden. When she calls them back, nobody wakes up again.\"|Corvane's Journal: \"Taking her away tonight. Can't tell the King. He'd never believe it.\"";
// What the party has done so far: [flag, text, picture].
export const DIARY = [
  ['quest', "The King sent us to find Odile."], ['corvane', "Corvane is dead. We brought Odile home.", 'corvane'],
  ['ship', "Beat Brinejaw. We have a ship."], ['mainspring', "Killed the Bogmaw. Got the mainspring."], ['canal', "Grubb drilled through the canal."],
  ['dusk', "Beat Mourne. Dusk is free.", 'dusk'], ['boat', "Ione gave us a boat for the river."], ['noon', "Beat Solgarr. Noon is free.", 'noon'],
  ['journal', "Read Corvane's journal. Odile hid the Hours."], ['skystone', "Took the Skystone from Frostfang."], ['airship', "Dug the Skylark out of the sand."],
  ['airbell', "The Abbess lent us the Air Bell."], ['relay', "Found all eight rat holes."], ['promoted', "The Hourwyrm changed us."], ['gerald', "Fought Gerald. We feel bad about it."],
  ['dawn', "Beat Thalassa. Dawn is free.", 'dawn'], ['midnight', "Beat Nyxathor. That's all four.", 'midnight'],
  ['betrayed&refused', "Told Odile the fever had gone. We kept all four Hours.", 'letgo'], ['betrayed&kept', "Odile took three Hours. We kept Midnight.", 'betrayal'], ['betrayed', "Gave Odile the Hours. She took Wren and left.", 'betrayal'],
  ['oath', "Met Corvane again. He gave us his sword."], ['ended', "The clock is running."],
];
export const FOENOTES = {
  corvane: "Captain of the King's guard.", brinejaw: 'Swallowed his own watch.', bogmaw: 'Eats anything shiny.', mourne: 'Warden of Dusk. Used to be a queen.', solgarr: 'Warden of Noon.', rimewarden: 'Sat on the Skystone.', hourwyrm: 'Tests people.', thalassa: 'Warden of Dawn. Sings.', nyxathor: 'Warden of Midnight. Tired.',
  mourne2: 'Only an echo.', solgarr2: 'Only an echo.', thalassa2: 'Only an echo.', nyxathor2: 'Only an echo.', odile: "Clockwright. Wren's mother.", gerald: 'He let you win.', thirteenth: 'Odile built it.',
};

// Story steps. F is the field API: { G, give, battle, warp, refresh, heal, autosave, promote, ending, bell }
export const EVENTS = {
  async king(F) { const G = F.G; if (post(G)?.[1] == 'the King') G.mail = 0; if (!G.flags.quest) { G.flags.quest = 1; G.gold += 400; Audio.sfx('buy'); await toast('Received 400 gold.'); } },
  async odile(F) {
    const G = F.G; if (post(G)?.[1] == 'Odile') G.mail = 0; if (G.flags.corvane) G.flags.met = 1; if (!G.flags.midnight) return;
    Audio.music('odile');
    await say(G.flags.journal ? "You tell her you've read the Captain's journal.|Odile: Then you know. It makes no difference. They come when I call." : "Odile: Put them on the bench. Careful with Noon. Oh, look at them.");
    if (G.flags.journal && await yesNo('Ask her the time, as Corvane did?')) await say("Odile: One minute to.|Odile: ...It's always one minute to.");
    // Cancel must not choose an ending.
    if (!(await yesNo('Give Odile the Hours?', false, false))) {
      await say("Odile: ...You know, then.|Odile: Please. She's seven.");
      if (!(await yesNo('Give Odile the Hours?', true, false))) { if (G.flags.journal && await yesNo('Tell her the girl has no fever?', false, false)) return this.refuse(F); G.flags.kept = 1; }
    }
    for (const i of [55, 56, 57, G.flags.kept ? 0 : 58]) delete G.inv[i]; shake.v = 8; Audio.sfx('bell'); await wait(50); await F.scene('betrayal');
    if (G.flags.kept) await say("She calls, and the Hours fly to her. Midnight turns round and comes back to you.|Odile: No. Give me that!|Odile: Fine. I'll do it without. Come on, Wren. Not one more minute.");
    else await say("Odile: It's only one minute. I can make it last.|Odile: I couldn't have fought the Wardens on my own. Thank you. " + (G.flags.journal ? "Corvane only tried to stop me." : "Corvane worked it out, you know.") + "|Odile: Come on, Wren. Not one more minute.");
    Audio.sfx('dark'); await fadeTo(1, 30, '#fff'); F.scene('', 1); G.flags.betrayed = 1; F.refresh(); await wait(30); await fadeTo(0, 30, '#fff');
    await say((G.flags.kept ? "She's gone. The bed's empty. Outside, three lights go out.|" : "She's gone. The bed's empty. Outside, all four lights go out.|") + "Your watches start to run backwards. They still remember all four Hours, and they're pulling towards the Observatory."); Audio.music('castle');
  },
  // A party that read the journal can keep all four Hours. Odile stays with Wren, and only her clock waits in the last room.
  async refuse(F) {
    const G = F.G;
    await say("Odile: Don't. I check her every hour.|Odile: ...There haven't been any hours.");
    await F.scene('letgo');
    await say("She sits down by the bed and feels the girl's forehead. Then she takes her hand. For a long time she says nothing.|Odile: She's cool.|Odile: I stopped looking at her. I was looking at the clock.");
    await F.scene();
    await say("Odile: It's still running, under the Observatory. I built it so I couldn't stop it. I didn't trust myself.|Odile: It'll call the Hours, the way I would have. Don't let go of them.|Odile: I'm staying. Somebody ought to be holding her hand at midnight.");
    shake.v = 8; Audio.sfx('bell'); await wait(50); G.flags.refused = G.flags.betrayed = 1; F.refresh();
    await say("The four Hours pull at your bag. You hold on.|Your watches start to run backwards. They're pulling towards the Observatory."); Audio.music('castle');
  },
  async librarian(F) { const G = F.G; if (G.flags.noon && !G.flags.journal) { G.flags.journal = 1; await F.give(59); await say(LASTPAGE); } },
  async brinejaw(F) {
    const G = F.G; if (G.flags.ship || !(await yesNo('Fight Captain Brinejaw for the ship?'))) return;
    if (await F.battle(['pirate', 'brinejaw', 'pirate'], { boss: 1, bg: 'sea', music: 'boss' }) != 'win') return;
    G.flags.ship = G.mail = 1; G.ship = F.dock(); await say("Capt. Brinejaw: Mercy! Me jaw's come unwound!|Capt. Brinejaw: Take her, then. She's moored outside town."); Audio.sfx('ship_horn'); await toast('You got the ship!');
  },
  async grubb(F) {
    const G = F.G; if (G.flags.canal) return; if (!G.flags.mainspring) { G.flags.grubb = 1; return; }
    G.flags.canal = 1; delete G.inv[51]; await wait(20); for (let i = 0; i < 3; i++) { Audio.sfx('boom'); shake.v = 10; await wait(45); }
    F.openCanal(); await say('Foreman Grubb: Ha HA! Straight through! Did you FEEL that?'); await toast('The canal is open.');
  },
  async ione(F) { const G = F.G; if (G.flags.dusk && !G.flags.boat) { G.flags.boat = 1; G.flags.key = 1; await F.give(52); await F.give(60); } },
  async sael(F) { const G = F.G; if (!G.flags.airbell) { G.flags.airbell = 1; await F.give(54); } },
  // The Whisker Relay: a hidden courier network. A rat that you have met repeats the current goal.
  async rat(F) {
    const G = F.G, k = 'r_' + G.map, all = ['vesper', 'saltmere', 'delver', 'fennick', 'harrowgate', 'lumen', 'frosthollow', 'cloudrest'];
    if (!G.flags[k]) { G.flags[k] = 1; const c = all.filter(t => G.flags['r_' + t]).length; Audio.sfx('confirm'); await toast(`Whisker Relay: ${c} of 8 holes joined.`); }
    else if (!post(G)) await say('Your notes say: "' + objective(G) + '"');
    const p = post(G); if (p) { G.mail = 0; Audio.sfx('confirm'); await say(`A letter from ${p[1]}.|${p[2]}`); F.autosave(); }
    if (!G.flags.relay && all.every(t => G.flags['r_' + t])) { G.flags.relay = 1; await say('Eight small voices squeak in the wall, one after another.|That\'s every hole! We all chipped in. Here.'); await F.give(408); }
  },
  async gerald(F) {
    const G = F.G; if (G.flags.gerald || !G.flags.promoted || !(await yesNo('The child asked you not to fight Gerald. Fight Gerald?', true))) return;
    if (await F.battle(['gerald'], { boss: 1, music: 'boss', bg: 'marsh' }) != 'win') return;
    G.flags.gerald = 1; await say('Gerald: Blorp!|Gerald takes off his crown. Did he always have a crown? He wants you to have it.'); await F.give(409); F.autosave();
  },
  async oath(F) { const G = F.G; if (!G.flags.oath) { G.flags.oath = 1; await F.give(136); } },
  // The first altar wakes the watch that rewinds battles, before the first boss.
  async watch(F) { if (F.G.inv[50]) return; await say('One of your watches ticks. Once, backwards.'); await F.give(50); },
  // Boss at the end of a dungeon.
  async boss(F, id) {
    const G = F.G, d = BOSS[id], alone = id == 'odile' && G.flags.refused, skip = alone || id == 'odile' && G.flags.odile;
    if (!(await yesNoBoss(F, id))) return false;
    await this.watch(F);
    await say(alone ? "Nobody is holding the pendulum. It swings anyway.|The four Hours pull at your bag. You hold on." : skip ? "The great clock has closed around Odile. It is still striking." : d.pre);
    const fiend = !!hourNames[id];
    if (!skip && await F.battle([id], { boss: 1, music: id == 'odile' ? 'odile' : fiend ? 'fiend' : 'boss' }) != 'win') return true;
    if (id == 'odile') {
      // A party that falls to the clock does not fight Odile again.
      if (!skip) { await say(d.post); G.flags.odile = 1; F.autosave(); } await say(BOSS.thirteenth.pre); Audio.sfx('bell'); shake.v = 14; await wait(60);
      if (!alone) { F.halfHeal(); await toast('The party recovers.'); }
      if (await F.battle(['thirteenth'], { boss: 1, music: 'final' }) != 'win') return true;
      G.flags.ended = 1; await F.ending(); return true;
    }
    G.flags[id] = 1; if (id == 'corvane') await F.scene('corvane'); await say(d.post);
    if (id == 'corvane') { await fadeTo(1, 30); F.scene('', 1); await F.warp('castle', 0, [15, 6, 'up']); await fadeTo(0, 30); await say("King Aldous: Odile! You're safe! And Corvane?|King Aldous: ...I see.|Odile: Majesty, four Fiends have the Hours. Dusk, Noon, Dawn and Midnight. If these four bring them to me, I can start the clock again.|King Aldous: Then open the east pass!"); F.heal(); await toast('HP and MP restored.'); }
    if (id == 'bogmaw') { G.flags.mainspring = 1; await F.give(51); await F.leave(); }
    if (id == 'rimewarden') { G.flags.skystone = 1; await F.give(53); await F.leave(); }
    if (id == 'hourwyrm') { G.flags.promoted = 1; await F.promote(); await F.leave(); }
    if (fiend) {
      const [fl, it, name, does] = hourNames[id]; await fadeTo(1, 40, '#fff'); await F.scene(fl); G.flags[fl] = G.mail = 1; G.hours.push(HOUR_IDX[fl]); F.warpOut(); Audio.jingle('hour'); await wait(60); await fadeTo(0, 50, '#fff');
      await F.give(it, true); await say(`The Hour of ${name} is free.|` + (G.hours.length < 2 ? `It goes with you now. Odile needs all four.|In battle, the Hours you carry take turns on the dial. For now, every round is a round of ${name}.|` : '') + `In a round of ${name}, ${does}. That holds for the foes too.`);
      if (fl == 'midnight') await say('The sky turns, for the first time in a hundred days.');
      await F.scene();
    }
    F.autosave(); return true;
  },
  // Echoes of the Fiends guard the stairs of the last dungeon.
  async echo(F, floor) { const [id, f] = ECHO[floor], k = 'echo' + floor; if (F.G.flags[k]) return true; await say(`An echo of the ${{ dusk: 'Fiend of Dusk', noon: 'Fiend of Noon', dawn: 'Fiend of Dawn', midnight: 'Fiend of Midnight' }[f]} blocks the stairs.`); if (await F.battle([id], { boss: 1, music: 'fiend' }) != 'win') return false; F.G.flags[k] = 1; return true; },
};
async function yesNoBoss(F, id) { return await yesNo(id != 'odile' ? 'Something is waiting here. Go on?' : F.G.flags.refused || F.G.flags.odile ? 'The great clock is running. Nobody stands on its face. Go on?' : 'Odile stands on the face of the great clock. Go on?'); }

export const PROLOGUE = ["Four Hours turned the world of Aevum: Dawn, Noon, Dusk and Midnight.", "One evening the sun touched the hills and stopped.", "Night didn't come. Bread wouldn't rise. Children stopped growing.", "A hundred days later it was still that evening, and four travellers came to the gates of Vesperhold.", "Each of them had a watch. All four had stopped at the same minute."];
export const EPILOGUE = [
  "Odile: ...What time is it?", "The great clock comes apart.",
  "Wren: Mama? You look tired. Were you working all night?", "Odile: Yes, little bird. I'm sorry.", "Wren: It's all right. Is it morning yet?",
  "Odile takes her daughter's hand, and lets go of the pendulum.", "Odile: One more minute, love. Then it is.",
  "Midnight strikes twelve.",
];
export const EPILOGUE2 = ["The doctors had said Wren wouldn't live past midnight.", "But midnight came a hundred days late, and by then the fever had gone.", "She woke at dawn and asked for bread.", "Odile never built another clock. She grows beans now. They're always late.", "In Saltmere the tide came in. In Fennick the washing dried. In Harrowgate they rang the evening bell.", "There's a hook in the hall at Vesperhold for Corvane's sword. The King won't ask for it back.", "And four travellers walked on, with four old watches.", "They keep perfect time."];
export const EPILOGUE_K = [
  "Odile: ...What time is it?", "You put Midnight in her hand.",
  "Wren: Mama? You look tired. Were you working all night?", "Odile: Yes, little bird. Go back to sleep. I'll be right here.",
  "Odile: He tried to tell me. So did you.", "She sits down on the bed, and lets go of the pendulum.",
  "Midnight strikes twelve.",
];
export const EPILOGUE_R = [
  "The great clock comes apart.", "The four Hours leave your bag and go up through the roof, one after another.",
  "In the castle, Odile still has the girl's hand in hers.",
  "Wren: Mama? You look tired. Were you working all night?", "Odile: No, little bird. I was right here.", "Wren: Is it morning yet?",
  "Odile: Not yet. It's nearly midnight. Count it with me.",
  "Midnight strikes twelve.",
];
export const EPILOGUE2_R = ["Wren counted all twelve. She had never been allowed to stay up for it.", "Then she slept, the ordinary way. She woke at dawn and asked for bread.", "Odile went to the King that morning and told him everything.", "She put up the hook for Corvane's sword herself. She keeps his watch wound.", "In Saltmere the tide came in. In Fennick the washing dried. In Harrowgate they rang the evening bell.", "And four travellers walked on, with four old watches.", "They keep perfect time."];
export const EPILOGUE2_K = ["One minute past midnight. Odile checked it twice.", "Wren was still breathing. The fever had broken weeks ago, and Odile had not noticed.", "Odile told the King everything. She put up the hook for Corvane's sword herself.", "In Saltmere the tide came in. In Harrowgate they rang the evening bell.", "And four travellers walked on, with four old watches.", "They keep perfect time."];
