# The BK System
Workout tracker, formerly called Overload. `proto/` is the shared source, `standalone/` adds what the offline home screen app needs, and `docs/` is the built app that GitHub Pages serves.

- Build: `python3 build_standalone.py proto standalone docs`
- Tests: `node test.js` (plans and progression), `node flow.js` (screens and saving). `node solo.js` (offline and restore) reads the build from `dist/`, so build there first: `python3 build_standalone.py proto standalone dist`

`proto/brand.js` draws the logo and the crew (BK Mike, BK Aaron, Mad Luke). The names `overload-v1` (saved workouts), `app: 'overload'` (backup files), `overload-` (offline cache) and the web address stay as they are: changing them would lose workouts saved on phones.

Fonts: Barlow and Bungee, SIL Open Font License, see `docs/LICENSE-fonts.txt`.
