# Project Instructions

## Project
- Preserve the existing README behavior and existing user workflows.
- This is a vanilla, static Backgammon training app: HTML, CSS, and browser JavaScript with no build system or external UI framework.
- Main app files are in `src/`; `src/index.html` loads the scripts and styles, while feature logic is split across `src/*.js`.
- `tests/*.test.js` uses Node's built-in `node:test` runner.
- `SampleBlunders.json` is bundled sample data. `batch_eval.py` is a separate GNU Backgammon reevaluation tool, not part of the browser app.

## Tech Stack
- Vanilla HTML5, CSS3, and modern JavaScript (ES6+).
- Do not introduce external UI frameworks, bundlers, or build steps unless explicitly asked.
- Use browser APIs and existing project helpers; keep scripts compatible with direct loading from `src/index.html`.

## Run and Test
- Run the app from `src/` with a local static server, for example `python3 -m http.server 8000`, then open `http://localhost:8000/src/`.
- Run the JavaScript tests with `node --test tests/*.test.js`.
- Run the Python tool only when its behavior is changed: `python3 batch_eval.py --help`.
- Do not add package or dependency manifests unless the task requires them.

## Testing Expectations
- Add or update focused `node:test` cases for behavior changes and regressions.
- Test GNU HTML extraction, JSON import/export, browser logic, and portrait/landscape layout behavior when those areas change.
- Preserve existing test patterns; tests may load source files with `vm` and `fs` when DOM APIs are not available.
- Make changes small enough to verify in the existing test suite, and fix failures in code you changed.

## Browser and Mobile
- Support modern desktop browsers and mobile Safari/Chrome; keep the app usable at small widths and in both portrait and landscape orientations.
- Preserve touch-friendly controls, viewport-fit behavior, compact mobile text, canvas rendering, and the existing collapse/section layout.
- Test CSS changes against the media-query expectations in `tests/landscape-layout.test.js`.
- Use responsive CSS and avoid overflow, fixed-height assumptions, or desktop-only interactions.

## Data Compatibility
- Preserve compatibility with existing exported/imported JSON blunder data and browser `localStorage` state.
- GNU analysis input is HTML; retain tolerant parsing of GNU exports and the PositionID/MatchID formats used by the app.
- `PositionID:MatchID` lines exported by the app must remain one entry per line and compatible with `batch_eval.py`.
- `batch_eval.py` consumes `positions.txt` and writes `results.json`; keep that JSON import/export contract synchronized with the browser app.
- Migrate persisted or imported data safely and compatibly; do not silently discard unknown fields or old formats.

## Scope and Documentation
- Refer to `README.md` for existing app features and expected user-facing behavior.
- Ask before adding any feature not requested.
- Keep changes within the stated request; do not add unrelated features or dependencies.
- Update `README.md` only when a user-facing feature or workflow changes.

## `batch_eval.py` and Python Tooling
- Keep `batch_eval.py` independent from browser app code and run it only as a separate Python CLI.
- Preserve its standard-library-only implementation and GNU Backgammon CLI interface.
- Preserve the `python3 batch_eval.py` and `python batch_eval.py` usage documented for Linux and Windows.
