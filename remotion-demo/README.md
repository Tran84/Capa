# remotion-demo

Two compositions:

- `RepoGuide`: a 70 s Vietnamese tutorial on the 20 repos (6 layers, A-to-Z workflow, commands). `src/guide/`. Render with `npm run render:guide`.
- `ToolkitVideo`: the short sample below.

A 1920×1080, 30 fps, ~8.3 s sample video: intro → six toolkit layers → outro, with slide and fade transitions.

- `npm run dev` — open Remotion Studio to preview and edit.
- `npm run render` — render `out/toolkit-video.mp4`.

Inter and JetBrains Mono are bundled in `public/fonts/`, so rendering needs no Google Fonts access.
In a sandbox that blocks `remotion.media`, point Remotion at a local headless Chromium:
`npx remotion render ToolkitVideo out/toolkit-video.mp4 --browser-executable=/path/to/chrome-headless-shell`.
