const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const { existsSync } = require("node:fs");
const server = spawn(
  "python3",
  ["-m", "http.server", "4174", "--directory", "dist"],
  { stdio: "ignore" },
);
let browser;
(async () => {
  browser = await chromium.launch({
    headless: true,
    executablePath:
      process.env.CHROME_PATH ||
      (existsSync("/usr/bin/google-chrome")
        ? "/usr/bin/google-chrome"
        : undefined),
    args: ["--no-sandbox"],
  });
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      await fetch("http://localhost:4174");
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://localhost:4174");
  await page.getByRole("button", { name: "Still", exact: true }).click();
  for (const width of [320, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      `Overflow at ${width}`,
    );
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.equal(
      result.violations.length,
      0,
      JSON.stringify(
        result.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
      ),
    );
  }
  await page.getByRole("button", { name: "Still", exact: true }).click();
  assert.equal(
    await page
      .getByRole("button", { name: "Still", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  assert(
    await page
      .getByRole("button", { name: "Play demo", exact: true })
      .isDisabled(),
  );
  await page.getByRole("button", { name: "Replay demo" }).click();
  await page.getByRole("button", { name: "Pause demo", exact: true }).click();
  const paused = await page.locator("#time").textContent();
  await page.waitForTimeout(1100);
  assert.equal(await page.locator("#time").textContent(), paused);
  await page.getByRole("button", { name: "Play demo", exact: true }).click();
  await page.waitForTimeout(5200);
  assert.equal(await page.locator("#time").textContent(), "0:05 / 0:05");
  await page.screenshot({
    path: "/tmp/screenshot-to-animation-desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Privacy", exact: true })
    .first()
    .click();
  assert(await page.getByRole("dialog").isVisible());
  await page.keyboard.press("Escape");
  assert(!(await page.getByRole("dialog").isVisible()));
  await page.locator("#email").fill("test@example.com");
  await page.getByRole("button", { name: "Keep me in the loop" }).click();
  assert.match(await page.locator("#form-status").textContent(), /aren’t open/);
  await page.evaluate(() => {
    const m = document.createElement("meta");
    m.name = "waitlist-enabled";
    document.head.append(m);
  });
  await page.route("http://localhost:4174/", (route) =>
    route.request().method() === "POST"
      ? route.fulfill({ status: 500, body: "Unavailable" })
      : route.continue(),
  );
  await page.getByRole("button", { name: "Keep me in the loop" }).click();
  await page.waitForFunction(() =>
    document.querySelector("#form-status").textContent.includes("couldn’t"),
  );
  assert.equal(await page.locator("#email").inputValue(), "test@example.com");
  await page.unroute("http://localhost:4174/");
  let payload;
  await page.route("http://localhost:4174/", (route) => {
    if (route.request().method() === "POST") {
      payload = route.request().postData();
      return route.fulfill({ status: 200, body: "OK" });
    }
    return route.continue();
  });
  await page.getByRole("button", { name: "Keep me in the loop" }).click();
  await page.getByRole("button", { name: "You’re on the list ✓" }).waitFor();
  assert.match(payload, /email=test%40example.com/);
  assert.match(payload, /form-name=waitlist/);
  await page.unroute("http://localhost:4174/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  assert.equal(
    await page.locator("#still").getAttribute("aria-pressed"),
    "true",
  );
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "/tmp/screenshot-to-animation-mobile.png",
    fullPage: true,
  });
  assert.deepEqual(errors, []);
  console.log(
    "PASS: 4 viewport widths, axe accessibility, still/replay/pause/completion, privacy keyboard, preview refusal, simulated form failure/success, reduced motion, no runtime errors.",
  );
})()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    server.kill();
  });
