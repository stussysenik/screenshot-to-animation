const editor = document.getElementById("editor");
const stillButton = document.getElementById("still");
const motionButton = document.getElementById("motion");
const pauseButton = document.getElementById("pause");
const replayButton = document.getElementById("replay");
const progress = document.getElementById("progress");
const time = document.getElementById("time");
const motionStatus = document.getElementById("motion-status");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let animations = [];
let frame;
let isStill = false;

function updatePlayback() {
  const elapsed = Math.min(5000, animations[0]?.currentTime || 0);
  progress.style.width = `${elapsed / 50}%`;
  time.textContent = `0:0${Math.floor(elapsed / 1000)} / 0:05`;
  const playing = animations[0]?.playState === "running";
  pauseButton.textContent = playing ? "Ⅱ" : "▶";
  pauseButton.setAttribute("aria-label", playing ? "Pause demo" : "Play demo");
  motionStatus.textContent = isStill
    ? "Original still frame"
    : elapsed >= 5000
      ? "Ready for another look"
      : playing
        ? "Animation preview"
        : "Animation paused";
  if (playing) frame = requestAnimationFrame(updatePlayback);
}

function setView(still) {
  cancelAnimationFrame(frame);
  animations.forEach((animation) => animation.cancel());
  animations = [];
  isStill = still;
  stillButton.setAttribute("aria-pressed", String(still));
  motionButton.setAttribute("aria-pressed", String(!still));
  pauseButton.disabled = still;
  if (!still) {
    const add = (element, keyframes, options) =>
      animations.push(element.animate(keyframes, { fill: "both", ...options }));
    add(
      editor,
      reducedMotion.matches
        ? [{ opacity: 1 }, { opacity: 1 }]
        : [
            { opacity: 0, transform: "translateY(18px) scale(.96)", offset: 0 },
            { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.18 },
            { opacity: 1, transform: "translateY(0) scale(1)", offset: 1 },
          ],
      { duration: 5000, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    if (!reducedMotion.matches) {
      editor.querySelectorAll(".line").forEach((line, i) =>
        add(
          line,
          [
            { opacity: 0, transform: "translateX(-8px)" },
            { opacity: 1, transform: "translateX(0)" },
          ],
          { duration: 400, delay: 600 + i * 130, easing: "ease-out" },
        ),
      );
      add(editor.querySelector(".cursor"), [{ opacity: 0 }, { opacity: 1 }], {
        duration: 450,
        delay: 3000,
        iterations: 4,
        direction: "alternate",
      });
    }
  }
  updatePlayback();
}

stillButton.addEventListener("click", () => setView(true));
motionButton.addEventListener("click", () => setView(false));
replayButton.addEventListener("click", () => setView(false));
pauseButton.addEventListener("click", () => {
  cancelAnimationFrame(frame);
  if (animations[0]?.playState === "finished") return setView(false);
  const playing = animations[0]?.playState === "running";
  animations.forEach((animation) =>
    playing ? animation.pause() : animation.play(),
  );
  updatePlayback();
});
reducedMotion.addEventListener("change", () => setView(true));
setView(reducedMotion.matches);
document
  .querySelectorAll('a[href="#demo"]')
  .forEach((link) =>
    link.addEventListener("click", () => setView(reducedMotion.matches)),
  );

const privacy = document.getElementById("privacy");
document
  .querySelectorAll("[data-privacy]")
  .forEach((button) =>
    button.addEventListener("click", () => privacy.showModal()),
  );

const form = document.getElementById("waitlist-form");
const formStatus = document.getElementById("form-status");
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submit = form.querySelector("[type=submit]");
  if (submit.disabled) return;
  formStatus.dataset.state = "";
  if (!document.querySelector('meta[name="waitlist-enabled"]')) {
    formStatus.dataset.state = "error";
    formStatus.textContent =
      "Signups aren’t open on this preview. Please check back when the site launches.";
    return;
  }
  const body = new URLSearchParams(new FormData(form)).toString();
  submit.disabled = true;
  form.setAttribute("aria-busy", "true");
  formStatus.textContent = "Saving your spot…";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error("Signup failed");
    formStatus.textContent =
      "You’re on the list. We’ll be in touch when it’s ready.";
    submit.textContent = "You’re on the list ✓";
    form.querySelector("[type=email]").readOnly = true;
  } catch {
    formStatus.dataset.state = "error";
    formStatus.textContent =
      "We couldn’t save your email. Please try again in a moment.";
    submit.disabled = false;
  } finally {
    form.removeAttribute("aria-busy");
  }
});
