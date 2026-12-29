import { Composition } from "remotion";
import { Showcase } from "./Composition";
export function RemotionRoot() {
  return (
    <Composition
      id="Showcase"
      component={Showcase}
      width={1600}
      height={900}
      fps={60}
      durationInFrames={1440}
    />
  );
}
