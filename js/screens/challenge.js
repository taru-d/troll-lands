// CHALLENGE: one troll stop, played right inside its zoomed-in scene.
//   1. Folk form:       the troll appears as it does in Norse folklore.  ┐ short speech
//   2. Transformation:  it changes into its modern form.                 │ bubbles from
//   3. The attack:      it comes after the player in the story world.    ┘ data scripts
//   4. Real-world:      a short card spelling out the online version.
//   5. Four questions:  one per framework step.
//   6. The defeat:      the troll shrinks away and drops its tool.
// Then it records the tool and goes to the verdict.
import { el, shuffled, pause, shake, fill, reducedMotion } from "../ui/dom.js";
import { drawSprite, spriteSize } from "../ui/pixelArt.js";
import { playDialogue, splitIntoLines } from "../ui/dialogue.js";
import { playScript } from "../ui/script.js";
import { createStage } from "../ui/sceneStage.js";
import { spotsFor } from "../ui/sceneArt.js";
import { createTopHud, setJotunStage, updateHungerMeter } from "../ui/hud.js";
import { getState, setState, fillName } from "../state.js";
import { applyAnswer, challengeResult } from "../scoring.js";
import { challenges } from "../../data/challenges.js";
import { tools } from "../../data/tools.js";
import { stops, steps, characters, challengeText, verdictText } from "../../data/story.js";

