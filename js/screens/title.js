// TITLE SCREEN: Tingby in daylight, the Jotun peeking over the mountains,
// a Start button, and a small "Credits" link in the bottom-right corner
// that opens the credits in a pop-up.
import { el } from "../ui/dom.js";
import { drawSprite } from "../ui/pixelArt.js";
import { createStage } from "../ui/sceneStage.js";
import { createJotun } from "../ui/hud.js";
import { resetState } from "../state.js";
import { title, credits, creditsIntro } from "../../data/story.js";

export function render(app, params, goTo) {
  const stage = createStage(app, "tingby", { variant: "day" });
  stage.place(createJotun(5, 5, 2.4), 400, 100, { layer: "behind" });  // peeking over the peaks
  stage.place(drawSprite("bell", { unit: 1.1 }), 240, 120);            // the bell, still in its tower

  const startBtn = el("button", {
    class: "btn btn-big", text: "Start", attrs: { type: "button" },
    onclick: () => { resetState(); goTo("characterSelect"); }
  });

  // The little "Credits" link in the corner. (It's a button styled like a link,
  // so it works with Tab and Enter.)
  const creditsLink = el("button", {
    class: "credits-link", text: "Credits",
    attrs: { type: "button", "aria-haspopup": "dialog" },
    onclick: () => openCredits(creditsLink)
  });

  stage.ui.append(
    el("div", { class: "title-card" }, [
      el("h1", { class: "game-title", text: title.name }),
      el("p", { class: "tagline", text: title.tagline }),
      el("div", { class: "button-row" }, [startBtn])
    ]),
    creditsLink
  );
  startBtn.focus();
}

/** Show the credits in a pop-up. Close with ✕, Escape, or a click outside it. */
function openCredits(returnFocusTo) {
  const closeBtn = el("button", {
    class: "popup-close", text: "✕",
    attrs: { type: "button", "aria-label": "Close credits" }
  });
  const popup = el("div", {
    class: "popup",
    attrs: { role: "dialog", "aria-modal": "true", "aria-labelledby": "credits-title" }
  }, [
    closeBtn,
    el("h2", { class: "popup-title", text: "Credits", attrs: { id: "credits-title" } }),
    el("p", { class: "credits-by", text: creditsIntro.builtBy }),
    el("p", { class: "popup-text", text: creditsIntro.madeFor }),
    el("ul", { class: "credits-list" }, credits.map(c =>
      el("li", {}, [
        el("strong", { text: c.what }),
        el("span", { text: ` by ${c.who}.${c.license ? ` ${c.license}.` : ""} Source: ${c.source}.` })
      ])
    ))
  ]);
  const overlay = el("div", { class: "popup-overlay" }, [popup]);

  function close() {
    overlay.remove();
    document.removeEventListener("keydown", onKey);
    returnFocusTo.focus();
  }
  function onKey(e) {
    if (e.key === "Escape") close();
    if (e.key === "Tab") { e.preventDefault(); closeBtn.focus(); }  // keep focus inside the pop-up
  }
  closeBtn.addEventListener("click", close);
  overlay.addEventListener("click", e => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", onKey);

  document.body.append(overlay);
  closeBtn.focus();
}
