// ============================================================
// Small helpers for building the page safely.
// el() always sets text with textContent, never innerHTML,
// so a player's name can never be turned into HTML.
// ============================================================

/**
 * Make an element.
 *   el("button", { class: "btn", text: "Start", onclick: fn, attrs: { type: "button" } }, [children])
 */
export function el(tag, opts = {}, children = []) {
  const node = document.createElement(tag);
  if (opts.class) node.className = opts.class;
  if (opts.text != null) node.textContent = opts.text;
  if (opts.attrs) {
    for (const [k, v] of Object.entries(opts.attrs)) {
      if (v === false || v == null) continue;
      node.setAttribute(k, v === true ? "" : v);
    }
  }
  if (opts.style) {
    for (const [k, v] of Object.entries(opts.style)) node.style.setProperty(k, v);
  }
  for (const [k, v] of Object.entries(opts)) {
    if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
  }
  for (const child of children) {
    if (child == null || child === false) continue;
    node.append(child);
  }
  return node;
}

/** True when the player's system asks for less motion. */
export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** A shuffled copy of a list (Fisher–Yates). Used so the best answer isn't always first. */
export function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Wait a moment (shorter when reduced motion is on). */
export function pause(ms) {
  return new Promise(resolve => setTimeout(resolve, reducedMotion() ? Math.min(ms, 250) : ms));
}

/** Replace {key} placeholders in a template string, e.g. fill("You won {tool}!", { tool: "X" }). */
export function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match));
}

/** Shake an element once (used when a troll is beaten). Skipped under reduced motion. */
export function shake(node) {
  if (reducedMotion()) return;
  node.classList.remove("shake");
  void node.offsetWidth; // restart the animation
  node.classList.add("shake");
}
