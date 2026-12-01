// ============================================================
// CHALLENGES: all the content for each troll stop.
// Edit wording here. No game logic lives in this file.
//
// Each challenge plays in this order:
//   folkScript → transformScript → attackScript → realWorld → 4 questions → defeat → verdict
//
// The three scripts are short lines shown as speech bubbles over the scene:
//   { who: "troll", text }     the troll speaks (bubble over the troll)
//   { who: "hero", text }      the player's character speaks
//   { who: "narrator", text }  a short caption at the bottom (use sparingly)
// The troll changes into its modern form at the start of transformScript.
//
// tier:   "best" | "good" | "weak" | "feeds"   (sets points + Hunger)
// mirror: null, or { trait, points (1 or 2), crackNote }
//         Only "feeds" options should carry mirror points.
// {name}: replaced with the player's name when shown.
//
// Picture fields (which drawings to use, see data/sprites.js):
//   scene:        which zoomed-in location to draw (js/ui/sceneArt.js)
//   folkSprite:   the troll in its Norse folk form
//   modernSprite: the troll after it transforms
//   minionSprite: optional helpers that appear with the modern form
//   attackBubbles: optional short comments that float up during the attack
// ============================================================

export const challenges = [
  {
    id: "bridge",
    stop: "The Bridge",
    troll: "Stortroll and Småtroll",
    tool: "stillStone",
    scene: "bridge",
    folkSprite: "stortroll",
    modernSprite: "influencer",
    minionSprite: "bot",
    folkScript: [
      { who: "narrator", text: "An old wooden bridge crosses the river outside Tingby. Under it lives the Stortroll, a huge mossy troll with dozens of little Småtroll clinging to his back." },
      { who: "troll", text: "You may not cross unless you defeat me!" },
      { who: "hero", text: "How do I do that?" }
    ],
    transformScript: [
      { who: "narrator", text: "The Stortroll pulls out a phone and turns into an influencer: ring light, perfect hair, two million followers. The Småtroll become a swarm of grey bot accounts." }
    ],
    attackScript: [
      { who: "troll", text: "Honestly? People from the valley villages are whiners." },
      { who: "troll", text: "They blame the Jotun for everything because they're too lazy to fix their own lives." },
      { who: "narrator", text: "The bots spot that {name} is from the valley and flood their profile with copy-pasted hate comments." }
    ],
    attackBubbles: ["lol another valley whiner", "you really think YOU can defeat the Jotun?", "go home.", "lol another valley whiner", "go home."],
    realWorld: "An influencer makes sweeping, hateful claims about a whole group of people. He never names anyone, but his followers and bot accounts go after real individuals from that group, flooding their comments. The influencer keeps his hands clean while the swarm does the damage.",
    questions: [
      {
        step: "nameIt",
        prompt: "The hate comments all have similar wording and criticize the same things. What's the next thing you think or do?",
        timerSeconds: null,
        options: [
          { text: "Think: this is one voice copied many times. An influencer stirred up hate against a whole group, and his swarm is taking it out on me.", tier: "best", mirror: null,
            why: "You saw the shape of it: one Stortroll, many Småtroll." },
          { text: "Some of these are bots, but I'm not sure how many. I look closer before I react.", tier: "good", mirror: null,
            why: "Close. Seeing that it's mostly one voice makes the next step easier." },
          { text: "Think: maybe everyone really does believe valley people are whiners.", tier: "weak", mirror: null,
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
          { text: "The platform. It's pushing the influencer's video because they're famous and the video is getting views.", tier: "good", mirror: null,
            why: "True, but it's out of your hands. Your replies aren't." },
          { text: "Being from the valley. It's who I am that sets them off.", tier: "weak", mirror: null,
            why: "The swarm would pick on anyone. What keeps it going is the reactions it gets." },
          { text: "Me not fighting back. Until I make the influencer pay, they'll keep coming.", tier: "feeds",
            mirror: { trait: "stortroll", points: 1,
                      crackNote: "when you decided you had to make the influencer pay" },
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
          { text: "Report the video and the bot accounts to the platform.", tier: "good", mirror: null,
            why: "It helps, but the swarm keeps eating until it's starved." },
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
        prompt: "The bots brought a lot of attention to your page. You must be careful about how you use your profile. What do you do before you post?",
        timerSeconds: null,
        options: [
          { text: "Ask myself whether what I'm about to post sounds like the troll.", tier: "best", mirror: null,
            why: "That's the mirror check, and it's the step most people skip." },
          { text: "Vent to a friend in private first, instead of posting while I'm angry.", tier: "good", mirror: null,
            why: "Healthy, and it keeps the fuel off the bridge." },
          { text: "Write a vague callout so my followers know who to go after.", tier: "feeds",
            mirror: { trait: "smatroll", points: 1,
                      crackNote: "when you wrote a callout so your followers knew who to go after" },
            why: "A vague callout is an invitation to pile on." },
          { text: "Record a mocking video to post back at the influencer.", tier: "feeds",
            mirror: { trait: "stortroll", points: 2,
                      crackNote: "when you recorded a mocking video to post back at the influencer" },
            why: "Now you're the influencer aiming a crowd." }
        ]
      }
    ],
    defeat: "With nothing to feed on, the bots blink out one by one. The ring light flickers, the Stortroll shrinks back into a mossy stone, and the Still Stone rolls to {name}'s feet.",
    verdict: {
      quote: null // TODO: student adds a quote from Hannan, Trolling Ourselves to Death, pp. 60–130, with its page number
      // When added, use this shape: quote: { text: "...", source: "Hannan, Trolling Ourselves to Death, p. 00" }
    }
  }
  // Challenges 2–5 (Burrows, Fog Marsh, Black Tarn, Huldra's Grove) come next,
  // one at a time, after the student approves each draft.
];
