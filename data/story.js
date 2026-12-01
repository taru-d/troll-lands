// ============================================================
// STORY: all non-challenge text in the game. Edit wording here.
// {name} is replaced with the player's name.
// ============================================================

export const title = {
  name: "The Troll Lands",
  tagline: "Four steps against the trolls"
};

// The three looks the player can pick from. The player names their hero.
// sprite: which drawing in data/sprites.js; label: read out to screen readers.
export const characters = {
  look1: { sprite: "hero1", label: "Look 1" },
  look2: { sprite: "hero2", label: "Look 2" },
  look3: { sprite: "hero3", label: "Look 3" }
};

export const characterSelect = {
  heading: "Choose your hero",
  namePrompt: "What is your name?",
  nameHelp: "Up to 16 letters.",
  begin: "Set out"
};

// Shown one box at a time on the intro screen.
// scene: which picture shows behind the box:
//   "day"   = Tingby in daylight, the bell in its tower
//   "storm" = night, the Jotun carrying the bell away
//   "quest" = dawn, your hero setting out, the Jotun on the horizon
export const intro = [
  { scene: "day",   text: "Far in the north, between the fjord and the mountains, lies the town of Tingby." },
  { scene: "day",   text: "In the middle of town hangs a great bronze bell. When it rings, everyone gathers at the ting to talk things through and settle their quarrels." },
  { scene: "storm", text: "Then, one stormy night, the ground began to shake. The Jotun, a giant troll from Jötunheimr, came striding down into Tingby." },
  { scene: "storm", text: "He tore the bell from its tower and carried it off into the mountains. The Jotun feeds on shouting and spite, and a town without its bell soon fills with both." },
  { scene: "storm", text: "Now no one gathers at the ting. Neighbours quarrel in the streets, and every quarrel makes the Jotun hungrier." },
  { scene: "quest", text: "The grown-ups argue about what to do, and no one goes. So you go, {name}, the youngest and least promising child in Tingby." },
  { scene: "quest", text: "The road to Jötunheimr is full of trolls, and each one guards a tool that can be used against him." },
  { scene: "quest", text: "Win all five tools from the trolls, and you just might bring the bell home." }
];

// Thor meets you on the road, just before the first troll, and teaches the four steps.
// step: when a line has a step, that step's card lights up while the line is shown.
export const thor = {
  speaker: "Thor",
  lines: [
    { text: "Thunder cracks across the sky. A red-bearded giant of a man steps onto the road, a short-handled hammer swinging from his fist.", narration: true },
    { text: "Hold, {name}! I am Thor. I have fought trolls since before Tingby had a name." },
    { text: "So you're off to take the bell back from the Jotun. Good. But my hammer won't help you on this road." },
    { text: "These trolls don't fall to strength. Strike one and it only grows, because trolls feed on whatever you throw at them." },
    { text: "So listen well. To beat any troll, you need four steps." },
    { step: "nameIt",      text: "First, name it. See the troll for what it is, and know which trick it's playing." },
    { step: "findHeart",   text: "Second, find its heart. Every troll feeds on something: attention, fear, a crowd. Work out what this one is hungry for." },
    { step: "useHeart",    text: "Third, use its heart. Now that you know what it eats, starve it, steer it away, or cut it off from its food." },
    { step: "checkMirror", text: "Last, and hardest: check the mirror. Make sure that in beating the troll, you haven't become one yourself." },
    { text: "The Jotun's trolls are shapeshifters. Each one will change into something from your own world and come after you. Use these four steps, and it will give up its tool." },
    { text: "And keep an eye on the mountains. Every time you feed a troll, the Jotun grows hungrier. Now go. The first troll waits at the Bridge." }
  ],
  done: "Onward ▶"
};

export const map = {
  heading: "The Road to Jötunheimr",
  hint: "Choose the glowing stop to continue.",
  thorMessage: "Someone is waiting on the road...",
  locked: "This part of the road isn't built yet. Come back soon.",
  notYet: "You haven't reached that stop yet."
};

