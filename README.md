# Abedellah Abusuhaiban: portfolio

Personal portfolio site. No build step: open `index.html`.

- `index.html`: the main page (intro, career and education timelines, credentials, case room, billboard, contact).
- `theater.html`: the Theater, a WebGL room of 42 screens, entered by a flight through starlight and hosted by Vega.
- `assets/data.js`: every screen's content, the weekly cases and the planned cases. Edit this to publish a case.
- `assets/viz.js`: the diagram drawn on each screen.
- `assets/js/guide.js`: Vega, the guide robot, built and animated in code (used in the Theater and on the main page).
- `assets/js/guide-dock.js`: the small Vega on the main page.
- `assets/vega.js`, `assets/vega.css`: Vega's chat (answers, CV hand-off, ERP readiness check, framework finder, section tips).
- `assets/vega-kb.js`: what Vega knows, with a source for every number. Add the LinkedIn URL here when ready.
- `assets/Abedellah-Abusuhaiban-CV.pdf`: the public CV (no phone number).
- `assets/js/`: the Theater engine (`theater.js`, `theater-ui.js`, `screens.js`) and the sky shader (`blackhole.js`).
- `assets/vendor/three/`: three.js r170 (MIT licence).

Adding `?speed=10` to the Theater address fast-forwards the intro, for testing.
