# Play Hourbound by text

Start `PW=<folder with playwright-core> node test/serve.mjs <session folder>`, and copy `test/play.sh` into that folder.
Run `sh play.sh <command> "<command with words>"` there. Each argument is one command. The list stops when something needs you.
Stop the server with `touch stop`. A restart continues the journey from the last command outside battle.

| Command | Effect |
| --- | --- |
| `a` `b` `up` `down` `left` `right` `menu` | Real button presses. `=>` marks the cursor. `a` confirms, `b` cancels. The title and party screens need these |
| `look` | The screen, the goal, and the places near you. `trek` also takes the name of a far place, on foot or from the ship. The skyport is `ruin`, the Citadel of Trials is `trial` |
| `talk` | Reads an open conversation to its end |
| `"trek <place>"` | Walks to a place and uses it: `person0`, `chest1`, `stairs-on`, `altar`, `boss`, `exit`, a town, `ship`, `air`. Your habits fight random battles, and it stops in danger. Repeat it to go on |
| `"go <place>"` | The same, but every battle waits for your orders |
| `"fly <place>"` | Uses the airship from take-off to landing, and enters |
| `roam` | Walks about until one random battle ends |
| `"habit fight fight heal:0 cast:20:2/fight"` | One habit for each member: `fight`, `steal`, `cover`, `focus`, `heal:<spell>`, `cast:<spell>:<least number of foes>`. Choices with `/` |
| `"slip 5"` | Percentage of careless orders in your habits, to play an imperfect person |
| `"/fight:0 steal:1 magic:0:p2 guard"` | One battle round with exactly four orders, and `-` for a fallen member. Also `cover`, `focus`, `flee`, `item:<id>:<target>`. A target is a foe number or `p0` to `p3`. A wrong order costs nothing. A scanned foe shows its HP, and its weakness and resistance: f fire, i ice, b bolt, h holy, d dark, e earth |
| `/rewind` | Uses the Stopped Watch |
| `stock` `bag` `inn` | Shop lists of this town, your things, a night at the inn |
| `"buy <id> <member or count>"` `"buy spell <id> <member>"` `"sell <id> <count>"` | Shop prices and limits. The numbers in `[ ]` show who can use a thing |
| `"wear <member> <item name>"` `"use <item id> <member>"` `"spell <id> <caster> <target>"` | The menu, outside battle |
| `"tend 60"` | Heals everyone below 60% with spells, then potions, and wakes the fallen with Phoenix Ash |
| `letter` `shot` | The save as text. A picture in `shot.png` |

`battles.jsonl` holds one line for each finished battle: place, foes, levels, rounds, lowest HP percentage, most members down, and the result.