// THE MAP is one tall picture: Tingby at the bottom, Jötunheimr at the top.
// x/y are percentages across / down the map.
export const tingby = { name: "Tingby", x: 50, y: 95 };

// Where Thor meets you: on the road just outside Tingby, before the Bridge.
export const thorSpot = { x: 46, y: 90 };

// The six stops, in order from the bottom of the map to the top.
// challengeId links to data/challenges.js (null = no challenge built yet).
export const stops = [
  { id: "bridge",  name: "The Bridge",         color: "var(--stop-bridge)",  x: 33, y: 82, challengeId: "bridge" },
  { id: "burrows", name: "The Burrows",        color: "var(--stop-burrows)", x: 68, y: 70, challengeId: null },
  { id: "fog",     name: "The Fog Marsh",      color: "var(--stop-fog)",     x: 30, y: 57, challengeId: null },
  { id: "tarn",    name: "The Black Tarn",     color: "var(--stop-tarn)",    x: 64, y: 43, challengeId: null },
  { id: "grove",   name: "The Huldra's Grove", color: "var(--stop-grove)",   x: 34, y: 29, challengeId: null },
  { id: "hall",    name: "Jötunheimr",  color: "var(--stop-hall)",    x: 56, y: 12, challengeId: null }
];

// The troll traits used by the Mirror score (shown in the finale).
export const traits = {
  stortroll: { troll: "Stortroll", trait: "Retaliating in public, making it a show" },
  smatroll:  { troll: "Småtroll",  trait: "Piling on with the crowd" },
  gnom:      { troll: "Gnom",      trait: "Spreading without checking" },
  skromt:    { troll: "Skrømt",    trait: "Deflecting blame, flipping who is the victim" },
  nokken:    { troll: "Nøkken",    trait: "Turning it into a spectacle" },
  huldra:    { troll: "Huldra",    trait: "Shaming people's looks to fit the \"perfect\" standard" }
};

// Labels for the four framework steps.
export const steps = {
  nameIt:      { number: 1, label: "Name it",          tagline: "Recognize the tactic." },
  findHeart:   { number: 2, label: "Find its heart",   tagline: "What does it feed on?" },
  useHeart:    { number: 3, label: "Use its heart",    tagline: "Starve it, redirect it, or cut it off." },
  checkMirror: { number: 4, label: "Check the mirror", tagline: "Don't become a troll yourself." }
};

export const challengeText = {
  realWorldHeading: "The real-world version",
  toQuestions: "What would you do? ▶",
  timeUp: "Too slow! The moment passed.",
  hunger: "Hunger",
  toVerdict: "See how you did ▶"
};

export const verdictText = {
  heading: "Verdict",
  toolWon: "You won {tool}!",
  toolCracked: "You won {tool}, but it came out cracked.",
  crackedAt: "It cracked {note}.",
  back: "Back to the road"
};

export const tierLabels = {
  best: "Best",
  good: "Good",
  weak: "Weak",
  feeds: "Feeds the troll"
};

// The top of the Credits screen.
export const creditsIntro = {
  builtBy: "Built by Tarunya Dharmarajan, with assistance from Claude Code.",
  madeFor: "Made for the NYU Gallatin seminar Trolling and the Ecology of Provocations."
};

// Shown on the in-game Credits screen. Keep in sync with CREDITS.md.
export const credits = [
  { what: "Press Start 2P (font)", who: "CodeMan38", license: "SIL Open Font License 1.1", source: "Google Fonts" },
  { what: "VT323 (font)", who: "Peter Hull", license: "SIL Open Font License 1.1", source: "Google Fonts" },
  { what: "Endesga 32 colour palette", who: "ENDESGA", license: "Free to use, credited", source: "lospec.com/palette-list/endesga-32" },
  { what: "All characters, scenes and the painted map", who: "Tarunya Dharmarajan with Claude Code", license: "", source: "data/sprites.js, js/ui/" }
];