export function render(app, { challengeId }, goTo) {
  const challenge = challenges.find(c => c.id === challengeId);
  const stopIndex = stops.findIndex(s => s.challengeId === challengeId);
  const stop = stops[stopIndex];
  const state = getState();
  const pos = spotsFor(challenge.scene);
  const tool = tools[challenge.tool];
  const say = text => fillName(text, state.name);

  // ---- The scene, zooming in from the map ----
  const stage = createStage(app, challenge.scene, { zoom: true });
  const hud = createTopHud(state.hunger, { title: challenge.stop, subtitle: challenge.troll });
  app.prepend(hud.bar);
  stage.viewport.style.setProperty("--stop-color", stop.color);

  stage.place(drawSprite(characters[state.character].sprite, { unit: 2.2 }), ...pos.hero);
  let troll = stage.place(drawSprite(challenge.folkSprite, { unit: 2.2, className: "bob" }), ...pos.troll);
  const extras = [];        // ring light, bots, comment bubbles: removed at the defeat
  let bubbleTimer = null;

  // Who's speaking, and where their heads are (for speech bubbles).
  const names = { hero: state.name, troll: challenge.troll, narrator: "" };
  let trollSprite = challenge.folkSprite;
  const headOf = who => {
    if (who === "hero") return [pos.hero[0], pos.hero[1] - spriteSize(characters[state.character].sprite).h * 2.2];
    if (who === "troll") return [pos.troll[0], pos.troll[1] - spriteSize(trollSprite).h * 2.2 - (extras.length ? 10 : 0)];
    return null;
  };
  const script = (beats, opts) =>
    playScript(stage, beats.map(b => ({ ...b, text: say(b.text) })), { headOf, names, ...opts });

  // ---- 1. Folk form: the troll blocks the way ----
  function showFolkForm() {
    script(challenge.folkScript, { onDone: showTransformation });
  }

  // ---- 2. Transformation ----
  function showTransformation() {
    transformTroll();
    // Wait for the flash before the next line appears.
    setTimeout(() => script(challenge.transformScript, { onDone: showAttack }), reducedMotion() ? 0 : 700);
  }

  /** Flash, then swap the folk troll for its modern form and bring in its helpers. */
  function transformTroll() {
    const flash = el("div", { class: "transform-flash", attrs: { "aria-hidden": "true" } });
    stage.world.append(flash);
    setTimeout(() => flash.remove(), 900);
    troll.classList.add("transforming");
    setTimeout(() => {
      const [tx, ty] = pos.troll;
      troll.remove();
      if (challenge.modernSprite === "influencer") {
        extras.push(stage.place(drawSprite("ringLight", { unit: 2.6, className: "ring-glow" }), tx, ty - 14));
      }
      troll = stage.place(drawSprite(challenge.modernSprite, { unit: 2.2, className: "bob pop-in" }), tx, ty);
      trollSprite = challenge.modernSprite;
      if (challenge.minionSprite) {
        const spots = [[-60, -10], [-36, -52], [30, -60], [62, -24], [-80, -40], [46, 6], [-20, 10], [84, -54]];
        spots.forEach(([dx, dy], i) => {
          const minion = drawSprite(challenge.minionSprite, { unit: 1.6, className: "pop-in minion" });
          minion.style.animationDelay = `${i * 90}ms`;
          extras.push(stage.place(minion, tx + dx, ty + dy));
        });
      }
    }, reducedMotion() ? 0 : 450);
  }

  // ---- 3. The attack ----
  function showAttack() {
    if (challenge.modernSprite === "influencer") {
      // He's recording: a little REC tag by his phone.
      const [tx, ty] = pos.troll;
      extras.push(stage.place(el("div", { class: "rec-tag", text: "● REC" }), tx + 26, ty - 30));
    }
    // The comments start flooding in on the first narrator line (or right away if there isn't one).
    const beats = challenge.attackScript;
    const floodAt = Math.max(0, beats.findIndex(b => b.who === "narrator"));
    script(beats, {
      onLine: i => { if (i === floodAt) startBubbles(); },
      onDone: showRealWorld
    });
  }

  /** Hateful comments that float up around the hero during the attack. */
  function startBubbles() {
    const lines = challenge.attackBubbles || [];
    if (!lines.length) return;
    let n = 0;
    const spawn = () => {
      if (!stage.viewport.isConnected) return clearInterval(bubbleTimer);
      const [hx, hy] = pos.hero;
      const bubble = el("div", { class: "comment-bubble", text: say(lines[n % lines.length]) });
      const x = Math.max(70, hx - 10 + ((n * 47) % 130));   // keep clear of the screen edge
      const y = hy - 40 - ((n * 31) % 50);
      extras.push(stage.place(bubble, x, y));
      if (reducedMotion()) { if (n >= 3) clearInterval(bubbleTimer); }
      else setTimeout(() => bubble.remove(), 3600);
      n++;
    };
    spawn();
    bubbleTimer = setInterval(spawn, reducedMotion() ? 0 : 900);
  }

  /** Stop new comments, and clear away the ones still floating. */
  function stopBubbles() {
    clearInterval(bubbleTimer);
    stage.world.querySelectorAll(".comment-bubble").forEach(b => b.remove());
  }

  // ---- 4. The real-world version ----
  function showRealWorld() {
    stopBubbles();
    const btn = el("button", {
      class: "btn btn-big", text: challengeText.toQuestions, attrs: { type: "button" },
      onclick: () => showQuestion(0)
    });
    stage.ui.replaceChildren(
      el("section", { class: "window real-world" }, [
        el("h2", { class: "real-world-heading", text: challengeText.realWorldHeading }),
        el("p", { class: "real-world-text", text: say(challenge.realWorld) }),
        el("div", { class: "button-row" }, [btn])
      ])
    );
    btn.focus();
  }

  // ---- 5. The four questions ----
  function showQuestion(i) {
    const question = challenge.questions[i];
    const step = steps[question.step];
    let answered = false;
    let timer = null;

    const optionButtons = shuffled(question.options).map((option, n) =>
      el("button", {
        class: "option",
        attrs: { type: "button" },
        onclick: () => choose(option, optionButtons[n])
      }, [
        el("span", { class: "option-letter", text: "ABCD"[n], attrs: { "aria-hidden": "true" } }),
        el("span", { class: "option-text", text: say(option.text) })
      ])
    );

    const timerBar = question.timerSeconds
      ? el("div", { class: "timer", attrs: { "aria-hidden": "true" } }, [el("div", { class: "timer-fill" })])
      : null;
    const timerNote = el("p", { class: "timer-note", attrs: { "aria-live": "assertive" } });

    stage.ui.replaceChildren(
      el("section", { class: "window question" }, [
        el("p", { class: "step-pill", text: `Step ${step.number} of 4 · ${step.label}` }),
        el("h2", { class: "question-prompt", text: say(question.prompt) }),
        timerBar,
        timerNote,
        el("div", { class: "options" }, optionButtons)
      ])
    );
    optionButtons[0].focus();

    // Optional timer: if it runs out, the answer counts as "weak".
    if (question.timerSeconds) {
      const fillBar = timerBar.firstChild;
      fillBar.style.transitionDuration = `${question.timerSeconds}s`;
      requestAnimationFrame(() => requestAnimationFrame(() => fillBar.classList.add("running")));
      timer = setTimeout(() => {
        timerNote.textContent = challengeText.timeUp;
        choose(null, null);
      }, question.timerSeconds * 1000);
    }

    async function choose(option, button) {
      if (answered) return; // ignore double clicks
      answered = true;
      clearTimeout(timer);
      optionButtons.forEach(b => { b.disabled = true; });
      if (button) button.classList.add("chosen");

      const before = getState();
      const after = applyAnswer(before, challenge.id, question, option);
      setState(after);
      updateHungerMeter(hud.meter, after.hunger, before.hunger);
      setJotunStage(hud.jotun, after.hunger);

      await pause(900);
      if (i < challenge.questions.length - 1) showQuestion(i + 1);
      else showDefeat();
    }
  }

  // ---- 6. The defeat: record the tool, and the troll drops it ----
  function showDefeat() {
    stopBubbles();
    const s = getState();
    const result = challengeResult(s, challenge.id);
    setState({
      ...s,
      tools: { ...s.tools, [challenge.tool]: { cracked: result.cracked, crackNotes: result.crackNotes } },
      stopsCleared: Math.max(s.stopsCleared, stopIndex + 1)
    });

    extras.forEach(x => x.classList.add("vanish"));
    troll.classList.remove("bob");
    troll.classList.add("defeated");
    shake(stage.viewport);
    const toolSprite = drawSprite(tool.sprite, { unit: 1.6, cracked: result.cracked, className: "tool-drop" });
    const toolWrap = el("div", { class: `tool-on-stage ${result.cracked ? "is-cracked" : "is-whole"}` }, [
      toolSprite,
      result.cracked ? null : el("span", { class: "sparkles", attrs: { "aria-hidden": "true" } })
    ]);
    stage.place(toolWrap, ...pos.toolDrop);

    const toolLine = fill(result.cracked ? verdictText.toolCracked : verdictText.toolWon, { tool: tool.name })
      + (result.cracked ? " " + fill(verdictText.crackedAt, { note: result.crackNotes.join(", and ") }) : "");

    stage.ui.replaceChildren();
    playDialogue(stage.ui, [...splitIntoLines(say(challenge.defeat)), toolLine], {
      speaker: null,
      doneLabel: challengeText.toVerdict,
      onDone: () => goTo("verdict", { challengeId: challenge.id })
    });
  }

  showFolkForm();
}
