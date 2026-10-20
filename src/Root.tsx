import { Composition } from "remotion";
import { DURATION_IN_FRAMES, FPS, HEIGHT, WIDTH } from "./timeline";
import { Ascii } from "./effects/Ascii";

export const Root = () => (
  <Composition
    id="ascii"
    component={Ascii}
    durationInFrames={DURATION_IN_FRAMES}
    fps={FPS}
    width={WIDTH}
    height={HEIGHT}
  />
);
