import { Audio } from "@remotion/media";
import { staticFile } from "remotion";

// Synthesized by scripts/generate-audio.py.
export const SFX = {
  whoosh: staticFile("audio/whoosh.wav"),
  pop: staticFile("audio/pop.wav"),
  popHigh: staticFile("audio/pop-high.wav"),
  typing: staticFile("audio/typing.wav"),
  chime: staticFile("audio/chime.wav"),
  riser: staticFile("audio/riser.wav"),
  music: staticFile("audio/music.mp3"),
};

// Whoosh that plays as a scene slides or fades in (frame 0 of the scene is the start of its transition).
export const SceneWhoosh = () => (
  <Audio name="Whoosh" src={SFX.whoosh} volume={0.7} />
);
