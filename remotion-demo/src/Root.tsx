import { Composition, Folder, Still } from "remotion";
import { Avatar } from "./brand/Avatar";
import { FacebookCover } from "./brand/Cover";
import { IntroScene } from "./IntroScene";
import { LayersScene } from "./LayersScene";
import { OutroScene } from "./OutroScene";
import { ToolkitVideo } from "./ToolkitVideo";
import { RepoGuide } from "./guide/RepoGuide";
import { guideDuration } from "./guide/timing";
import { SkillsTikTok, skillsTikTokDuration } from "./tiktok/SkillsTikTok";
import { EnglishTutorVideo, englishTutorVideoDuration } from "./english-tutor/EnglishTutorVideo";
import { TutorVideo, tutorVideoDuration } from "./tutor/TutorVideo";
import { ClaudeReel } from "./claude-reels/ClaudeReel";
import { Post1, Story1 } from "./claude-reels/Stills";
import { planReel, REELS, type ReelId } from "./claude-reels/reels";

// Total = 90 + 120 + 75 scene frames − 20 − 15 transition overlap = 250 frames.
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="RepoGuide"
        component={RepoGuide}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={guideDuration("en", 30)}
        defaultProps={{ lang: "en" }}
      />
      <Composition
        id="RepoGuideVi"
        component={RepoGuide}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={guideDuration("vi", 30)}
        defaultProps={{ lang: "vi" }}
      />
      <Composition
        id="SkillsTikTok"
        component={SkillsTikTok}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={skillsTikTokDuration(30)}
      />
      <Folder name="ClaudeReels">
        {(["r1", "r2", "r3", "r4"] as ReelId[]).flatMap((reel) =>
          (["en", "vi"] as const).map((lang) => (
            <Composition
              key={`${reel}-${lang}`}
              id={`ClaudeReel-${reel}-${lang}`}
              component={ClaudeReel}
              width={1080}
              height={1920}
              fps={30}
              durationInFrames={planReel(REELS[reel], lang, 30).durationInFrames}
              defaultProps={{ reel, lang }}
            />
          )),
        )}
        {(["en", "vi"] as const).map((lang) => (
          <Still key={`story1-${lang}`} id={`Story1-${lang}`} component={Story1} width={1080} height={1920} defaultProps={{ lang }} />
        ))}
        {(["en", "vi"] as const).map((lang) => (
          <Still key={`post1-${lang}`} id={`Post1-${lang}`} component={Post1} width={1080} height={1350} defaultProps={{ lang }} />
        ))}
      </Folder>
      <Composition
        id="TutorVideo"
        component={TutorVideo}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={tutorVideoDuration(30)}
      />
      <Composition
        id="EnglishTutorVideo"
        component={EnglishTutorVideo}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={englishTutorVideoDuration(30)}
      />
      <Composition
        id="ToolkitVideo"
        component={ToolkitVideo}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={250}
      />
      <Folder name="Brand">
        {(["ring", "wordmark", "monogram"] as const).map((variant) => (
          <Still
            key={variant}
            id={`Avatar-${variant}`}
            component={Avatar}
            width={1080}
            height={1080}
            defaultProps={{ variant }}
          />
        ))}
        <Still id="FacebookCover" component={FacebookCover} width={1640} height={624} />
      </Folder>
      <Folder name="Scenes">
        <Composition
          id="Intro"
          component={IntroScene}
          width={1920}
          height={1080}
          fps={30}
          durationInFrames={90}
          defaultProps={{
            title: "Motion Toolkit",
            subtitle: "20 công cụ làm video, animation và 3D",
            style: {
              backgroundColor: "#0b1220",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            },
          }}
        />
        <Composition
          id="Layers"
          component={LayersScene}
          width={1920}
          height={1080}
          fps={30}
          durationInFrames={120}
          defaultProps={{
            heading: "6 lớp công cụ",
            style: {
              backgroundColor: "#0b1220",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            },
          }}
        />
        <Composition
          id="Outro"
          component={OutroScene}
          width={1920}
          height={1080}
          fps={30}
          durationInFrames={75}
          defaultProps={{
            headline: "Sẵn sàng dựng video!",
            caption: "Render bằng Remotion · Capa",
            style: {
              backgroundColor: "#ffb020",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
            },
          }}
        />
      </Folder>
    </>
  );
};
