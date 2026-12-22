# Overload
Workout tracker. `proto/` is the shared source, `standalone/` adds what the offline home screen app needs, and `docs/` is the built app that GitHub Pages serves.

- Build: `python3 build_standalone.py proto standalone docs`
- Tests: `node test.js` (plans and progression), `node flow.js` (screens and saving). `node solo.js` (offline and restore) reads the build from `dist/`, so build there first: `python3 build_standalone.py proto standalone dist`

Fonts: Barlow, SIL Open Font License, see `docs/LICENSE-fonts.txt`.
