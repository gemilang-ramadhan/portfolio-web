import {
  AbsoluteFill,
  Sequence,
  Track,
  staticFile,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/fonts";
import { Audio } from "@remotion/media";
import { ink } from "./art";
import { Hook, Portrait } from "./Intro";
import { Network, Patterns } from "./Vision";
import { Navigation, Signature, Vessel } from "./Closing";
void loadFont({ family: "DM", url: staticFile("dm-sans-bold.ttf") });
void loadFont({ family: "Anton", url: staticFile("film/anton.woff2") });

export function Showcase() {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: ink, overflow: "hidden" }}>
      <Track name="Signal">
        <Sequence name="The test" durationInFrames={4.5 * fps}>
          <Hook />
        </Sequence>
        <Sequence name="Gemilang" from={4.5 * fps} durationInFrames={2.5 * fps}>
          <Portrait />
        </Sequence>
        <Sequence
          name="Network automation"
          from={7 * fps}
          durationInFrames={3 * fps}
        >
          <Network />
        </Sequence>
        <Sequence
          name="JejakBatik"
          from={10 * fps}
          durationInFrames={4.5 * fps}
        >
          <Patterns />
        </Sequence>
        <Sequence name="LSS-01" from={14.5 * fps} durationInFrames={4 * fps}>
          <Vessel />
        </Sequence>
        <Sequence
          name="Recorded run"
          from={18.5 * fps}
          durationInFrames={2.5 * fps}
        >
          <Navigation />
        </Sequence>
        <Sequence name="Sign off" from={21 * fps} durationInFrames={3 * fps}>
          <Signature />
        </Sequence>
      </Track>
      <Audio src={staticFile("film/score.mp3")} />
    </AbsoluteFill>
  );
}
