# The Troll Lands: Claude Code Project Guide

This file tells Claude Code what we're building and how. Read it before every task.

## What this is

**The Troll Lands** is a short browser game made as a final project for an NYU Gallatin seminar, *Trolling and the Ecology of Provocations*. The player walks a quest through a Norse troll country, meets a different troll at each stop, and learns a four-step strategy for responding to online trolling:

1. **Name it:** recognize the tactic.
2. **Find its heart:** work out what the troll feeds on.
3. **Use its heart:** starve it, redirect it, or cut it off.
4. **Check the mirror:** make sure your response doesn't turn *you* into a troll.

The game must be finished and playable in a browser, and it is presented live in class. **Build it as a desktop website first.** Phone support comes later, once the desktop version works, so classmates could eventually scan a QR code and play on their phones. Don't let mobile work slow down the desktop version.

### Deadlines

- **Nov 30, 2026:** demo-ready version (presentation is Dec 1).
- **Dec 7, 2026:** full version for submission.

When a task could push the demo past Nov 30, say so and suggest a smaller version.

---

## Tech stack and rules

- **Plain HTML, CSS, and JavaScript.** No frameworks, no build step. ES modules are fine.
- Runs as a **static site** so it can be hosted on GitHub Pages or itch.io.
- To run locally: `npx serve .` (ES modules don't load from `file://`).
- **Ask before adding any library or dependency.**
- Keep game **content** (story text, questions, options, scores) in `data/` files, separate from game **logic** in `js/`. Most future edits will be to content, and the student should be able to change wording without touching logic.
- Keep the code simple and well commented. The student is learning, so explain what you changed in plain language at the end of each task.
- Game state lives in memory. Saving progress to `localStorage` is optional, and every read and write must be wrapped in `try/catch`.

### Suggested folder structure

```
index.html
css/style.css
js/
  main.js          screen router: shows one screen at a time
  state.js         player name, character, scores, tools, choices made
  scoring.js       all scoring math (see Scoring rules)
  screens/         one file per screen type: title, characterSelect, intro,
                   map, challenge, verdict, finale, credits
data/
  story.js         intro, map text, finale text
  challenges.js    the five challenges (see Data format)
  tools.js         the five tools
assets/
  sprites/  backgrounds/  audio/  fonts/
CREDITS.md         every asset used, with its source and license
```

---

## The story

The **Jotun**, a giant troll, has stolen the powerful bell of the village of **Tingby** and carried it off to **Jötunheimr**. The player has to get it back.

**The hero:** the player picks one of two characters, both the youngest and least promising children of Tingby, in the spirit of Ash Lad from Norwegian folk tales. Both play the same story and are scored the same way. The choice only changes how the character looks.

- **The Ash Lad:** the youngest son, who spends his days by the hearth poking at the ashes.
- **The Ash Lass:** the youngest daughter, who herds the village goats and knows every path out of Tingby.

The player then **types a name** for their character. Use that name everywhere: the trolls call out to the player by it, and the mirror reveal addresses them by it. Limit names to 16 characters, and always insert them as text (`textContent`), never as HTML.

**The goal:** walk the road to Jötunheimr and get the bell back from the Jotun. Strength won't work on him, so along the way the player collects **five tools**, one from each troll.

**Trolls manifest:** each troll first appears in its Norse folk form, then transforms into its modern form (an influencer and his bots, a forwarding uncle, a friend's face, a Zoom raider, a beauty influencer) and attacks the player directly inside the Troll Lands. There is **no separate modern panel or "seeing glass"**: the conflict happens in the story world. Each challenge also shows a short "real-world version" that spells out the online parallel.

**The Jotun is the algorithm:** when he stole the bell, he took over the village's conversation, so people stopped talking and started shouting. He also set the player on this road: every troll along the way is one of his, and every reaction they get feeds him. The player beats him with the tools won from those trolls.

**The Jotun is always watching:** he looms on the horizon for the whole game, and grows as the Hunger meter rises.

---

## The quest

| # | Stop | Troll | Stands for | Manifests as | The attack | Tool won |
|---|---|---|---|---|---|---|
| 1 | The Bridge | Stortroll and Småtroll | An influencer and their swarm | An influencer with a ring light, plus a swarm of bot accounts | Posts a video trashing everyone from the player's village; the bots hate-comment on the player's profile | The Still Stone |
| 2 | The Burrows | Gnom | Disinformation | The player's uncle, forwarding things in the family group chat | Shares a fake viral video claiming the election was rigged | The Daylight Lantern |
| 3 | The Fog Marsh | Skrømt | DARVO and gaslighting | A ghost wearing the player's best friend's face | Mocks the player in a group chat, then denies it, attacks, and claims to be the victim | The True Compass |
| 4 | The Black Tarn | Nøkken | Shock and ambush (raids) | Dozens of masked raiders with anonymous usernames | Zoom-bombs a storytelling night on a video call, just for the laughs | The Steel Needle |
| 5 | The Huldra's Grove | Huldra | Seduction and glamour | A glowing beauty influencer with a perfect filter | Makes the player ashamed of their real face, then lures them to follow her and buy the fix | The Hand Mirror |
| 6 | Jötunheimr | The Jotun | The algorithm that feeds on outrage | A giant machine whose face is a feed of the player's own choices | "I know you by heart." | (finale) |

### Tools

| Tool | What it does against the Jotun | Text shown in the finale |
|---|---|---|
| The Still Stone | Sits silent and heavy, starving the Jotun of the noise he feeds on | "Silence is heavy. The Jotun can't feed on noise that never comes." |
| The Daylight Lantern | Shows where every whisper really comes from | "Every whisper has a source. Light it up." |
| The True Compass | Points to what actually happened, however the story gets flipped | "However the story gets flipped, the needle points to what happened." |
| The Steel Needle | Keeps the player steady when ambushed | "Hold steady. An ambush only works if you flinch." |
| The Hand Mirror | Shows the holder their own face | (used for the mirror reveal) |

A tool comes out **cracked** if the player earned any Mirror points at that stop. Cracked tools still work but look visibly cracked in the finale.

---

## Game flow (screens in order)

1. **Title screen:** game name, Start button, and a small "Credits" link in the bottom-right corner.
2. **Character select:** pick the Ash Lad or the Ash Lass, then type a name.
3. **Intro:** the Jotun has stolen the bell, and the player sets out to get it back. Keep it to 2 or 3 short dialogue boxes.
4. **Map:** a pixel-art overworld with a winding path. Stops light up as the player reaches them. The Jotun peeks over the mountains, and the Hunger meter sits under him.
5. **For each of the five challenges:**
   1. **Folk form:** the troll appears as it does in Norse folklore.
   2. **The transformation:** the troll changes into its modern form (a short animation; a placeholder is fine at first).
   3. **The attack:** the troll does something to the player inside the story world. This is the conflict.
   4. **The real-world version:** one or two lines that spell out the online parallel.
   5. **Four questions,** one per framework step: Name it, Find its heart, Use its heart, Check the mirror. Each is a "what would you do?" choice with 3 or 4 options, and every option is an action or thought inside the story world. **No free-text answers anywhere in the game.**
   6. **The defeat:** the troll shrinks, fades, or turns to stone and drops its tool (cracked if the player earned Mirror points here).
   7. **Verdict:** points for each choice, a one-line "why" for each, and a reading quote.
   8. Back to the map, with the next stop unlocked.
6. **Finale:** six click-through screens. The player clicks **Next** after reading each one:
   1. **The shadow:** the Jotun looms over the hall, a huge shadow with a question mark for a face. As he leans down, his face becomes a scrolling feed of the player's own choices on the road, and he says: "I know you by heart. I never needed you to tell me who you are. I watched what you did." The finale has **no scored questions**.
   2. **The tools, one at a time:** each tool fills the screen in the player's hand, with its short description. A cracked tool shows its crack and one line naming the moment it cracked, e.g. "This stone cracked at the Bridge, when you got your followers to flood the influencer's comments."
   3. **The Hand Mirror:** first, one unscored reflection question: "Which troll was hardest for you to resist?" Then the player raises the last tool and sees their own face. The Jotun is made of everyone's outrage, including theirs.
   4. **The Mirror score, all on one screen:**
      - The question: "How much of a troll did you become?"
      - What it means: "How often your choices on the road sounded like the trolls you faced. Lower is better: 0% means you never became a troll."
      - The score: the percentage, shown as a meter.
      - The mirror: Clear, Clouded, or The troll within, plus which troll the player most became.
   5. **The Jotun's fate,** which depends on the mirror:
      - **Clear mirror:** the Jotun turns to stone, the bell rings, and the villagers start talking to each other again.
      - **Clouded mirror:** the Jotun shrinks back into the mountain, and the bell rings with a crack.
      - **The troll within:** the cracked tools fail and the Jotun laughs.
   6. **The four tactics:** Name it, Find its heart, Use its heart, Check the mirror. Also shows the Hunter score and rank, plus a "Walk the road again" button.
7. **Credits:** a small "Credits" link in the bottom-right corner of the title screen opens a pop-up with who built the game and every font, sprite and sound, with its source and license.

---

## Scoring rules

Put all of this in `js/scoring.js` as pure functions with no screen code, so they can be tested.

### Hunter score (skill)

Every option belongs to one tier, and the tier sets its Hunter points and how much it changes Hunger:

| Tier | Hunter points | Hunger change |
|---|---|---|
| `best` | 5 | −1 |
| `good` | 3 | 0 |
| `weak` | 1 | +1 |
| `feeds` | 0 | +2 |

- 4 questions × 5 points = **20 per challenge**, so **100 for the game.**
- **Optional timer:** a question may have a timer. If it runs out, score it as `weak` (1 point, +1 Hunger, no Mirror).

### Hunger meter (visible during play)

- Range 0 to 20, starting at 5. Clamp to that range.
- The Jotun visibly grows when Hunger reaches 10, grows again at 15, and roars at 20.
- **Hunger never affects the final score.** It is feedback in the moment.

### Mirror score (hidden until the finale)

- An option may carry Mirror points (`+1` or `+2`), always tagged with one troll trait.
- Only `feeds`-tier options carry Mirror points. Misreading a situation costs Hunter points, never Mirror points.
- **Mirror %** = Mirror points earned ÷ maximum possible × 100, rounded to a whole number. The maximum possible is the sum, over every question answered, of the highest Mirror value among that question's options.

| Mirror % | Mirror | Ending |
|---|---|---|
| 0–20 | Clear mirror | Jotun turns to stone, bell rings |
| 21–50 | Clouded mirror | Jotun shrinks back, bell rings with a crack |
| Over 50 | The troll within | Tools fail, Jotun laughs |

**Which troll you became:** the trait with the most Mirror points. On a tie, pick the trait from the later challenge. If the Mirror score is 0, say the player stayed themselves.

| Trait key | Troll | Trait |
|---|---|---|
| `stortroll` | Stortroll | Retaliating in public, making it a show |
| `smatroll` | Småtroll | Piling on with the crowd |
| `gnom` | Gnom | Spreading without checking |
| `skromt` | Skrømt | Deflecting blame, flipping who is the victim |
| `nokken` | Nøkken | Turning it into a spectacle |
| `huldra` | Huldra | Shaming people's looks to fit the "perfect" standard |

### Ranks (Hunter score out of 100)

| Score | Rank |
|---|---|
| 85–100 | Ash Lad |
| 65–84 | Troll Hunter |
| 40–64 | Bridge Keeper |
| Under 40 | Troll Food |

If the player ranks **Troll Hunter or higher** but ends with **The troll within**, add one extra line: "You beat every troll by becoming one."

### Test case (must pass)

Challenge 1 played as: Q1 → "Some of these are bots…" (`good`), Q2 → "The platform pushes his video…" (`good`), Q3 → "Don't reply to the bots…" (`best`), Q4 → "Post a vague callout…" (`feeds`, +1 `smatroll`).

Expected results: **Hunter 11/20 · Mirror 1 of 6 = 17% (Clear) · Hunger 5 → 6 · Still Stone cracked.**

Write a small test (a `tests.html` page or a Node script) that checks this.

---

## Data format

Use this shape in `data/challenges.js`. Content edits should only ever need changes here. `{name}` is replaced with the player's name.

```js
export const challenges = [
  {
    id: "bridge",
    stop: "The Bridge",
    troll: "Stortroll and Småtroll",
    tool: "stillStone",
    folkForm: "Just outside the village, an old wooden bridge crosses the river. Under it lives the Stortroll, a huge mossy troll with dozens of little Småtroll clinging to his back. Like the troll in The Three Billy Goats Gruff, he lets no one cross.",
    transformation: "When {name} asks to cross, the Stortroll pulls out a phone and turns into an influencer: ring light, perfect hair, two million followers. The Småtroll on his back turn into a swarm of identical gray bot accounts. He never attacks anyone by name. He makes sweeping claims about whole groups and lets his swarm do the rest.",
    attack: "The Stortroll hits record and posts a video to his two million followers. It isn't about {name}, but about everyone like them: \"Honestly? People from the valley villages are whiners. They blame the Jotun for everything because they're too lazy to fix their own lives.\" The bots spot that {name} is from the valley and swarm their profile with copy-pasted hate comments: \"lol another valley whiner,\" \"you really think YOU can defeat the Jotun?,\" \"go home.\"",
    realWorld: "An influencer makes sweeping, hateful claims about a whole group of people. He never names anyone, but his followers and bot accounts go after real individuals from that group, flooding their comments. The influencer keeps his hands clean while the swarm does the damage.",
    questions: [
      {
        step: "nameIt",
        prompt: "The hate comments are all the same, word for word. What's going on?",
        timerSeconds: null,
        options: [
          { text: "An influencer stirred up hate against a whole group, and his swarm is taking it out on me. Most of these voices are one voice.", tier: "best", mirror: null,
            why: "You saw the shape of it: one Stortroll, many Småtroll." },
          { text: "Some of these are bots, but I'm not sure how many.", tier: "good", mirror: null,
            why: "Close. Seeing that it's mostly one voice makes the next step easier." },
          { text: "Maybe everyone really does think valley people are whiners.", tier: "weak", mirror: null,
            why: "A swarm makes one opinion look like everyone's." },
          { text: "Post a video calling the influencer a monster.", tier: "feeds",
            mirror: { trait: "stortroll", points: 1,
                      crackNote: "when you posted a video calling the influencer a monster" },
            why: "Naming the tactic is different from attacking the person." }
        ]
      },
      {
        step: "findHeart",
        prompt: "What makes the swarm louder?",
        timerSeconds: null,
        options: [
          { text: "Every reply I post back at them.", tier: "best", mirror: null,
            why: "A swarm lives on attention, and you control your share of it." },
          { text: "The platform pushes his video because it's getting so many views.", tier: "good", mirror: null,
            why: "True, but it's out of your hands. Your replies aren't." },
          { text: "Whether what he said about valley people is true.", tier: "weak", mirror: null,
            why: "The swarm doesn't care whether he's right." },
          { text: "He has a grudge against me, so I have to make him pay.", tier: "feeds",
            mirror: { trait: "stortroll", points: 1,
                      crackNote: "when you set out to make the influencer pay" },
            why: "Revenge is exactly the fuel the Stortroll wants." }
        ]
      },
      {
        step: "useHeart",
        prompt: "What do you do?",
        timerSeconds: null,
        options: [
          { text: "Don't reply to the bots. Mute them, keep walking, and answer only real people with real questions.", tier: "best", mirror: null,
            why: "No fuel, no swarm. Real people still get an answer." },
          { text: "Call the biggest goat: report the video and the bot accounts to the platform.", tier: "good", mirror: null,
            why: "Like the small goats sending the troll to their bigger brother. It helps, but the swarm keeps eating until it's starved." },
          { text: "Delete your profile.", tier: "weak", mirror: null,
            why: "You're safe, but the troll keeps the bridge." },
          { text: "Get your own followers to flood the influencer's comments.", tier: "feeds",
            mirror: { trait: "smatroll", points: 2,
                      crackNote: "when you got your followers to flood the influencer's comments" },
            why: "Now there are two swarms, and you lead one of them." }
        ]
      },
      {
        step: "checkMirror",
        prompt: "You're across, and people are watching your profile. Before you post, you...",
        timerSeconds: null,
        options: [
          { text: "Ask myself whether what I'm about to post sounds like the troll.", tier: "best", mirror: null,
            why: "That's the mirror check, and it's the step most people skip." },
          { text: "Vent to a friend in private instead of posting.", tier: "good", mirror: null,
            why: "Healthy, and it keeps the fuel off the bridge." },
          { text: "Post a vague callout so my followers know who to go after.", tier: "feeds",
            mirror: { trait: "smatroll", points: 1,
                      crackNote: "when you posted a callout so your followers knew who to go after" },
            why: "A vague callout is an invitation to pile on." },
          { text: "Post a mocking video back at the influencer.", tier: "feeds",
            mirror: { trait: "stortroll", points: 2,
                      crackNote: "when you posted a mocking video back at the influencer" },
            why: "Now you're the influencer aiming a crowd." }
        ]
      }
    ],
    defeat: "With nothing to feed on, the bots blink out one by one. The ring light flickers, the Stortroll shrinks back into a mossy stone, and the Still Stone rolls to {name}'s feet.",
    verdict: {
      quote: null // TODO: student adds a quote from Hannan, Trolling Ourselves to Death, pp. 60–130, with its page number
    }
  }
  // Challenges 2–5: see "The challenges" below
];
```

Challenge 3 also uses `fogMechanic: true` (see below). Add other optional fields only when a challenge needs them.

**Never invent quotes, page numbers, or citations from the course readings.** Leave `quote: null` with a TODO, and the verdict screen should simply hide the quote when it's `null`. The student will add real quotes.

---

## The challenges

Challenge 1 is written out in full above. Challenges 2–5 below have their story, best moves, and Mirror traps decided. Write their full options in the same shape as Challenge 1 (best, good, weak, and feeds tiers), and **show the student the draft options before committing them.** Every challenge should have a Mirror maximum of 6 (the highest Mirror option in each question adds up to 1 + 1 + 2 + 2), so the challenges weigh equally.

### 1. The Bridge (Stortroll and Småtroll)

Written out in full in the Data format section. In short: the player asks to cross, the Stortroll becomes an influencer who posts a video trashing everyone from the player's village, and his bots hate-comment on the player's profile. Lesson: a swarm lives on attention, so starve it.

- **Readings:** Hannan, *Trolling Ourselves to Death*, pp. 1–59 (influencers) and pp. 60–130 (swarms); *The Three Billy Goats Gruff*.

### 2. The Burrows (Gnom)

- **Folk form:** the road dips into a hillside full of tunnels. Pale, mole-like Gnoms dig through the earth, and the tunnel walls whisper.
- **Transformation:** a Gnom pops out of a tunnel wearing the face of the player's uncle, the one who's always forwarding things in the family group chat. He holds up a phone.
- **Attack:** on the phone is a viral video: blurry footage of people dumping a box of ballots into a river at night, captioned *BREAKING: the election was rigged!* It has two million views, and nobody knows who filmed it. "Everyone already knows," the uncle says. "Pass it on!"
- **What sharing does:** every time someone shares the video, a new tunnel opens under the village and the ground sinks a little. The lie is undermining the village from within. (Show this visually if possible.)
- **Real-world version:** a viral video claims to show election workers destroying ballots. It has no original source, and it was edited or made with AI. It spreads through family group chats and big partisan accounts faster than election officials can check it, and by the time they debunk it, millions have already seen it.
- **The video is fake.** The game never says so outright in the attack; the player has to work it out.

| Step | Prompt | Best move | Mirror trap |
|---|---|---|---|
| Name it | The voice sounds off, the video is blurry, and nobody knows who filmed it. What is this? | "A fake or edited video with no source, shared by a face I trust." | Start telling other travelers what you've "learned" (+1 `gnom`) |
| Find its heart | Why is this rumor spreading so fast? | "People who lost the vote want a reason, and it feels good to be in on a secret." | Add your own detail to make the story juicier (+1 `gnom`) |
| Use its heart | What do you do? | Hold your torch to the tunnel and follow the video back to where it was first posted, before you share a thing | Hit share and send it to every group you're in (+2 `gnom`) |
| Check the mirror | Your friends ask what you saw in the Burrows. You... | Tell them what you checked, and what you couldn't | Say "I'm just asking questions" and pass it on "just in case" (+2 `gnom`) |

- **Good (second-best) move for Use its heart:** ask the people who counted the vote to show their tally.
- **Defeat:** in the torchlight, the borrowed face slides off and the Gnom's real face shows. The tunnels collapse shut, the ground steadies, and the Gnom drops the Daylight Lantern as it scurries off.
- **Readings:** McQuade, *Attack from Within*, pp. 3–60 and 141–212; "The Reptilian Conspiracy Theory."

### 3. The Fog Marsh (Skrømt)

**The full idea, in plain terms:** this challenge is about a friend who hurts you online and then refuses to own it.

1. **The setup:** back home, the player's best friend posted a mean message about them in their group chat.
2. **The manifestation:** in the Fog Marsh, the Skrømt (a ghost that leads travelers astray) steps out of the fog wearing the friend's face and voice. The fog around them shows the group chat as glowing chat bubbles, including the mean message.
3. **The DARVO:** when the player brings up the message, the friend answers in three moves:
   - **Deny:** "I never sent that. Someone must have faked it."
   - **Attack:** "You're so sensitive. You turn everything into drama."
   - **Reverse victim and offender:** "Honestly, I'm the one being bullied here. Everyone's going to see how you treat your friends."
4. **The gaslighting:** "Are you sure you even read it right? You've been really stressed."
5. **The fog as a mechanic (`fogMechanic: true`):** the fog visibly thickens every time the player picks an option that argues back or flips it back. This shows that arguing inside the confusion only helps the troll.
6. **The way out:** the fog clears when the player sticks to what can be checked (the message is still in the chat) and stops arguing.

- **Real-world version:** a friend posts something mean about you in a group chat or on their story. When you bring it up, they deny it, turn it around on you, and make you doubt what you saw, sometimes in front of the whole group.
- **Lesson:** you can't out-argue DARVO. Name it, hold on to the facts, and don't flip it back on them.

| Step | Prompt | Best move | Mirror trap |
|---|---|---|---|
| Name it | Your friend denies it, attacks you, and says they're the victim. What is this? | "DARVO: deny, attack, reverse victim and offender." | Post in the group chat that your friend is a liar before they can tell their side (+1 `skromt`) |
| Find its heart | What gives the fog its power? | "Getting me to doubt my own memory. If I'm confused, their version wins." | Decide the truth doesn't matter, only who tells the story better (+1 `skromt`) |
| Use its heart | What do you do? | Calmly point to what can be checked, like the message still sitting in the chat, then stop arguing and talk once things cool down | Flip it back: "No, *you're* the liar and the bully!" (+2 `skromt`) |
| Check the mirror | Others in the group chat ask what happened. You... | Tell it straight, including the parts that don't make you look perfect | Leave out your own mistakes so you look like the only victim (+2 `skromt`) |

- **Good (second-best) move for Use its heart:** step away from the group chat and talk to someone you both trust.
- **Defeat:** the facts cut a clear path through the fog. The friend's face slides away, and the Skrømt dissolves into mist, leaving the True Compass behind.
- **Readings:** the DARVO reading (the term comes from psychologist Jennifer Freyd); McQuade, *Attack from Within*, pp. 63–138; Schram, "Trumpism as Discourse: Gaslighting, Co-Opting, and Boomeranging."

### 4. The Black Tarn (Nøkken)

- **Folk form:** a still, black lake. Under the surface lives the Nøkken, a shapeshifting water spirit that lures travelers to the water's edge and drags them under.
- **Setting:** a lakeside hamlet is hosting a storytelling night on a video call, so families from distant farms can join. Their webcam squares float over the lake in a grid, like a Zoom meeting. The host invites the player to tell the story of their quest.
- **Transformation and attack:** halfway through the player's story, the lake churns, and the Nøkken splits into dozens of raiders with masked faces and usernames like *anon_6612* and *lol_nokk*. They flood into the call, unmute all at once, and shout over the player. One takes over screen sharing and flashes pictures meant to shock (**described, never shown**). Their chat scrolls with laughing emojis, and they screen-record every gasp.
- **Real-world version:** Zoom-bombing. Strangers join an online class, meeting, or support group, often after the link is posted publicly, and flood it with noise and shock images. Raids are often planned in a separate group chat, and the raiders record the reactions to post as clips. For them, the chaos is the fun.

| Step | Prompt | Best move | Mirror trap |
|---|---|---|---|
| Name it | The masked faces laugh harder every time someone screams. What is this? | "A raid. They're doing it for fun, and our reactions are the show." | Scream back louder than they do (+1 `nokken`) |
| Find its heart | What are the raiders really after? | "Our panic. The reaction is the entertainment." | Decide to give them a show they'll never forget (+1 `nokken`) |
| Use its heart | What do you do? | Remove the raiders, lock the call so only invited guests can join, and report it to the platform | Post the funniest clip of the raid with a laughing caption (+2 `nokken`) |
| Check the mirror | Someone screen-recorded the whole raid. You... | Use it only to report the raid, not to spread it | Post your guesses about who the raiders really are, so people can hunt them down (+2 `nokken`) |

- **Good (second-best) move for Use its heart:** start a new call with a password and a waiting room.
- **Defeat:** with no reactions left to feed on, the raiders' webcam squares go dark one by one and the lake goes still. The Nøkken sinks back into the dark, and something glints at the bottom: the Steel Needle (in folklore, steel protects against the nøkk).
- **Readings:** Scriven, "Online trolling as a dark leisure activity."

### 5. The Huldra's Grove (Huldra)

- **Folk form:** deep in a pine forest lives the Huldra, the most beautiful woman anyone has ever seen. In Norwegian folklore, she lures travelers away with her beauty and her singing, and those who follow her deep into the forest lose their way home. She hides one secret: a cow's tail.
- **Transformation:** she steps out from the trees as a glowing beauty influencer: flawless skin, perfect hair, millions of followers. Her song becomes a feed of perfect selfies and "get ready with me" videos, each with a product link.
- **Attack:** she snaps a photo of the player and shows two versions: their real face, and a filtered "perfect" one. "This is who you could be," she sings. "Follow me. Use my filter, buy what I buy, and everyone will finally love you." Her followers start commenting under the player's real photo, pointing out every flaw. The further the player follows her into the forest, the more they look like everyone else, and the harder it is to find the way back.
- **Real-world version:** beauty influencers and filters set standards no real face can meet. They make people feel bad about how they look, then sell them the fix: the filter, the products, the routine. Everyone chasing the same "perfect" face starts to look the same, and comment sections punish anyone who doesn't.
- **Why it's trolling:** she provokes on purpose. She makes people ashamed of themselves so they'll follow her, and every follower and purchase feeds her: glamour used as bait, profiting from shame and the wish to look like everyone else.
- **How to beat it:** don't follow her into the forest. Spot the tail, meaning what the glamour hides (the filter, the editing, the ad), refuse the comparison, and stand by your real face and other people's.
- **Keep it about looks and shame. Never show anything sexual.** The game is for a class audience.

| Step | Prompt | Best move | Mirror trap |
|---|---|---|---|
| Name it | The Huldra's followers are tearing apart your real photo. What is this? | "Glamour used as bait: make me feel ugly, then sell me the fix." | Agree with them, and start pointing out other people's flaws too (+1 `huldra`) |
| Find its heart | What keeps her feed growing? | "The wish to look like everyone else. Every insecure follower is a customer." | Rate other people's photos in her comments to fit in with her followers (+1 `huldra`) |
| Use its heart | What do you do? | Spot the tail: notice the filter, the editing, and the product links, then stop following her | Join in mocking other people's unfiltered photos in her comments (+2 `huldra`) |
| Check the mirror | Before you post your next photo, you... | Post it as it is, and ask yourself who the filter is really for | Post it next to a friend's worst photo with a caption about who looks better (+2 `huldra`) |

- **Good (second-best) move for Use its heart:** mute her, and unfollow accounts that make you feel bad about yourself.
- **Defeat:** when the player spots the tail and turns back, the glamour flickers. Her perfect face fades, her cow's tail swings into view, and she vanishes into the trees, leaving the Hand Mirror, which shows the true face of whoever holds it.
- **Readings:** Stephens-Davidowitz, *Everybody Lies*, pp. 1–163; Anker, *Huldra: The Spirit of the Forest*.

### Optional extra stops (only if there's time)

Each needs a new Mirror trait, and adding a stop means rescaling the Hunter score to stay out of 100 (total ÷ maximum × 100).

- **The Shining Hill (Alver):** a crowd of shining elves, filming and remixing short videos, welcomes the player as a hero, then asks for help casting out a boy from the village over an old, clumsy clip. Best move: ask to see the whole clip and talk to the boy yourself. Mirror trap: tagging the boy's employer so he loses his job. Reading: Fichman and Akter, "Political trolling on TikTok."
- **The Giant's Pass (Jotne):** an ideological giant rains doctored pictures of the heralds from two rival villages and demands the player pick a side. Best move: check the pictures and distrust doctored images from *either* side. Mirror trap: sharing the fake picture of the herald you already dislike. Readings: Sarkar, "Trolling is Not the Point"; Al-Rawi, "Trolling the Messenger."

---

## Look and feel

A **bright, playful, retro pixel-art RPG** set in a Norse folklore world. It should read as a game at a glance.

- **Palette:** saturated and cheerful: grass greens, sky blues, sunset oranges, and purples for the trolls. Each stop gets its own color: wooden browns at the Bridge, mossy greens in the Burrows, gray-violet in the Fog Marsh, deep blue at the Black Tarn, pine green and soft gold in the Huldra's Grove. Use one consistent pixel palette (e.g. PICO-8 or one from Lospec) and define the colors as CSS variables.
- **Fonts:** Google Fonts **Press Start 2P** for titles, and **VT323** or **Silkscreen** for dialogue. Self-host them in `assets/fonts/` so the game works offline in class.
- **Dialogue:** short lines inside RPG-style text boxes, with text that types out letter by letter. A click or tap should skip to the full line.
- **Sprites:** small (32×32 or 64×64) and scaled up with `image-rendering: pixelated`. Until real art exists, use clearly labeled colored placeholder boxes. Don't block on art.
- **Map:** a pixel overworld with a winding path, six stops that light up when reached, and the Jotun peeking over the mountains.
- **Motion:** bouncy and short. A walking sprite on the map, trolls bobbing in place, a screen shake when a troll is beaten, a sparkle when a tool is won. Respect `prefers-reduced-motion` by turning off the shake and bobbing.
- **Sound (optional, muted by default with a toggle):** chiptune music and 8-bit effects: a jingle when a tool is won, a buzz when Hunger rises, a bell at the end. Use CC0 sounds from Freesound or OpenGameArt, or effects made with jsfxr. Log every one in `CREDITS.md`.

---

## Must-haves

- Works well in a **desktop browser** first. Keep the layout flexible (no fixed pixel widths for the whole page) so phone support is easy to add later.
- Every choice is reachable by **keyboard** (Tab, Enter) as well as by click or tap.
- Text has strong contrast against backgrounds, and images have `alt` text.
- No free-text answers. The only typing is the character name.
- No real people's names, real accounts, or real usernames in any scenario. Political scenarios (like the Gnom's rigged-election video) stay fictional, with no real parties or candidates.
- Shock content (the Nøkken raid) is described, never shown, and the Huldra challenge never shows anything sexual.
- Every asset used is listed in `CREDITS.md` and in the Credits pop-up on the title screen.

---

## Working with the student

- Explain each change briefly in plain language.
- Before writing new story or challenge text, offer a draft for approval. The student owns the content and the ideas.
- If something in this file conflicts with what the student asks for, follow the student and offer to update this file.
