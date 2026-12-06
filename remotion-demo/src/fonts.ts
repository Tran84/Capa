import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Inter is bundled in public/fonts (SIL Open Font License) and covers Vietnamese.
export const fontFamily = "Inter";

loadFont({
  family: fontFamily,
  url: staticFile("fonts/Inter-Regular.otf"),
  weight: "400",
});
loadFont({
  family: fontFamily,
  url: staticFile("fonts/Inter-Bold.otf"),
  weight: "700",
});
loadFont({
  family: fontFamily,
  url: staticFile("fonts/Inter-ExtraBold.otf"),
  weight: "800",
});

// JetBrains Mono is bundled in public/fonts (SIL Open Font License) for terminal text.
export const monoFamily = "JetBrains Mono";

loadFont({
  family: monoFamily,
  url: staticFile("fonts/JetBrainsMono-Regular.ttf"),
  weight: "400",
});
