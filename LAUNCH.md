# Light-theme waitlist launch

Objective: sell the idea of Screenshot to Animation with one convincing, explicitly curated demo and an email signup. No claim that arbitrary screenshot generation is available today.

Surfaces: responsive navigation, hero, static/animated editor demo with replay and pause, three-step explanation, email form, FAQ, footer and privacy dialog. Cream canvas, charcoal type, orange accent, restrained motion.

Stack: native HTML/CSS/JavaScript; no runtime dependencies. Root index.html, styles.css and app.js. Netlify Forms handles email collection on deployment. Local preview must never report a signup as saved.

Commands: `npm run build` validates JS and produces dist; `npm run dev` serves locally. Browser checks cover 320, 768, 1024, 1440px, demo controls, reduced motion, keyboard use, and form failure/success boundaries.

Style: two-space indentation, semantic elements, CSS custom properties; e.g. `const form = document.querySelector('form');`.

Boundaries: no fake testimonials/counts, no live generation or paid checkout; no deployment without a destination. Keep original example content as the curated demo.

Tasks:
- [x] Light landing page and responsive demo presentation.
- [x] Working before/after, replay/pause, reduced-motion behavior.
- [x] Accessible waitlist with honest errors and privacy details.
- [x] Build, browser checks and launch handoff.

Deployment: enable Netlify form detection before deploying dist, confirm the waitlist form appears in the dashboard, then submit and verify a real email before sharing. Collection is not verified until deployed. Other hosting requires replacing the form endpoint with a real signup backend.

## Verification and handoff

Implementation complete: light responsive page; still/motion toggle; five-second animation with pause, resume and replay; reduced-motion default; waitlist validation, pending/success/error handling; native keyboard-accessible FAQ and privacy dialog; metadata and favicon. No external fonts, images or runtime packages are needed.

Run `npm ci`, then `npm test` for the build and persistent browser regression checks. Tests use installed Google Chrome, `CHROME_PATH`, or Playwright Chromium (`npx playwright install chromium`). Python 3 provides the local test server. Screenshots are written to `/tmp/screenshot-to-animation-desktop.png` and `/tmp/screenshot-to-animation-mobile.png`.

Verified: 320/768/1024/1440px without horizontal overflow, zero axe WCAG A/AA violations in the stable UI, no browser runtime errors, replay/pause/resume/completion, reduced motion, privacy Escape dismissal, preview submission refusal, and simulated provider error/success. Simulation checks UI and payload behavior; it does not prove real email collection.

Netlify builds automatically enable submission through `NETLIFY=true`; other builds keep the honest preview state. Configure form detection as described in https://docs.netlify.com/manage/forms/setup/ and deploy through the Netlify build pipeline (not a locally built disabled preview). Before public sharing, confirm a real signup in the Netlify dashboard and configure email notifications or export access. Include unsubscribe handling in the email tool used to send updates.

Deferred: public deployment and live collection verification require the hosting destination/account. Arbitrary screenshot generation, exports, payments, launch date and pricing belong to the product release; the page makes no availability claims for them.
