// CHARACTER SELECT: pick one of three looks, then type a name.
import { el } from "../ui/dom.js";
import { drawSprite } from "../ui/pixelArt.js";
import { createStage } from "../ui/sceneStage.js";
import { getState, setState } from "../state.js";
import { characters, characterSelect as text } from "../../data/story.js";

const MAX_NAME = 16;

/** Tidy the typed name: trim, squash extra spaces, cut to 16 characters. */
function cleanName(raw) {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_NAME);
}

export function render(app, params, goTo) {
  let chosen = getState().character; // "look1" | "look2" | "look3" | null

  const cards = Object.entries(characters).map(([key, c]) =>
    el("button", {
      class: "char-card",
      attrs: { type: "button", "aria-pressed": String(chosen === key), "aria-label": c.label, "data-key": key },
      onclick: () => choose(key)
    }, [
      drawSprite(c.sprite, { scale: 7, className: "bob" })
    ])
  );

  function choose(key) {
    chosen = key;
    cards.forEach(card => card.setAttribute("aria-pressed", String(card.dataset.key === key)));
    error.textContent = "";
  }

  const input = el("input", {
    class: "name-input",
    attrs: {
      id: "hero-name", type: "text", maxlength: MAX_NAME, autocomplete: "off",
      spellcheck: "false", value: getState().name || "", "aria-describedby": "name-help name-error"
    }
  });
  const error = el("p", { class: "form-error", attrs: { id: "name-error", role: "alert" } });

  const form = el("form", {
    class: "char-form",
    onsubmit: e => {
      e.preventDefault();
      const name = cleanName(input.value);
      if (!chosen) { error.textContent = "Choose a look for your hero first."; cards[0].focus(); return; }
      if (!name) { error.textContent = "Type a name for your hero."; input.focus(); return; }
      setState({ ...getState(), character: chosen, name });
      goTo("intro");
    }
  }, [
    el("label", { class: "name-label", text: text.namePrompt, attrs: { for: "hero-name" } }),
    input,
    el("p", { class: "form-help", text: text.nameHelp, attrs: { id: "name-help" } }),
    error,
    el("button", { class: "btn btn-big", text: text.begin, attrs: { type: "submit" } })
  ]);

  const stage = createStage(app, "tingby", { variant: "day" });
  stage.place(drawSprite("bell", { unit: 1.1 }), 240, 120);
  stage.ui.classList.add("ui-center");
  stage.ui.append(
    el("section", { class: "window char-window" }, [
      el("h1", { class: "screen-title", text: text.heading }),
      el("div", { class: "char-cards", attrs: { role: "group", "aria-label": text.heading } }, cards),
      form
    ])
  );
  cards[0].focus();
}
