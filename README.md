# ShadowRun
[Open the single-user campus demo](https://aman95252.github.io/ShadowRun/)

Plan lunch breaks for three groups sharing a food counter area. Compare the original timetable against shifted breaks and different counter counts. Watch an interactive 3D replay or inspect waiting patterns on the heatmap.

## Demo
1. Open Projects and duplicate Campus lunch or Tech fest.
2. In Campus editor, adjust group sizes, walking times or fixed slots. Download the three-row CSV template to import your timetable. Drag to swap block locations.
3. Change counters and select Balance groups. Run scenario, switch to Heatmap and scrub the timeline.
4. Open Analytics to inspect each schedule, jump to peak demand, print or export CSV.

## Run locally
Use a static web server, for example python -m http.server 8000 and open http://localhost:8000. No build step. Run node test.cjs for model checks. Three.js is bundled under the included MIT license.

## Scope
Fictional examples. The overview is an illustration. Playback uses modeled events and schematic paths. Changing placement does not change entered walking times. Up to 60 people per group, one shared FIFO queue, one to four counters, unlimited seating. No timetable clash detection. This demo is for comparison, not safety decisions. Data is stored only in browser local storage. Use aggregate inputs without personal information.
